const express = require('express');
const { getDb } = require('../db/database');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/cars  - list with filters
router.get('/', (req, res) => {
  const { cityId, fuelType, transmission, minPrice, maxPrice, search, sort } = req.query;
  const db = getDb();

  let sql = `SELECT c.*, ci.name as city_name FROM cars c LEFT JOIN cities ci ON c.city_id = ci.id WHERE 1=1`;
  const params = [];

  if (cityId)       { sql += ' AND c.city_id = ?';         params.push(Number(cityId)); }
  if (fuelType)     { sql += ' AND c.fuel_type = ?';        params.push(fuelType); }
  if (transmission) { sql += ' AND c.transmission = ?';     params.push(transmission); }
  if (minPrice)     { sql += ' AND c.price_per_day >= ?';   params.push(Number(minPrice)); }
  if (maxPrice)     { sql += ' AND c.price_per_day <= ?';   params.push(Number(maxPrice)); }
  if (search)       { sql += ' AND (c.name LIKE ? OR c.brand LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }

  if (sort === 'price_asc')  sql += ' ORDER BY c.price_per_day ASC';
  else if (sort === 'price_desc') sql += ' ORDER BY c.price_per_day DESC';
  else if (sort === 'rating') sql += ' ORDER BY c.avg_rating DESC';
  else sql += ' ORDER BY c.created_at DESC';

  const cars = db.prepare(sql).all(...params);
  res.json({ success: true, message: 'Cars fetched', data: cars });
});

// GET /api/cars/:id
router.get('/:id', (req, res) => {
  const db = getDb();
  const car = db.prepare(
    'SELECT c.*, ci.name as city_name FROM cars c LEFT JOIN cities ci ON c.city_id = ci.id WHERE c.id = ?'
  ).get(req.params.id);

  if (!car) return res.status(404).json({ success: false, message: 'Car not found' });
  res.json({ success: true, message: 'Car fetched', data: car });
});

// POST /api/cars  (admin)
router.post('/', requireAdmin, (req, res) => {
  const { name, brand, model_year, fuel_type, transmission, seats, price_per_day, driver_charge, city_id, image_url, description, features, status } = req.body;

  if (!name || !brand || !price_per_day) {
    return res.status(400).json({ success: false, message: 'Name, brand, and price are required' });
  }

  const db = getDb();
  const result = db.prepare(
    'INSERT INTO cars (name, brand, model_year, fuel_type, transmission, seats, price_per_day, driver_charge, city_id, image_url, description, features, status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)'
  ).run(name, brand, model_year || null, fuel_type || 'Petrol', transmission || 'Manual', seats || 5, price_per_day, driver_charge || 500, city_id, image_url || null, description || null, features || null, status || 'available');

  const car = db.prepare('SELECT * FROM cars WHERE id = ?').get(result.lastInsertRowid);
  res.json({ success: true, message: 'Car added successfully', data: car });
});

// PUT /api/cars/:id  (admin)
router.put('/:id', requireAdmin, (req, res) => {
  const { name, brand, model_year, fuel_type, transmission, seats, price_per_day, driver_charge, city_id, image_url, description, features, status } = req.body;
  const db = getDb();

  const updated = db.prepare(
    'UPDATE cars SET name=?, brand=?, model_year=?, fuel_type=?, transmission=?, seats=?, price_per_day=?, driver_charge=?, city_id=?, image_url=?, description=?, features=?, status=? WHERE id=?'
  ).run(name, brand, model_year || null, fuel_type, transmission, seats, price_per_day, driver_charge, city_id, image_url || null, description || null, features || null, status, req.params.id);

  if (!updated.changes) return res.status(404).json({ success: false, message: 'Car not found' });
  res.json({ success: true, message: 'Car updated successfully' });
});

// DELETE /api/cars/:id  (admin)
router.delete('/:id', requireAdmin, (req, res) => {
  const db = getDb();
  const deleted = db.prepare('DELETE FROM cars WHERE id = ?').run(req.params.id);
  if (!deleted.changes) return res.status(404).json({ success: false, message: 'Car not found' });
  res.json({ success: true, message: 'Car deleted successfully' });
});

module.exports = router;
