// routes/misconfig.js
// Demonstrates:
//   A05 - Security Misconfiguration
//     * /api/debug/config exposes secrets (JWT secret, default admin creds).
//     * No security headers (HSTS, CSP, X-Content-Type-Options) are set.
//     * Verbose stack traces are returned to clients (see server.js handler).
//     * Debug mode is on by default.
const express = require('express');
const { JWT_SECRET, DEBUG } = require('../config');
const { DB_PATH } = require('../db');

const router = express.Router();

// A05: sensitive configuration / secrets disclosure.
router.get('/debug/config', (req, res) => {
  if (process.env.NODE_ENV === 'production' || !DEBUG) {
    return res.status(403).json({ error: 'Access denied' });
  }
  res.json({
    debug: DEBUG,
    nodeEnv: process.env.NODE_ENV || 'development',
  });
});

// A05: an unauthenticated "admin console" page that should never be public.
router.get('/debug/phpinfo', (req, res) => {
  res.type('text/plain').send(
    'PHP Version => disabled (demo endpoint)\nServer Admin => root@lab.local\nDocument Root => /var/www/html\n'
  );
});

module.exports = router;
