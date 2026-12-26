const express = require('express');
const { z } = require('zod');
const { queryAll, queryOne, run } = require('../db/database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

const skillSchema = z.object({
  name: z.string().min(1).max(100),
  category: z.string().min(1).max(80),
  proficiency: z.coerce.number().int().min(1).max(100).optional().default(80),
  icon: z.string().max(60).optional().default(''),
  sort_order: z.coerce.number().int().min(0).optional().default(0),
});

router.get('/', (req, res) => {
  const { category } = req.query;
  const rows = category
    ? queryAll('SELECT * FROM skills WHERE category = ? ORDER BY sort_order ASC, id ASC', [category])
    : queryAll('SELECT * FROM skills ORDER BY sort_order ASC, id ASC');
  return res.json(rows);
});

router.get('/:id', (req, res) => {
  const row = queryOne('SELECT * FROM skills WHERE id = ?', [Number(req.params.id)]);
  if (!row) return res.status(404).json({ error: 'Skill not found.' });
  return res.json(row);
});

router.post('/', authenticate, (req, res, next) => {
  try {
    const data = skillSchema.parse(req.body);
    const result = run(
      'INSERT INTO skills (name, category, proficiency, icon, sort_order) VALUES (?, ?, ?, ?, ?)',
      [data.name, data.category, data.proficiency, data.icon, data.sort_order]
    );
    const created = queryOne('SELECT * FROM skills WHERE id = ?', [result.lastInsertRowid]);
    return res.status(201).json(created);
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', authenticate, (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = queryOne('SELECT id FROM skills WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Skill not found.' });
    const data = skillSchema.parse(req.body);
    run(
      'UPDATE skills SET name = ?, category = ?, proficiency = ?, icon = ?, sort_order = ? WHERE id = ?',
      [data.name, data.category, data.proficiency, data.icon, data.sort_order, id]
    );
    const updated = queryOne('SELECT * FROM skills WHERE id = ?', [id]);
    return res.json(updated);
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', authenticate, (req, res) => {
  const id = Number(req.params.id);
  const existing = queryOne('SELECT id FROM skills WHERE id = ?', [id]);
  if (!existing) return res.status(404).json({ error: 'Skill not found.' });
  run('DELETE FROM skills WHERE id = ?', [id]);
  return res.json({ deleted: true, id });
});

module.exports = router;
