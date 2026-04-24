const express = require('express');
const { getDb } = require('../db/database');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

const MAINT_SELECT = `
  SELECT m.*, c.name as car_name, c.brand as car_brand
  FROM maintenance m JOIN cars c ON m.car_id = c.id
`;

// GET /api/maintenance
router.get('/', requireAdmin, (req, res) => {
  const { carId } = req.query;
  const db = getDb();
  const records = carId
    ? db.prepare(MAINT_SELECT + ' WHERE m.car_id = ? ORDER BY m.service_date DESC').all(carId)
    : db.prepare(MAINT_SELECT + ' ORDER BY m.service_date DESC').all();
  res.json({ success: true, message: 'Maintenance records fetched', data: records });
});

// POST /api/maintenance  (admin) — accepts camelCase from frontend OR snake_case
router.post('/', requireAdmin, (req, res) => {
  const { carId, serviceType, service_type, description, serviceDate, service_date, nextServiceDate, next_service_date, cost, mechanicName, mechanic_name, status } = req.body;

  const svcType  = serviceType  || service_type;
  const svcDate  = serviceDate  || service_date;
  const nextDate = nextServiceDate || next_service_date;
  const mechanic = mechanicName || mechanic_name;

  if (!carId || !svcType) {
    return res.status(400).json({ success: false, message: 'Car ID and service type are required' });
  }

  const db = getDb();
  const result = db.prepare(
    'INSERT INTO maintenance (car_id, service_type, description, service_date, next_service_date, cost, mechanic_name, status) VALUES (?,?,?,?,?,?,?,?)'
  ).run(carId, svcType, description || null, svcDate || null, nextDate || null, cost || null, mechanic || null, status || 'scheduled');

  const record = db.prepare(MAINT_SELECT + ' WHERE m.id = ?').get(result.lastInsertRowid);
  res.json({ success: true, message: 'Maintenance record added', data: record });
});

// PUT /api/maintenance/:id  (admin)
router.put('/:id', requireAdmin, (req, res) => {
  const { service_type, description, service_date, next_service_date, cost, mechanic_name, status } = req.body;
  const db = getDb();
  const updated = db.prepare(
    'UPDATE maintenance SET service_type=?, description=?, service_date=?, next_service_date=?, cost=?, mechanic_name=?, status=? WHERE id=?'
  ).run(service_type, description || null, service_date, next_service_date || null, cost || null, mechanic_name || null, status, req.params.id);

  if (!updated.changes) return res.status(404).json({ success: false, message: 'Record not found' });
  res.json({ success: true, message: 'Maintenance record updated' });
});

// DELETE /api/maintenance/:id  (admin)
router.delete('/:id', requireAdmin, (req, res) => {
  const db = getDb();
  const deleted = db.prepare('DELETE FROM maintenance WHERE id = ?').run(req.params.id);
  if (!deleted.changes) return res.status(404).json({ success: false, message: 'Record not found' });
  res.json({ success: true, message: 'Maintenance record deleted' });
});

module.exports = router;
