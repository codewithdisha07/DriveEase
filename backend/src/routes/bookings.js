const express = require('express')
const { getDb } = require('../db/database')
const { requireAuth, requireAdmin } = require('../middleware/auth')
const { sendBookingConfirmation, sendRefundEmail } = require('../utils/email')

const router = express.Router()

const BOOKING_SELECT = `
  SELECT b.*,
    u.name as user_name, u.email as user_email,
    c.name as car_name, c.brand as car_brand, c.image_url as car_image_url
  FROM bookings b
  JOIN users u ON b.user_id = u.id
  JOIN cars c ON b.car_id = c.id
`

// GET /api/bookings/all (admin)
router.get('/all', requireAdmin, (req, res) => {
  const db = getDb()
  const bookings = db.prepare(BOOKING_SELECT + ' ORDER BY b.created_at DESC').all()
  res.json({ success: true, message: 'All bookings', data: bookings })
})

// GET /api/bookings (own bookings)
router.get('/', requireAuth, (req, res) => {
  const db = getDb()
  const bookings = db.prepare(BOOKING_SELECT + ' WHERE b.user_id = ? ORDER BY b.created_at DESC').all(req.session.userId)
  res.json({ success: true, message: 'User bookings', data: bookings })
})

// POST /api/bookings
router.post('/', requireAuth, async (req, res) => {
  const { carId, pickupDate, returnDate, withDriver, phone, address } = req.body

  if (!carId || !pickupDate || !returnDate) {
    return res.status(400).json({ success: false, message: 'Missing required fields' })
  }

  const pickup = new Date(pickupDate)
  const returnD = new Date(returnDate)
  const days = Math.round((returnD - pickup) / (1000 * 60 * 60 * 24))
  if (days <= 0) {
    return res.status(400).json({ success: false, message: 'Return date must be after pickup date' })
  }

  const db = getDb()

  // Fetch price from DB — never trust client-supplied price
  const car = db.prepare('SELECT id, price_per_day, driver_charge, status FROM cars WHERE id = ?').get(carId)
  if (!car) {
    return res.status(404).json({ success: false, message: 'Car not found' })
  }
  if (car.status === 'maintenance') {
    return res.status(400).json({ success: false, message: 'Car is currently under maintenance' })
  }

  // Check for date conflicts with existing confirmed/completed bookings
  const conflict = db.prepare(`
    SELECT id FROM bookings
    WHERE car_id = ?
      AND status NOT IN ('cancelled')
      AND pickup_date < ?
      AND return_date > ?
  `).get(carId, returnDate, pickupDate)

  if (conflict) {
    return res.status(409).json({ success: false, message: 'Car is already booked for the selected dates' })
  }

  const basePrice = car.price_per_day * days
  const driverCharge = withDriver ? (car.driver_charge || 0) * days : 0
  const totalPrice = basePrice + driverCharge
  const bookingId = 'BK-' + Date.now()

  const result = db.prepare(
    'INSERT INTO bookings (booking_id, user_id, car_id, pickup_date, return_date, total_days, with_driver, base_price, driver_charge, total_price, status, payment_status, phone, address) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)'
  ).run(bookingId, req.session.userId, carId, pickupDate, returnDate, days, withDriver ? 1 : 0, basePrice, driverCharge, totalPrice, 'confirmed', 'pending', phone || null, address || null)

  const booking = db.prepare(`
    SELECT b.*, c.name as car_name, c.brand as car_brand, c.image_url as car_image_url,
           u.email, u.name as user_name
    FROM bookings b
    JOIN cars c ON b.car_id = c.id
    JOIN users u ON b.user_id = u.id
    WHERE b.id = ?
  `).get(result.lastInsertRowid)

  // Send confirmation email (non-blocking)
  sendBookingConfirmation(booking.email, booking).catch(e => console.error('Email error:', e.message))

  res.json({ success: true, message: 'Booking created successfully', data: booking })
})

// PUT /api/bookings/:id (cancel or admin status update)
router.put('/:id', requireAuth, async (req, res) => {
  const { action, status } = req.body
  const db = getDb()

  if (action === 'cancel') {
    const booking = db.prepare(`
      SELECT b.*, c.name as car_name, c.brand as car_brand,
             u.email, u.name as user_name
      FROM bookings b JOIN cars c ON b.car_id = c.id JOIN users u ON b.user_id = u.id
      WHERE b.id = ? AND b.user_id = ?
    `).get(req.params.id, req.session.userId)

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' })
    if (booking.status !== 'confirmed') return res.status(400).json({ success: false, message: 'Cannot cancel this booking' })

    // Only mark as refunded if payment was actually made
    const newPaymentStatus = booking.payment_status === 'paid' ? 'refunded' : 'pending'
    db.prepare('UPDATE bookings SET status = ?, payment_status = ? WHERE id = ?')
      .run('cancelled', newPaymentStatus, req.params.id)

    if (newPaymentStatus === 'refunded') {
      sendRefundEmail(booking.email, booking).catch(e => console.error('Email error:', e.message))
    }

    return res.json({ success: true, message: 'Booking cancelled successfully' })
  }

  if (action === 'status' && req.session.role === 'admin') {
    db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, req.params.id)
    return res.json({ success: true, message: 'Status updated' })
  }

  res.status(400).json({ success: false, message: 'Invalid action' })
})

module.exports = router
