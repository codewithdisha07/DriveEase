const express = require('express');
const { getDb } = require('../db/database');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

const REVIEW_SELECT = `
  SELECT r.*, u.name as user_name, u.profile_image as user_image
  FROM reviews r JOIN users u ON r.user_id = u.id
`;

// GET /api/reviews?carId=  or  /api/reviews/all (admin)
router.get('/all', requireAuth, requireAdmin, (req, res) => {
  const db = getDb();
  const reviews = db.prepare(REVIEW_SELECT + ' ORDER BY r.created_at DESC').all();
  res.json({ success: true, message: 'All reviews', data: reviews });
});

router.get('/', (req, res) => {
  const { carId } = req.query;
  const db = getDb();
  const reviews = carId
    ? db.prepare(REVIEW_SELECT + ' WHERE r.car_id = ? ORDER BY r.created_at DESC').all(carId)
    : db.prepare(REVIEW_SELECT + ' ORDER BY r.created_at DESC').all();
  res.json({ success: true, message: 'Reviews fetched', data: reviews });
});

// POST /api/reviews
router.post('/', requireAuth, (req, res) => {
  const { carId, bookingId, rating, comment } = req.body;
  if (!carId || !rating) {
    return res.status(400).json({ success: false, message: 'Car ID and rating are required' });
  }
  if (rating < 1 || rating > 5) {
    return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
  }

  const db = getDb();
  const result = db.prepare(
    'INSERT INTO reviews (user_id, car_id, booking_id, rating, comment) VALUES (?,?,?,?,?)'
  ).run(req.session.userId, carId, bookingId || null, rating, comment || null);

  // Update car avg_rating
  db.prepare(
    'UPDATE cars SET avg_rating = (SELECT COALESCE(AVG(rating),0) FROM reviews WHERE car_id = ?), total_reviews = (SELECT COUNT(*) FROM reviews WHERE car_id = ?) WHERE id = ?'
  ).run(carId, carId, carId);

  const review = db.prepare(REVIEW_SELECT + ' WHERE r.id = ?').get(result.lastInsertRowid);
  res.json({ success: true, message: 'Review submitted', data: review });
});

// DELETE /api/reviews/:id  (admin)
router.delete('/:id', requireAdmin, (req, res) => {
  const db = getDb();
  const review = db.prepare('SELECT car_id FROM reviews WHERE id = ?').get(req.params.id);
  if (!review) return res.status(404).json({ success: false, message: 'Review not found' });

  db.prepare('DELETE FROM reviews WHERE id = ?').run(req.params.id);

  // Update avg_rating
  db.prepare(
    'UPDATE cars SET avg_rating = (SELECT COALESCE(AVG(rating),0) FROM reviews WHERE car_id = ?), total_reviews = (SELECT COUNT(*) FROM reviews WHERE car_id = ?) WHERE id = ?'
  ).run(review.car_id, review.car_id, review.car_id);

  res.json({ success: true, message: 'Review deleted' });
});

module.exports = router;
