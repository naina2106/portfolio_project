const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const config = require('../config/env');
const { queryOne, run } = require('../db/database');
const { authenticate } = require('../middleware/auth');
const { hashToken } = require('../utils/helpers');

const router = express.Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

function issueTokens(user) {
  const payload = { sub: user.id, email: user.email, name: user.name, role: user.role };
  const accessToken = jwt.sign(payload, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
  const refreshToken = jwt.sign(
    { sub: user.id, type: 'refresh' },
    config.jwtRefreshSecret,
    { expiresIn: config.jwtRefreshExpiresIn }
  );
  const decoded = jwt.decode(refreshToken);
  const expiresAt = new Date(decoded.exp * 1000).toISOString();
  run(
    'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)',
    [user.id, hashToken(refreshToken), expiresAt]
  );
  return { accessToken, refreshToken };
}

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const user = queryOne('SELECT * FROM users WHERE email = ?', [email.toLowerCase()]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const { accessToken, refreshToken } = issueTokens(user);
    return res.json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar_url: user.avatar_url,
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/refresh', (req, res, next) => {
  try {
    const { refreshToken } = refreshSchema.parse(req.body);
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, config.jwtRefreshSecret);
    } catch {
      return res.status(401).json({ error: 'Invalid or expired refresh token.' });
    }

    const tokenHash = hashToken(refreshToken);
    const stored = queryOne('SELECT * FROM refresh_tokens WHERE token_hash = ?', [tokenHash]);
    if (!stored || new Date(stored.expires_at).getTime() < Date.now()) {
      if (stored) run('DELETE FROM refresh_tokens WHERE id = ?', [stored.id]);
      return res.status(401).json({ error: 'Refresh token has been revoked or expired.' });
    }

    const user = queryOne('SELECT * FROM users WHERE id = ?', [decoded.sub]);
    if (!user) {
      return res.status(401).json({ error: 'User not found.' });
    }

    // Rotate refresh token
    run('DELETE FROM refresh_tokens WHERE id = ?', [stored.id]);
    const tokens = issueTokens(user);
    return res.json({
      ...tokens,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar_url: user.avatar_url,
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/logout', (req, res) => {
  const { refreshToken } = req.body || {};
  if (refreshToken) {
    run('DELETE FROM refresh_tokens WHERE token_hash = ?', [hashToken(refreshToken)]);
  }
  return res.json({ message: 'Signed out successfully.' });
});

router.get('/me', authenticate, (req, res) => {
  const user = queryOne(
    'SELECT id, name, email, role, avatar_url, created_at FROM users WHERE id = ?',
    [req.user.sub]
  );
  if (!user) return res.status(404).json({ error: 'User not found.' });
  return res.json({ user });
});

module.exports = router;
