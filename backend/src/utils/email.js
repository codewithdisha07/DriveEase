require('dotenv').config()
const nodemailer = require('nodemailer')

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
})

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
}

async function sendBookingConfirmation(to, booking) {
  if (!process.env.EMAIL_USER) return // skip if not configured
  const html = `
  <div style="font-family:sans-serif;max-width:520px;margin:auto;background:#0a0b10;color:#f1f5f9;border-radius:16px;overflow:hidden">
    <div style="background:linear-gradient(135deg,#4f46e5,#2563eb);padding:32px 28px;text-align:center">
      <h1 style="margin:0;font-size:28px;letter-spacing:-0.5px">🚗 DriveEase</h1>
      <p style="margin:8px 0 0;opacity:.85;font-size:15px">Booking Confirmed!</p>
    </div>
    <div style="padding:28px">
      <p style="margin:0 0 20px;color:#94a3b8">Hi <strong style="color:#f1f5f9">${booking.user_name || booking.userName}</strong>, your car is booked and ready!</p>
      <div style="background:#12121a;border-radius:12px;padding:20px;margin-bottom:20px">
        <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #1e293b">
          <span style="color:#64748b">Booking ID</span>
          <strong style="color:#818cf8">${booking.booking_id || booking.bookingId}</strong>
        </div>
        <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #1e293b">
          <span style="color:#64748b">Car</span>
          <strong>${booking.car_brand || booking.carBrand} ${booking.car_name || booking.carName}</strong>
        </div>
        <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #1e293b">
          <span style="color:#64748b">Pickup</span>
          <strong>${formatDate(booking.pickup_date || booking.pickupDate)}</strong>
        </div>
        <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #1e293b">
          <span style="color:#64748b">Return</span>
          <strong>${formatDate(booking.return_date || booking.returnDate)}</strong>
        </div>
        <div style="display:flex;justify-content:space-between;padding:8px 0">
          <span style="color:#64748b">Total Amount</span>
          <strong style="color:#10b981;font-size:18px">₹${Number(booking.total_price || booking.totalPrice).toLocaleString('en-IN')}</strong>
        </div>
      </div>
      <p style="color:#64748b;font-size:13px;margin:0">Need help? Reply to this email or visit DriveEase support.</p>
    </div>
    <div style="background:#12121a;padding:16px 28px;text-align:center">
      <p style="margin:0;color:#475569;font-size:12px">© 2024 DriveEase. India's #1 Premium Car Rental.</p>
    </div>
  </div>`

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'DriveEase <noreply@driveease.com>',
    to,
    subject: `✅ Booking Confirmed — ${booking.booking_id || booking.bookingId}`,
    html,
  })
}

async function sendRefundEmail(to, booking) {
  if (!process.env.EMAIL_USER) return
  const html = `
  <div style="font-family:sans-serif;max-width:520px;margin:auto;background:#0a0b10;color:#f1f5f9;border-radius:16px;overflow:hidden">
    <div style="background:linear-gradient(135deg,#ef4444,#dc2626);padding:32px 28px;text-align:center">
      <h1 style="margin:0;font-size:28px">🚗 DriveEase</h1>
      <p style="margin:8px 0 0;opacity:.85;font-size:15px">Booking Cancelled & Refund Initiated</p>
    </div>
    <div style="padding:28px">
      <p style="margin:0 0 20px;color:#94a3b8">Hi <strong style="color:#f1f5f9">${booking.user_name || booking.userName}</strong>, your booking has been cancelled.</p>
      <div style="background:#12121a;border-radius:12px;padding:20px;margin-bottom:20px">
        <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #1e293b">
          <span style="color:#64748b">Booking ID</span>
          <strong style="color:#f87171">${booking.booking_id || booking.bookingId}</strong>
        </div>
        <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #1e293b">
          <span style="color:#64748b">Car</span>
          <strong>${booking.car_brand || booking.carBrand} ${booking.car_name || booking.carName}</strong>
        </div>
        <div style="display:flex;justify-content:space-between;padding:8px 0">
          <span style="color:#64748b">Refund Amount</span>
          <strong style="color:#10b981;font-size:18px">₹${Number(booking.total_price || booking.totalPrice).toLocaleString('en-IN')}</strong>
        </div>
      </div>
      <p style="background:#1c1917;border-left:3px solid #f59e0b;padding:12px 16px;border-radius:0 8px 8px 0;color:#fbbf24;font-size:13px">
        Refund will reflect in your original payment method within 5–7 business days.
      </p>
    </div>
    <div style="background:#12121a;padding:16px 28px;text-align:center">
      <p style="margin:0;color:#475569;font-size:12px">© 2024 DriveEase. India's #1 Premium Car Rental.</p>
    </div>
  </div>`

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'DriveEase <noreply@driveease.com>',
    to,
    subject: `🔄 Refund Initiated — ${booking.booking_id || booking.bookingId}`,
    html,
  })
}

module.exports = { sendBookingConfirmation, sendRefundEmail }
