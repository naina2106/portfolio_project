const express = require('express');
const { z } = require('zod');
const { queryOne, run } = require('../db/database');
const { authenticate } = require('../middleware/auth');
const { formatAbout } = require('../utils/helpers');

const router = express.Router();

const aboutSchema = z.object({
  full_name: z.string().min(1).max(120),
  headline: z.string().min(1).max(200),
  subheadline: z.string().max(200).optional().default(''),
  bio: z.string().min(1),
  extended_bio: z.string().optional().default(''),
  location: z.string().max(150).optional().default(''),
  email: z.string().email().or(z.literal('')).optional().default(''),
  phone: z.string().max(60).optional().default(''),
  availability: z.string().max(120).optional().default('Available for select projects'),
  avatar_url: z.string().max(500).optional().default(''),
  resume_url: z.string().max(500).optional().default(''),
  years_experience: z.coerce.number().int().min(0).max(80).optional().default(0),
  projects_completed: z.coerce.number().int().min(0).max(10000).optional().default(0),
  happy_clients: z.coerce.number().int().min(0).max(10000).optional().default(0),
  social_links: z
    .object({
      github: z.string().optional().default(''),
      linkedin: z.string().optional().default(''),
      twitter: z.string().optional().default(''),
      website: z.string().optional().default(''),
    })
    .optional()
    .default({}),
});

router.get('/', (_req, res) => {
  const row = queryOne('SELECT * FROM about WHERE id = 1');
  if (!row) return res.status(404).json({ error: 'About profile not found.' });
  return res.json(formatAbout(row));
});

router.put('/', authenticate, (req, res, next) => {
  try {
    const data = aboutSchema.parse(req.body);
    const existing = queryOne('SELECT id FROM about WHERE id = 1');
    const socialJson = JSON.stringify(data.social_links || {});

    if (existing) {
      run(
        `UPDATE about SET
          full_name = ?, headline = ?, subheadline = ?, bio = ?, extended_bio = ?,
          location = ?, email = ?, phone = ?, availability = ?, avatar_url = ?, resume_url = ?,
          years_experience = ?, projects_completed = ?, happy_clients = ?, social_links_json = ?,
          updated_at = datetime('now')
         WHERE id = 1`,
        [
          data.full_name,
          data.headline,
          data.subheadline,
          data.bio,
          data.extended_bio,
          data.location,
          data.email,
          data.phone,
          data.availability,
          data.avatar_url,
          data.resume_url,
          data.years_experience,
          data.projects_completed,
          data.happy_clients,
          socialJson,
        ]
      );
    } else {
      run(
        `INSERT INTO about (
          id, full_name, headline, subheadline, bio, extended_bio, location, email, phone,
          availability, avatar_url, resume_url, years_experience, projects_completed, happy_clients,
          social_links_json
        ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.full_name,
          data.headline,
          data.subheadline,
          data.bio,
          data.extended_bio,
          data.location,
          data.email,
          data.phone,
          data.availability,
          data.avatar_url,
          data.resume_url,
          data.years_experience,
          data.projects_completed,
          data.happy_clients,
          socialJson,
        ]
      );
    }

    const updated = queryOne('SELECT * FROM about WHERE id = 1');
    return res.json(formatAbout(updated));
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
