# 🚗 DriveEase — Premium Car Rental System v2

A full-stack car rental platform built with React + Node.js/Express + SQLite.

## ✨ What's New in v2

- 🌙 **Full Dark Mode** — Glassmorphism design with deep black backgrounds
- 💳 **Razorpay Payments** — Real payment gateway with order creation + verification
- 🔄 **Refund System** — Cancel booking → auto Razorpay refund API call
- 📧 **Email Notifications** — Beautiful HTML emails via Nodemailer (booking + refund)
- 🐛 **Bug Fixed** — snake_case → camelCase middleware (was breaking all car data)
- 🐛 **Bug Fixed** — Reviews URL was wrong (`/reviews/${id}` → `/reviews?carId=${id}`)
- 🚗 **Smart Car Images** — Auto-selects images based on fuel type (EV, SUV, Luxury, etc.)
- 🏷️ **Car Categories** — Filter by SUV, Electric, Luxury, Sedan, MPV, Hatchback
- ⚡ **Framer Motion** — Smooth animations on every page

---

## 🚀 Quick Setup

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your Razorpay keys and Gmail credentials

npm install
npm run dev
# API runs at http://localhost:8080
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
# App runs at http://localhost:5173
```

---

## ⚙️ Environment Variables (`backend/.env`)

```env
PORT=8080
FRONTEND_URL=http://localhost:5173
SESSION_SECRET=your-long-random-secret

# Razorpay (from https://dashboard.razorpay.com)
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx

# Gmail — use App Password (not your real password)
# Enable 2FA → Google Account → App Passwords → Generate
EMAIL_USER=youremail@gmail.com
EMAIL_PASS=xxxx-xxxx-xxxx-xxxx
EMAIL_FROM=DriveEase <noreply@driveease.com>
```

> 💡 Payments and emails work without .env configured — they just skip gracefully.

---

## 🔑 Demo Credentials

| Role  | Email                    | Password   |
|-------|--------------------------|------------|
| User  | rahul@example.com        | User@123   |
| Admin | admin@carrental.com      | Admin@123  |

---

## 📁 Project Structure

```
DriveEase/
├── backend/
│   ├── src/
│   │   ├── index.js           ← Express server + middleware
│   │   ├── db/database.js     ← SQLite setup + migrations
│   │   ├── middleware/auth.js ← Session auth guards
│   │   ├── utils/
│   │   │   ├── camelCase.js   ← snake_case→camelCase middleware (key bug fix)
│   │   │   └── email.js       ← Nodemailer booking/refund emails
│   │   └── routes/
│   │       ├── auth.js        ← Register, login, profile
│   │       ├── cars.js        ← CRUD cars
│   │       ├── bookings.js    ← Create, list, cancel bookings
│   │       ├── payments.js    ← Razorpay order, verify, refund
│   │       ├── reviews.js     ← Car reviews
│   │       ├── wishlist.js    ← Save/remove cars
│   │       ├── cities.js      ← City management
│   │       └── maintenance.js ← Service records
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── index.css          ← Dark mode design system
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── CityContext.jsx
│   │   │   └── WishlistContext.jsx
│   │   ├── utils/api.js
│   │   ├── components/
│   │   │   ├── common/Navbar.jsx
│   │   │   ├── common/Footer.jsx
│   │   │   ├── user/CarCard.jsx       ← Smart car images
│   │   │   ├── user/BookingModal.jsx  ← Razorpay checkout
│   │   │   └── admin/AdminLayout.jsx
│   │   └── pages/
│   │       ├── auth/LoginPage.jsx
│   │       ├── auth/RegisterPage.jsx
│   │       ├── user/HomePage.jsx
│   │       ├── user/CarsPage.jsx
│   │       ├── user/CarDetailPage.jsx ← Bug fixed reviews URL
│   │       ├── user/BookingsPage.jsx  ← Cancel + refund
│   │       ├── user/WishlistPage.jsx
│   │       ├── user/ProfilePage.jsx
│   │       └── admin/
│   │           ├── AdminDashboard.jsx
│   │           ├── AdminCars.jsx
│   │           ├── AdminBookings.jsx
│   │           ├── AdminUsers.jsx
│   │           ├── AdminReviews.jsx
│   │           ├── AdminMaintenance.jsx
│   │           └── AdminCities.jsx
│   ├── tailwind.config.js
│   └── package.json
│
└── database/
    ├── schema.sql
    └── seed.sql
```

---

## 💳 Payment Flow

1. User clicks "Book Now" → selects dates → clicks "Pay via Razorpay"
2. Frontend calls `POST /api/bookings` → booking created (status: `pending`)
3. Frontend calls `POST /api/payments/create-order` → Razorpay order created
4. Razorpay checkout opens → user pays
5. On success, `POST /api/payments/verify` → signature verified → `payment_status = 'paid'`
6. Confirmation email sent automatically

**Cancellation:**
1. User clicks "Cancel & Refund"
2. `POST /api/payments/refund` → Razorpay refund API called (if paid online)
3. `booking.status = 'cancelled'`, `payment_status = 'refunded'`
4. Refund email sent

---

## 🎨 Design System

- **Background**: `#05060a` (near-black)
- **Cards**: `rgba(255,255,255,0.04)` glass with `backdrop-blur-xl`
- **Borders**: `rgba(255,255,255,0.08)`
- **Accent**: `indigo-600` → `violet-600` gradient
- **Fonts**: Sora (headings) + Plus Jakarta Sans (body)
