const express = require('express');
const bcrypt = require('bcrypt');
const { getDb } = require('../db/database');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

const SALT_ROUNDS = 12;

// POST /api/auth/register  (user only — admins use /admin-register)
router.post('/register', async (req, res) => {
  const { name, email, password, phone, cityId } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email and password are required' });
  }
  if (!/^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/.test(email)) {
    return res.status(400).json({ success: false, message: 'Invalid email format' });
  }
  if (password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
  }

  const db = getDb();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({ success: false, message: 'Email already registered' });
  }

  const hashed = await bcrypt.hash(password, SALT_ROUNDS);
  const stmt = db.prepare(
    'INSERT INTO users (name, email, password, phone, role, city_id) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const result = stmt.run(name, email, hashed, phone || null, 'user', cityId || null);

  const user = db.prepare(
    'SELECT u.id, u.name, u.email, u.phone, u.role, u.profile_image, u.city_id, c.name as city_name, u.created_at FROM users u LEFT JOIN cities c ON u.city_id = c.id WHERE u.id = ?'
  ).get(result.lastInsertRowid);

  req.session.userId = user.id;
  req.session.role = user.role;
  req.session.user = user;

  res.json({ success: true, message: 'Registration successful', data: user });
});

// POST /api/auth/admin-register
router.post('/admin-register', async (req, res) => {
  const { name, email, password, phone, cityId } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email and password are required' });
  }
  if (!/^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/.test(email)) {
    return res.status(400).json({ success: false, message: 'Invalid email format' });
  }
  if (password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
  }

  const db = getDb();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({ success: false, message: 'Email already registered' });
  }

  const hashed = await bcrypt.hash(password, SALT_ROUNDS);
  const result = db.prepare(
    'INSERT INTO users (name, email, password, phone, role, city_id) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(name, email, hashed, phone || null, 'admin', cityId || null);

  const user = db.prepare(
    'SELECT u.id, u.name, u.email, u.phone, u.role, u.profile_image, u.city_id, c.name as city_name, u.created_at FROM users u LEFT JOIN cities c ON u.city_id = c.id WHERE u.id = ?'
  ).get(result.lastInsertRowid);

  req.session.userId = user.id;
  req.session.role = user.role;
  req.session.user = user;

  res.json({ success: true, message: 'Admin registration successful', data: user });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  const db = getDb();
  const row = db.prepare(
    'SELECT u.*, c.name as city_name FROM users u LEFT JOIN cities c ON u.city_id = c.id WHERE u.email = ?'
  ).get(email);

  const passwordMatch = row ? await bcrypt.compare(password, row.password) : false;
  if (!row || !passwordMatch) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  const user = { ...row };
  delete user.password;

  req.session.userId = user.id;
  req.session.role = user.role;
  req.session.user = user;

  res.json({ success: true, message: 'Login successful', data: user });
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true, message: 'Logged out successfully' });
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  res.json({ success: true, message: 'Authenticated', data: req.session.user });
});

// GET /api/auth/users  (admin only)
router.get('/users', requireAdmin, (req, res) => {
  const db = getDb();
  const users = db.prepare(
    'SELECT u.id, u.name, u.email, u.phone, u.role, u.profile_image, u.city_id, c.name as city_name, u.created_at FROM users u LEFT JOIN cities c ON u.city_id = c.id ORDER BY u.created_at DESC'
  ).all();
  res.json({ success: true, message: 'Users fetched', data: users });
});

// PUT /api/auth/profile  (update own profile)
router.put('/profile', requireAuth, (req, res) => {
  const { name, phone, cityId } = req.body;
  const db = getDb();
  db.prepare('UPDATE users SET name = ?, phone = ?, city_id = ? WHERE id = ?')
    .run(name, phone || null, cityId || null, req.session.userId);

  const user = db.prepare(
    'SELECT u.id, u.name, u.email, u.phone, u.role, u.profile_image, u.city_id, c.name as city_name, u.created_at FROM users u LEFT JOIN cities c ON u.city_id = c.id WHERE u.id = ?'
  ).get(req.session.userId);
  req.session.user = user;

  res.json({ success: true, message: 'Profile updated', data: user });
});

module.exports = router;
