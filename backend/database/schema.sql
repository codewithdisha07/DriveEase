-- ============================================================
-- DriveEase Car Rental System - SQLite Schema
-- ============================================================

CREATE TABLE IF NOT EXISTS cities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    state TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    phone TEXT,
    role TEXT CHECK(role IN ('admin','user')) DEFAULT 'user',
    profile_image TEXT,
    city_id INTEGER REFERENCES cities(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cars (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    brand TEXT NOT NULL,
    model_year INTEGER,
    fuel_type TEXT CHECK(fuel_type IN ('Petrol','Diesel','Electric','Hybrid','CNG')) DEFAULT 'Petrol',
    transmission TEXT CHECK(transmission IN ('Manual','Automatic')) DEFAULT 'Manual',
    seats INTEGER DEFAULT 5,
    price_per_day REAL NOT NULL,
    driver_charge REAL DEFAULT 500,
    city_id INTEGER NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
    image_url TEXT,
    description TEXT,
    features TEXT,
    status TEXT CHECK(status IN ('available','booked','maintenance')) DEFAULT 'available',
    avg_rating REAL DEFAULT 0,
    total_reviews INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_id TEXT NOT NULL UNIQUE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    car_id INTEGER NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
    pickup_date TEXT NOT NULL,
    return_date TEXT NOT NULL,
    total_days INTEGER NOT NULL,
    with_driver INTEGER DEFAULT 0,
    base_price REAL NOT NULL,
    driver_charge REAL DEFAULT 0,
    total_price REAL NOT NULL,
    status TEXT CHECK(status IN ('pending','confirmed','cancelled','completed')) DEFAULT 'pending',
    payment_status TEXT CHECK(payment_status IN ('pending','paid','refunded')) DEFAULT 'pending',
    phone TEXT,
    address TEXT,
    razorpay_order_id TEXT,
    razorpay_payment_id TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS wishlist (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    car_id INTEGER NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, car_id)
);

CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    car_id INTEGER NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
    booking_id INTEGER REFERENCES bookings(id) ON DELETE SET NULL,
    rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS maintenance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    car_id INTEGER NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
    service_type TEXT NOT NULL,
    description TEXT,
    service_date TEXT NOT NULL,
    next_service_date TEXT,
    cost REAL,
    mechanic_name TEXT,
    status TEXT CHECK(status IN ('scheduled','in_progress','completed')) DEFAULT 'scheduled',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
