const express = require('express');
const { z } = require('zod');
const { queryAll, queryOne, run } = require('../db/database');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { formatProject, slugify } = require('../utils/helpers');

const router = express.Router();

const projectSchema = z.object({
  title: z.string().min(1).max(160),
  slug: z.string().max(180).optional(),
  summary: z.string().min(1).max(400),
  description: z.string().optional().default(''),
  tech_stack: z.array(z.string()).optional().default([]),
  category: z.string().max(80).optional().default('Web App'),
  live_url: z.string().max(500).optional().default(''),
  github_url: z.string().max(500).optional().default(''),
  image_url: z.string().max(500).optional().default(''),
  featured: z.boolean().optional().default(false),
  status: z.enum(['published', 'draft']).optional().default('published'),
  sort_order: z.coerce.number().int().min(0).optional().default(0),
});

function ensureUniqueSlug(baseSlug, excludeId = null) {
  let candidate = slugify(baseSlug);
  let counter = 1;
  while (true) {
    const existing = excludeId
      ? queryOne('SELECT id FROM projects WHERE slug = ? AND id != ?', [candidate, excludeId])
      : queryOne('SELECT id FROM projects WHERE slug = ?', [candidate]);
    if (!existing) return candidate;
    counter += 1;
    candidate = `${slugify(baseSlug)}-${counter}`;
  }
}

router.get('/', optionalAuth, (req, res) => {
  const { featured, category, status } = req.query;
  const conditions = [];
  const params = [];

  if (!req.user) {
    conditions.push('status = ?');
    params.push('published');
  } else if (status) {
    conditions.push('status = ?');
    params.push(status);
  }

  if (featured === 'true' || featured === '1') {
    conditions.push('featured = 1');
  }
  if (category && category !== 'All') {
    conditions.push('category = ?');
    params.push(category);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = queryAll(
    `SELECT * FROM projects ${where} ORDER BY sort_order ASC, id DESC`,
    params
  );
  return res.json(rows.map(formatProject));
});

router.get('/:idOrSlug', optionalAuth, (req, res) => {
  const key = req.params.idOrSlug;
  const isNumeric = /^\d+$/.test(key);
  const row = isNumeric
    ? queryOne('SELECT * FROM projects WHERE id = ?', [Number(key)])
    : queryOne('SELECT * FROM projects WHERE slug = ?', [key]);
  if (!row) return res.status(404).json({ error: 'Project not found.' });
  if (row.status !== 'published' && !req.user) {
    return res.status(404).json({ error: 'Project not found.' });
  }
  return res.json(formatProject(row));
});

router.post('/', authenticate, (req, res, next) => {
  try {
    const data = projectSchema.parse(req.body);
    const slug = ensureUniqueSlug(data.slug || data.title);
    const result = run(
      `INSERT INTO projects (
        title, slug, summary, description, tech_stack_json, category,
        live_url, github_url, image_url, featured, status, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.title,
        slug,
        data.summary,
        data.description,
        JSON.stringify(data.tech_stack || []),
        data.category,
        data.live_url,
        data.github_url,
        data.image_url,
        data.featured ? 1 : 0,
        data.status,
        data.sort_order,
      ]
    );
    const created = queryOne('SELECT * FROM projects WHERE id = ?', [result.lastInsertRowid]);
    return res.status(201).json(formatProject(created));
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', authenticate, (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = queryOne('SELECT * FROM projects WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Project not found.' });
    const data = projectSchema.parse(req.body);
    const slug = ensureUniqueSlug(data.slug || data.title, id);
    run(
      `UPDATE projects SET
        title = ?, slug = ?, summary = ?, description = ?, tech_stack_json = ?,
        category = ?, live_url = ?, github_url = ?, image_url = ?, featured = ?,
        status = ?, sort_order = ?, updated_at = datetime('now')
       WHERE id = ?`,
      [
        data.title,
        slug,
        data.summary,
        data.description,
        JSON.stringify(data.tech_stack || []),
        data.category,
        data.live_url,
        data.github_url,
        data.image_url,
        data.featured ? 1 : 0,
        data.status,
        data.sort_order,
        id,
      ]
    );
    const updated = queryOne('SELECT * FROM projects WHERE id = ?', [id]);
    return res.json(formatProject(updated));
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', authenticate, (req, res) => {
  const id = Number(req.params.id);
  const existing = queryOne('SELECT id FROM projects WHERE id = ?', [id]);
  if (!existing) return res.status(404).json({ error: 'Project not found.' });
  run('DELETE FROM projects WHERE id = ?', [id]);
  return res.json({ deleted: true, id });
});

module.exports = router;
