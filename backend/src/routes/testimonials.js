const express = require('express');
const { z } = require('zod');
const { queryAll, queryOne, run } = require('../db/database');
const { authenticate } = require('../middleware/auth');
const { formatTestimonial } = require('../utils/helpers');

const router = express.Router();

const testimonialSchema = z.object({
  name: z.string().min(1).max(120),
  role: z.string().max(120).optional().default(''),
  company: z.string().max(120).optional().default(''),
  quote: z.string().min(1).max(1000),
  rating: z.coerce.number().int().min(1).max(5).optional().default(5),
  avatar_url: z.string().max(500).optional().default(''),
  featured: z.boolean().optional().default(true),
  sort_order: z.coerce.number().int().min(0).optional().default(0),
});

router.get('/', (_req, res) => {
  const rows = queryAll('SELECT * FROM testimonials ORDER BY sort_order ASC, id DESC');
  return res.json(rows.map(formatTestimonial));
});

router.get('/:id', (req, res) => {
  const row = queryOne('SELECT * FROM testimonials WHERE id = ?', [Number(req.params.id)]);
  if (!row) return res.status(404).json({ error: 'Testimonial not found.' });
  return res.json(formatTestimonial(row));
});

router.post('/', authenticate, (req, res, next) => {
  try {
    const data = testimonialSchema.parse(req.body);
    const result = run(
      `INSERT INTO testimonials (
        name, role, company, quote, rating, avatar_url, featured, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.name,
        data.role,
        data.company,
        data.quote,
        data.rating,
        data.avatar_url,
        data.featured ? 1 : 0,
        data.sort_order,
      ]
    );
    const created = queryOne('SELECT * FROM testimonials WHERE id = ?', [result.lastInsertRowid]);
    return res.status(201).json(formatTestimonial(created));
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', authenticate, (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = queryOne('SELECT id FROM testimonials WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Testimonial not found.' });
    const data = testimonialSchema.parse(req.body);
    run(
      `UPDATE testimonials SET
        name = ?, role = ?, company = ?, quote = ?, rating = ?,
        avatar_url = ?, featured = ?, sort_order = ?
       WHERE id = ?`,
      [
        data.name,
        data.role,
        data.company,
        data.quote,
        data.rating,
        data.avatar_url,
        data.featured ? 1 : 0,
        data.sort_order,
        id,
      ]
    );
    const updated = queryOne('SELECT * FROM testimonials WHERE id = ?', [id]);
    return res.json(formatTestimonial(updated));
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', authenticate, (req, res) => {
  const id = Number(req.params.id);
  const existing = queryOne('SELECT id FROM testimonials WHERE id = ?', [id]);
  if (!existing) return res.status(404).json({ error: 'Testimonial not found.' });
  run('DELETE FROM testimonials WHERE id = ?', [id]);
  return res.json({ deleted: true, id });
});

module.exports = router;
