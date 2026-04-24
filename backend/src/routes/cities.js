const express = require('express');
const { getDb } = require('../db/database');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/cities
router.get('/', (req, res) => {
  const db = getDb();
  const cities = db.prepare('SELECT * FROM cities ORDER BY name ASC').all();
  res.json({ success: true, message: 'Cities fetched', data: cities });
});

// POST /api/cities  (admin)
router.post('/', requireAdmin, (req, res) => {
  const { name, state } = req.body;
  if (!name) return res.status(400).json({ success: false, message: 'City name required' });

  const db = getDb();
  const result = db.prepare('INSERT INTO cities (name, state) VALUES (?, ?)').run(name, state || null);
  const city = db.prepare('SELECT * FROM cities WHERE id = ?').get(result.lastInsertRowid);
  res.json({ success: true, message: 'City added', data: city });
});

// DELETE /api/cities/:id  (admin)
router.delete('/:id', requireAdmin, (req, res) => {
  const db = getDb();
  const deleted = db.prepare('DELETE FROM cities WHERE id = ?').run(req.params.id);
  if (!deleted.changes) return res.status(404).json({ success: false, message: 'City not found' });
  res.json({ success: true, message: 'City deleted' });
});

module.exports = router;
