const express = require('express');
const { getDb } = require('../db/database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/wishlist
router.get('/', requireAuth, (req, res) => {
  const db = getDb();
  const items = db.prepare(
    `SELECT w.id, w.created_at, c.*, ci.name as city_name
     FROM wishlist w
     JOIN cars c ON w.car_id = c.id
     LEFT JOIN cities ci ON c.city_id = ci.id
     WHERE w.user_id = ?`
  ).all(req.session.userId);
  res.json({ success: true, message: 'Wishlist fetched', data: items });
});

// POST /api/wishlist
router.post('/', requireAuth, (req, res) => {
  const { carId } = req.body;
  if (!carId) return res.status(400).json({ success: false, message: 'Car ID required' });

  const db = getDb();
  try {
    db.prepare('INSERT INTO wishlist (user_id, car_id) VALUES (?, ?)').run(req.session.userId, carId);
    res.json({ success: true, message: 'Added to wishlist' });
  } catch (e) {
    res.status(409).json({ success: false, message: 'Already in wishlist' });
  }
});

// DELETE /api/wishlist/:carId
router.delete('/:carId', requireAuth, (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM wishlist WHERE user_id = ? AND car_id = ?').run(req.session.userId, req.params.carId);
  res.json({ success: true, message: 'Removed from wishlist' });
});

module.exports = router;
