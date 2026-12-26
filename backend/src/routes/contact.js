const express = require('express');
const { z } = require('zod');
const { queryAll, queryOne, run } = require('../db/database');
const { authenticate } = require('../middleware/auth');
const { formatMessage } = require('../utils/helpers');
const { sendContactEmail } = require('../utils/mailer');

const router = express.Router();

const contactSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  subject: z.string().max(200).optional().default('Portfolio Inquiry'),
  message: z.string().min(10).max(5000),
});

const statusSchema = z.object({
  status: z.enum(['unread', 'read', 'archived']),
});

// Public contact form submission
router.post('/', async (req, res, next) => {
  try {
    const data = contactSchema.parse(req.body);
    const emailResult = await sendContactEmail(data);
    const result = run(
      'INSERT INTO messages (name, email, subject, message, status, email_sent) VALUES (?, ?, ?, ?, ?, ?)',
      [data.name, data.email, data.subject, data.message, 'unread', emailResult.sent ? 1 : 0]
    );
    const created = queryOne('SELECT * FROM messages WHERE id = ?', [result.lastInsertRowid]);
    return res.status(201).json({
      message: 'Thanks for reaching out! Your message has been received.',
      emailDispatched: emailResult.sent,
      data: formatMessage(created),
    });
  } catch (err) {
    return next(err);
  }
});

// Protected inbox endpoints for Admin Panel
router.get('/', authenticate, (req, res) => {
  const { status } = req.query;
  const rows = status
    ? queryAll('SELECT * FROM messages WHERE status = ? ORDER BY id DESC', [status])
    : queryAll('SELECT * FROM messages ORDER BY id DESC');
  return res.json(rows.map(formatMessage));
});

router.patch('/:id', authenticate, (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = queryOne('SELECT id FROM messages WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Message not found.' });
    const { status } = statusSchema.parse(req.body);
    run('UPDATE messages SET status = ? WHERE id = ?', [status, id]);
    const updated = queryOne('SELECT * FROM messages WHERE id = ?', [id]);
    return res.json(formatMessage(updated));
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', authenticate, (req, res) => {
  const id = Number(req.params.id);
  const existing = queryOne('SELECT id FROM messages WHERE id = ?', [id]);
  if (!existing) return res.status(404).json({ error: 'Message not found.' });
  run('DELETE FROM messages WHERE id = ?', [id]);
  return res.json({ deleted: true, id });
});

module.exports = router;
