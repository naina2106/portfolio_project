const express = require('express');
const { queryAll, queryOne } = require('../db/database');
const { authenticate } = require('../middleware/auth');
const { formatMessage } = require('../utils/helpers');

const router = express.Router();

router.get('/', authenticate, (_req, res) => {
  const counts = {
    projects: queryOne('SELECT COUNT(*) AS count FROM projects').count,
    publishedProjects: queryOne("SELECT COUNT(*) AS count FROM projects WHERE status = 'published'").count,
    blogs: queryOne('SELECT COUNT(*) AS count FROM blogs').count,
    publishedBlogs: queryOne('SELECT COUNT(*) AS count FROM blogs WHERE published = 1').count,
    skills: queryOne('SELECT COUNT(*) AS count FROM skills').count,
    experience: queryOne('SELECT COUNT(*) AS count FROM experience').count,
    testimonials: queryOne('SELECT COUNT(*) AS count FROM testimonials').count,
    services: queryOne('SELECT COUNT(*) AS count FROM services').count,
    media: queryOne('SELECT COUNT(*) AS count FROM media').count,
    messages: queryOne('SELECT COUNT(*) AS count FROM messages').count,
    unreadMessages: queryOne("SELECT COUNT(*) AS count FROM messages WHERE status = 'unread'").count,
  };

  const recentMessages = queryAll('SELECT * FROM messages ORDER BY id DESC LIMIT 5').map(formatMessage);
  const recentProjects = queryAll('SELECT id, title, category, status, featured, updated_at FROM projects ORDER BY id DESC LIMIT 4');
  const recentBlogs = queryAll('SELECT id, title, category, published, published_at FROM blogs ORDER BY id DESC LIMIT 4');

  return res.json({
    counts,
    recentMessages,
    recentProjects,
    recentBlogs,
  });
});

module.exports = router;
