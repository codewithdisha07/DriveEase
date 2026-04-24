require('dotenv').config()

// Enforce required environment variables in production
if (process.env.NODE_ENV === 'production') {
  const required = ['SESSION_SECRET', 'ADMIN_INVITE_CODE']
  for (const key of required) {
    if (!process.env[key]) {
      console.error(`❌ Missing required env var: ${key}`)
      process.exit(1)
    }
  }
}

const express = require('express')
const session = require('express-session')
const cors = require('cors')
const rateLimit = require('express-rate-limit')
const { initDb } = require('./db/database')
const { camelCaseMiddleware } = require('./utils/camelCase')

// Route imports
const authRoutes = require('./routes/auth')
const carRoutes = require('./routes/cars')
const bookingRoutes = require('./routes/bookings')
const reviewRoutes = require('./routes/reviews')
const wishlistRoutes = require('./routes/wishlist')
const cityRoutes = require('./routes/cities')
const maintenanceRoutes = require('./routes/maintenance')
const paymentRoutes = require('./routes/payments')

const app = express()
const PORT = process.env.PORT || 8080

// ─── Rate Limiters ────────────────────────────────────────────
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  message: { success: false, message: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
})

// ─── Middleware ───────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}))

app.use(express.json())

app.use(session({
  secret: process.env.SESSION_SECRET || 'driveease-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  },
}))

// Auto-transform all JSON responses from snake_case → camelCase
app.use(camelCaseMiddleware)

// ─── Routes ──────────────────────────────────────────────────
app.use('/api/auth',        authLimiter, authRoutes)
app.use('/api/cars',        carRoutes)
app.use('/api/bookings',    bookingRoutes)
app.use('/api/reviews',     reviewRoutes)
app.use('/api/wishlist',    wishlistRoutes)
app.use('/api/cities',      cityRoutes)
app.use('/api/maintenance', maintenanceRoutes)
app.use('/api/payments',    paymentRoutes)

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'DriveEase API is running', timestamp: new Date().toISOString() })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' })
})

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ success: false, message: 'Internal server error' })
})

// ─── Start ───────────────────────────────────────────────────
initDb()
app.listen(PORT, () => {
  console.log(`🚗 DriveEase API running on http://localhost:${PORT}`)
  console.log(`📋 Health check: http://localhost:${PORT}/api/health`)
  if (!process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID.includes('xxx')) {
    console.log('⚠️  Razorpay keys not set — payments will use test mode')
  }
  if (!process.env.EMAIL_USER) {
    console.log('⚠️  Email not configured — emails will be skipped')
  }
  if (!process.env.ADMIN_INVITE_CODE) {
    console.log('⚠️  ADMIN_INVITE_CODE not set — admin registration will be blocked')
  }
})
