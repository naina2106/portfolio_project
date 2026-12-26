const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const parseOrigins = (value) => {
  if (!value) return ['http://localhost:3000', 'http://localhost:5173'];
  return value.split(',').map((item) => item.trim()).filter(Boolean);
};

module.exports = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientOrigins: parseOrigins(process.env.CLIENT_ORIGINS),
  jwtSecret: process.env.JWT_SECRET || 'dev-portfolio-cms-access-secret-2026',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-portfolio-cms-refresh-secret-2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  adminName: process.env.ADMIN_NAME || 'Alex Mercer',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@portfolio.dev',
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin123!',
  dbPath: path.resolve(__dirname, '../../', process.env.DB_PATH || './data/cms.sqlite'),
  uploadDir: path.resolve(__dirname, '../../', process.env.UPLOAD_DIR || './uploads'),
  maxFileSizeBytes: (Number(process.env.MAX_FILE_SIZE_MB) || 5) * 1024 * 1024,
  publicBaseUrl: (process.env.PUBLIC_BASE_URL || `http://localhost:${Number(process.env.PORT) || 5000}`).replace(/\/+$/, ''),
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    notifyEmail: process.env.CONTACT_NOTIFY_EMAIL || 'admin@portfolio.dev',
  },
};
