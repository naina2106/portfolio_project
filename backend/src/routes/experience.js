const express = require('express');
const { z } = require('zod');
const { queryAll, queryOne, run } = require('../db/database');
const { authenticate } = require('../middleware/auth');
const { formatExperience } = require('../utils/helpers');

const router = express.Router();

const experienceSchema = z.object({
  role: z.string().min(1).max(160),
  company: z.string().min(1).max(160),
  location: z.string().max(150).optional().default(''),
  start_date: z.string().min(1).max(40),
  end_date: z.string().max(40).optional().default(''),
  is_current: z.boolean().optional().default(false),
  description: z.string().optional().default(''),
  highlights: z.array(z.string()).optional().default([]),
  type: z.enum(['work', 'education']).optional().default('work'),
  sort_order: z.coerce.number().int().min(0).optional().default(0),
});

router.get('/', (req, res) => {
  const { type } = req.query;
  const rows = type
    ? queryAll('SELECT * FROM experience WHERE type = ? ORDER BY sort_order ASC, start_date DESC', [type])
    : queryAll('SELECT * FROM experience ORDER BY sort_order ASC, start_date DESC');
  return res.json(rows.map(formatExperience));
});

router.get('/:id', (req, res) => {
  const row = queryOne('SELECT * FROM experience WHERE id = ?', [Number(req.params.id)]);
  if (!row) return res.status(404).json({ error: 'Experience entry not found.' });
  return res.json(formatExperience(row));
});

router.post('/', authenticate, (req, res, next) => {
  try {
    const data = experienceSchema.parse(req.body);
    const result = run(
      `INSERT INTO experience (
        role, company, location, start_date, end_date, is_current,
        description, highlights_json, type, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.role,
        data.company,
        data.location,
        data.start_date,
        data.is_current ? '' : data.end_date,
        data.is_current ? 1 : 0,
        data.description,
        JSON.stringify(data.highlights || []),
        data.type,
        data.sort_order,
      ]
    );
    const created = queryOne('SELECT * FROM experience WHERE id = ?', [result.lastInsertRowid]);
    return res.status(201).json(formatExperience(created));
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', authenticate, (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = queryOne('SELECT id FROM experience WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Experience entry not found.' });
    const data = experienceSchema.parse(req.body);
    run(
      `UPDATE experience SET
        role = ?, company = ?, location = ?, start_date = ?, end_date = ?,
        is_current = ?, description = ?, highlights_json = ?, type = ?, sort_order = ?
       WHERE id = ?`,
      [
        data.role,
        data.company,
        data.location,
        data.start_date,
        data.is_current ? '' : data.end_date,
        data.is_current ? 1 : 0,
        data.description,
        JSON.stringify(data.highlights || []),
        data.type,
        data.sort_order,
        id,
      ]
    );
    const updated = queryOne('SELECT * FROM experience WHERE id = ?', [id]);
    return res.json(formatExperience(updated));
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', authenticate, (req, res) => {
  const id = Number(req.params.id);
  const existing = queryOne('SELECT id FROM experience WHERE id = ?', [id]);
  if (!existing) return res.status(404).json({ error: 'Experience entry not found.' });
  run('DELETE FROM experience WHERE id = ?', [id]);
  return res.json({ deleted: true, id });
});

module.exports = router;
