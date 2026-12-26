const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const config = require('../config/env');
const { queryAll, queryOne, run } = require('../db/database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

if (!fs.existsSync(config.uploadDir)) {
  fs.mkdirSync(config.uploadDir, { recursive: true });
}

const allowedMimeTypes = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, config.uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.png';
    const safeExt = ext.replace(/[^a-z0-9.]/g, '') || '.png';
    const unique = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`;
    cb(null, unique);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: config.maxFileSizeBytes },
  fileFilter: (_req, file, cb) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      return cb(new Error('Only image files (JPEG, PNG, WebP, GIF, SVG) are allowed.'));
    }
    return cb(null, true);
  },
});

router.post('/image', authenticate, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file provided. Use form field "image".' });
  }
  const url = `${config.publicBaseUrl}/uploads/${req.file.filename}`;
  const altText = req.body.alt_text || req.file.originalname || '';
  const result = run(
    'INSERT INTO media (filename, original_name, mime_type, size, url, alt_text) VALUES (?, ?, ?, ?, ?, ?)',
    [req.file.filename, req.file.originalname, req.file.mimetype, req.file.size, url, altText]
  );
  const created = queryOne('SELECT * FROM media WHERE id = ?', [result.lastInsertRowid]);
  return res.status(201).json(created);
});

router.get('/', authenticate, (_req, res) => {
  const rows = queryAll('SELECT * FROM media ORDER BY id DESC');
  return res.json(rows);
});

router.delete('/:id', authenticate, (req, res) => {
  const id = Number(req.params.id);
  const item = queryOne('SELECT * FROM media WHERE id = ?', [id]);
  if (!item) return res.status(404).json({ error: 'Media item not found.' });
  const filePath = path.join(config.uploadDir, item.filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
  run('DELETE FROM media WHERE id = ?', [id]);
  return res.json({ deleted: true, id });
});

module.exports = router;
