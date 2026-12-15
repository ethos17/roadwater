const path = require('node:path');

const production = process.env.NODE_ENV === 'production';

if (production && !process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET must be set in production');
}

module.exports = {
  production,
  port: Number(process.env.PORT) || 3000,
  sessionSecret: process.env.SESSION_SECRET || 'dev-only-secret',
  databasePath: process.env.DATABASE_PATH || path.join(__dirname, '..', 'data', 'roadwater.db'),
};
