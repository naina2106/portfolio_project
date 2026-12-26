const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const config = require('./config/env');
const { initDb } = require('./db/database');
const { seedDatabase } = require('./db/seed');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth');
const aboutRoutes = require('./routes/about');
const skillsRoutes = require('./routes/skills');
const projectsRoutes = require('./routes/projects');
const blogsRoutes = require('./routes/blogs');
const experienceRoutes = require('./routes/experience');
const testimonialsRoutes = require('./routes/testimonials');
const servicesRoutes = require('./routes/services');
const uploadRoutes = require('./routes/upload');
const contactRoutes = require('./routes/contact');
const statsRoutes = require('./routes/stats');

function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        if (config.clientOrigins.includes(origin) || config.nodeEnv !== 'production') {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Serve uploaded media files
  app.use('/uploads', express.static(config.uploadDir));

  // Root welcome & API index (HTML dashboard for browsers, JSON for API clients)
  app.get('/', (req, res) => {
    const portfolioUrl = process.env.PORTFOLIO_URL || 'http://localhost:3000';
    const adminUrl = process.env.ADMIN_URL || 'http://localhost:5174';
    const endpoints = [
      '/api/auth/login',
      '/api/auth/refresh',
      '/api/about',
      '/api/skills',
      '/api/projects',
      '/api/blogs',
      '/api/experience',
      '/api/testimonials',
      '/api/services',
      '/api/upload/image',
      '/api/media',
      '/api/contact',
      '/api/stats',
    ];

    if (req.accepts('html')) {
      const endpointItems = endpoints
        .map((ep) => {
          const isGettable = !ep.includes('/auth/') && !ep.includes('/upload/') && !ep.includes('/contact') && !ep.includes('/stats') && !ep.includes('/media');
          return isGettable
            ? `<li><a href="${ep}">${ep}</a></li>`
            : `<li><span>${ep}</span></li>`;
        })
        .join('');

      return res.type('html').send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Portfolio Custom CMS API</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Inter, Segoe UI, system-ui, sans-serif; background: #0B0D12; color: #F4F1EA; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; }
    .card { max-width: 680px; width: 100%; background: #12161F; border: 1px solid rgba(255,255,255,0.1); border-radius: 20px; padding: 36px; }
    .badge { display: inline-flex; align-items: center; gap: 8px; font-size: 12px; color: #5CC4B8; background: rgba(92,196,184,0.12); border: 1px solid rgba(92,196,184,0.25); padding: 5px 12px; border-radius: 999px; margin-bottom: 18px; }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: #5CC4B8; }
    h1 { font-size: 28px; margin-bottom: 10px; letter-spacing: -0.02em; }
    p { color: #9CA3AF; line-height: 1.6; font-size: 14px; margin-bottom: 24px; }
    .buttons { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 28px; }
    .btn { text-decoration: none; font-size: 14px; font-weight: 600; padding: 11px 20px; border-radius: 999px; transition: opacity 0.2s; }
    .btn:hover { opacity: 0.9; }
    .btn-primary { background: #E69B56; color: #0B0D12; }
    .btn-secondary { background: rgba(255,255,255,0.08); color: #F4F1EA; border: 1px solid rgba(255,255,255,0.14); }
    h2 { font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: #9CA3AF; margin-bottom: 12px; }
    ul { list-style: none; display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 8px; }
    li a, li span { display: block; font-family: ui-monospace, SFMono-Regular, monospace; font-size: 12px; padding: 8px 12px; border-radius: 10px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); color: #D1D5DB; text-decoration: none; }
    li a:hover { border-color: #E69B56; color: #E69B56; }
    .creds { margin-top: 22px; padding: 12px 14px; border-radius: 12px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); font-size: 12px; color: #9CA3AF; }
    .creds code { color: #F4F1EA; font-family: ui-monospace, monospace; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge"><span class="dot"></span> API Server Running on Port ${config.port}</div>
    <h1>Portfolio Custom CMS API</h1>
    <p>This port serves the Express REST API &amp; SQLite database. Open the Portfolio website or CMS Admin Studio using the buttons below:</p>
    <div class="buttons">
      <a class="btn btn-primary" href="${portfolioUrl}" target="_blank">Open Portfolio Website (3000)</a>
      <a class="btn btn-secondary" href="${adminUrl}" target="_blank">Open CMS Admin Studio (5174)</a>
      <a class="btn btn-secondary" href="/api/health">Health JSON</a>
    </div>
    <h2>API Endpoints</h2>
    <ul>${endpointItems}</ul>
    <div class="creds">Admin Studio login: <code>admin@portfolio.dev</code> / <code>Admin123!</code></div>
  </div>
</body>
</html>`);
    }

    return res.json({
      service: 'Portfolio Custom CMS API',
      status: 'running',
      links: {
        portfolio: portfolioUrl,
        adminStudio: adminUrl,
        health: '/api/health',
      },
      endpoints,
    });
  });

  // Health check
  app.get(['/health', '/api/health'], (_req, res) => {
    res.json({
      status: 'ok',
      service: 'portfolio-cms-backend',
      timestamp: new Date().toISOString(),
    });
  });

  // Mount routes under both /api/* and /* so either URL convention works cleanly
  const mount = (prefix) => {
    app.use(`${prefix}/auth`, authRoutes);
    app.use(`${prefix}/about`, aboutRoutes);
    app.use(`${prefix}/skills`, skillsRoutes);
    app.use(`${prefix}/projects`, projectsRoutes);
    app.use(`${prefix}/blogs`, blogsRoutes);
    app.use(`${prefix}/experience`, experienceRoutes);
    app.use(`${prefix}/testimonials`, testimonialsRoutes);
    app.use(`${prefix}/services`, servicesRoutes);
    app.use(`${prefix}/upload`, uploadRoutes);
    app.use(`${prefix}/media`, uploadRoutes);
    app.use(`${prefix}/contact`, contactRoutes);
    app.use(`${prefix}/messages`, contactRoutes);
    app.use(`${prefix}/stats`, statsRoutes);
  };

  mount('/api');
  mount('');

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

async function start() {
  await initDb();
  await seedDatabase({ force: false });

  const app = createApp();
  app.listen(config.port, () => {
    console.log(`Portfolio CMS API running on http://localhost:${config.port}`);
    console.log(`Seeded admin login: ${config.adminEmail} / ${config.adminPassword}`);
  });
}

if (require.main === module) {
  start().catch((err) => {
    console.error('Failed to start CMS backend:', err);
    process.exit(1);
  });
}

module.exports = { createApp, start };
