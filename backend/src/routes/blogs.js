const express = require('express');
const { z } = require('zod');
const { queryAll, queryOne, run } = require('../db/database');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { calculateReadingTime, formatBlog, slugify } = require('../utils/helpers');

const router = express.Router();

const blogSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().max(220).optional(),
  excerpt: z.string().min(1).max(500),
  content: z.string().min(1),
  cover_image: z.string().max(500).optional().default(''),
  tags: z.array(z.string()).optional().default([]),
  category: z.string().max(80).optional().default('Engineering'),
  reading_time: z.coerce.number().int().min(1).max(120).optional(),
  published: z.boolean().optional().default(true),
  published_at: z.string().optional(),
});

function ensureUniqueSlug(baseSlug, excludeId = null) {
  let candidate = slugify(baseSlug);
  let counter = 1;
  while (true) {
    const existing = excludeId
      ? queryOne('SELECT id FROM blogs WHERE slug = ? AND id != ?', [candidate, excludeId])
      : queryOne('SELECT id FROM blogs WHERE slug = ?', [candidate]);
    if (!existing) return candidate;
    counter += 1;
    candidate = `${slugify(baseSlug)}-${counter}`;
  }
}

router.get('/', optionalAuth, (req, res) => {
  const { category, published } = req.query;
  const conditions = [];
  const params = [];

  if (!req.user) {
    conditions.push('published = 1');
  } else if (published === 'true' || published === '1') {
    conditions.push('published = 1');
  } else if (published === 'false' || published === '0') {
    conditions.push('published = 0');
  }

  if (category && category !== 'All') {
    conditions.push('category = ?');
    params.push(category);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = queryAll(`SELECT * FROM blogs ${where} ORDER BY published_at DESC, id DESC`, params);
  return res.json(rows.map(formatBlog));
});

router.get('/:idOrSlug', optionalAuth, (req, res) => {
  const key = req.params.idOrSlug;
  const isNumeric = /^\d+$/.test(key);
  const row = isNumeric
    ? queryOne('SELECT * FROM blogs WHERE id = ?', [Number(key)])
    : queryOne('SELECT * FROM blogs WHERE slug = ?', [key]);
  if (!row) return res.status(404).json({ error: 'Blog post not found.' });
  if (!row.published && !req.user) {
    return res.status(404).json({ error: 'Blog post not found.' });
  }
  return res.json(formatBlog(row));
});

router.post('/', authenticate, (req, res, next) => {
  try {
    const data = blogSchema.parse(req.body);
    const slug = ensureUniqueSlug(data.slug || data.title);
    const readingTime = data.reading_time || calculateReadingTime(data.content);
    const publishedAt = data.published_at || new Date().toISOString().slice(0, 10);
    const result = run(
      `INSERT INTO blogs (
        title, slug, excerpt, content, cover_image, tags_json, category,
        reading_time, published, published_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.title,
        slug,
        data.excerpt,
        data.content,
        data.cover_image,
        JSON.stringify(data.tags || []),
        data.category,
        readingTime,
        data.published ? 1 : 0,
        publishedAt,
      ]
    );
    const created = queryOne('SELECT * FROM blogs WHERE id = ?', [result.lastInsertRowid]);
    return res.status(201).json(formatBlog(created));
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', authenticate, (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = queryOne('SELECT * FROM blogs WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Blog post not found.' });
    const data = blogSchema.parse(req.body);
    const slug = ensureUniqueSlug(data.slug || data.title, id);
    const readingTime = data.reading_time || calculateReadingTime(data.content);
    const publishedAt = data.published_at || existing.published_at;
    run(
      `UPDATE blogs SET
        title = ?, slug = ?, excerpt = ?, content = ?, cover_image = ?,
        tags_json = ?, category = ?, reading_time = ?, published = ?,
        published_at = ?, updated_at = datetime('now')
       WHERE id = ?`,
      [
        data.title,
        slug,
        data.excerpt,
        data.content,
        data.cover_image,
        JSON.stringify(data.tags || []),
        data.category,
        readingTime,
        data.published ? 1 : 0,
        publishedAt,
        id,
      ]
    );
    const updated = queryOne('SELECT * FROM blogs WHERE id = ?', [id]);
    return res.json(formatBlog(updated));
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', authenticate, (req, res) => {
  const id = Number(req.params.id);
  const existing = queryOne('SELECT id FROM blogs WHERE id = ?', [id]);
  if (!existing) return res.status(404).json({ error: 'Blog post not found.' });
  run('DELETE FROM blogs WHERE id = ?', [id]);
  return res.json({ deleted: true, id });
});

module.exports = router;
