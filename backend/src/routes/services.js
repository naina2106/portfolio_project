const express = require('express');
const { z } = require('zod');
const { queryAll, queryOne, run } = require('../db/database');
const { authenticate } = require('../middleware/auth');
const { formatService } = require('../utils/helpers');

const router = express.Router();

const serviceSchema = z.object({
  title: z.string().min(1).max(160),
  description: z.string().min(1).max(600),
  icon: z.string().max(60).optional().default('code'),
  features: z.array(z.string()).optional().default([]),
  price_label: z.string().max(80).optional().default(''),
  sort_order: z.coerce.number().int().min(0).optional().default(0),
});

router.get('/', (_req, res) => {
  const rows = queryAll('SELECT * FROM services ORDER BY sort_order ASC, id ASC');
  return res.json(rows.map(formatService));
});

router.get('/:id', (req, res) => {
  const row = queryOne('SELECT * FROM services WHERE id = ?', [Number(req.params.id)]);
  if (!row) return res.status(404).json({ error: 'Service not found.' });
  return res.json(formatService(row));
});

router.post('/', authenticate, (req, res, next) => {
  try {
    const data = serviceSchema.parse(req.body);
    const result = run(
      'INSERT INTO services (title, description, icon, features_json, price_label, sort_order) VALUES (?, ?, ?, ?, ?, ?)',
      [data.title, data.description, data.icon, JSON.stringify(data.features || []), data.price_label, data.sort_order]
    );
    const created = queryOne('SELECT * FROM services WHERE id = ?', [result.lastInsertRowid]);
    return res.status(201).json(formatService(created));
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', authenticate, (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = queryOne('SELECT id FROM services WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Service not found.' });
    const data = serviceSchema.parse(req.body);
    run(
      `UPDATE services SET
        title = ?, description = ?, icon = ?, features_json = ?, price_label = ?, sort_order = ?
       WHERE id = ?`,
      [data.title, data.description, data.icon, JSON.stringify(data.features || []), data.price_label, data.sort_order, id]
    );
    const updated = queryOne('SELECT * FROM services WHERE id = ?', [id]);
    return res.json(formatService(updated));
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', authenticate, (req, res) => {
  const id = Number(req.params.id);
  const existing = queryOne('SELECT id FROM services WHERE id = ?', [id]);
  if (!existing) return res.status(404).json({ error: 'Service not found.' });
  run('DELETE FROM services WHERE id = ?', [id]);
  return res.json({ deleted: true, id });
});

module.exports = router;
