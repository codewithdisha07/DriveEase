require('dotenv').config()
const express = require('express')
const crypto = require('crypto')
const { getDb } = require('../db/database')
const { requireAuth } = require('../middleware/auth')
const { sendBookingConfirmation, sendRefundEmail } = require('../utils/email')

const router = express.Router()

function getRazorpay() {
  try {
    const Razorpay = require('razorpay')
    return new Razorpay({
      key_id:     process.env.RAZORPAY_KEY_ID     || 'rzp_test_placeholder',
      key_secret: process.env.RAZORPAY_KEY_SECRET || 'placeholder_secret',
    })
  } catch (e) {
    return null // razorpay package not installed
  }
}

// POST /api/payments/create-order
router.post('/create-order', requireAuth, async (req, res) => {
  try {
    const { bookingId } = req.body
    if (!bookingId) return res.status(400).json({ success: false, message: 'Booking ID required' })

    const db = getDb()
    const booking = db.prepare(
      'SELECT * FROM bookings WHERE id = ? AND user_id = ?'
    ).get(bookingId, req.session.userId)

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' })
    if (booking.payment_status === 'paid') return res.status(400).json({ success: false, message: 'Already paid' })

    const razorpay = getRazorpay()
    if (!razorpay) {
      // Razorpay not configured — return a mock order so booking still works
      return res.json({
        success: true,
        data: {
          orderId: 'order_mock_' + Date.now(),
          amount: Math.round(Number(booking.total_price) * 100),
          currency: 'INR',
          keyId: 'rzp_test_placeholder',
        },
      })
    }
    const order = await razorpay.orders.create({
      amount: Math.round(Number(booking.total_price) * 100), // paise
      currency: 'INR',
      receipt: booking.booking_id,
      notes: { booking_id: String(booking.id), user_id: String(req.session.userId) },
    })

    db.prepare('UPDATE bookings SET razorpay_order_id = ? WHERE id = ?').run(order.id, bookingId)

    res.json({
      success: true,
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
      },
    })
  } catch (err) {
    console.error('Razorpay order error:', err.message)
    res.status(500).json({ success: false, message: 'Failed to create payment order' })
  }
})

// POST /api/payments/verify
router.post('/verify', requireAuth, async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, bookingId } = req.body
    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature || !bookingId) {
      return res.status(400).json({ success: false, message: 'Missing payment fields' })
    }

    // Verify signature
    const sign = `${razorpayOrderId}|${razorpayPaymentId}`
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'placeholder_secret')
      .update(sign)
      .digest('hex')

    if (expected !== razorpaySignature) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature' })
    }

    const db = getDb()
    db.prepare(
      "UPDATE bookings SET payment_status = 'paid', razorpay_payment_id = ? WHERE id = ? AND user_id = ?"
    ).run(razorpayPaymentId, bookingId, req.session.userId)

    // Fetch booking for email
    const booking = db.prepare(`
      SELECT b.*, c.name as car_name, c.brand as car_brand, u.email, u.name as user_name
      FROM bookings b
      JOIN cars c ON b.car_id = c.id
      JOIN users u ON b.user_id = u.id
      WHERE b.id = ?
    `).get(bookingId)

    if (booking) {
      sendBookingConfirmation(booking.email, booking).catch(e => console.error('Email error:', e.message))
    }

    res.json({ success: true, message: 'Payment verified and booking confirmed' })
  } catch (err) {
    console.error('Payment verify error:', err.message)
    res.status(500).json({ success: false, message: 'Payment verification failed' })
  }
})

// POST /api/payments/refund  (cancel booking + trigger refund)
router.post('/refund', requireAuth, async (req, res) => {
  try {
    const { bookingId } = req.body
    if (!bookingId) return res.status(400).json({ success: false, message: 'Booking ID required' })

    const db = getDb()
    const booking = db.prepare(`
      SELECT b.*, c.name as car_name, c.brand as car_brand, u.email, u.name as user_name
      FROM bookings b JOIN cars c ON b.car_id = c.id JOIN users u ON b.user_id = u.id
      WHERE b.id = ? AND b.user_id = ?
    `).get(bookingId, req.session.userId)

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' })
    if (booking.status === 'cancelled') return res.status(400).json({ success: false, message: 'Already cancelled' })
    if (booking.status === 'completed') return res.status(400).json({ success: false, message: 'Completed bookings cannot be cancelled' })

    // Razorpay refund if paid online
    let refundId = null
    if (booking.razorpay_payment_id && process.env.RAZORPAY_KEY_SECRET) {
      try {
        const razorpay = getRazorpay()
        const refund = await razorpay.payments.refund(booking.razorpay_payment_id, {
          amount: Math.round(Number(booking.total_price) * 100),
          notes: { reason: 'Customer cancelled booking', booking_id: booking.booking_id },
        })
        refundId = refund.id
      } catch (e) {
        console.error('Razorpay refund error:', e.message)
        // Don't block cancellation if refund API fails
      }
    }

    db.prepare(
      "UPDATE bookings SET status = 'cancelled', payment_status = 'refunded' WHERE id = ?"
    ).run(bookingId)

    // Send refund email
    sendRefundEmail(booking.email, booking).catch(e => console.error('Email error:', e.message))

    res.json({
      success: true,
      message: 'Booking cancelled and refund initiated',
      data: { refundId, bookingId },
    })
  } catch (err) {
    console.error('Refund error:', err.message)
    res.status(500).json({ success: false, message: 'Refund processing failed' })
  }
})

// GET /api/payments/key  (get public key for frontend)
router.get('/key', (req, res) => {
  res.json({ success: true, data: { keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder' } })
})

module.exports = router
