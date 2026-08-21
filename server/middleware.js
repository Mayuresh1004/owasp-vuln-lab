// middleware.js
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('./config');

// requireAuth: validates that a JWT is present and valid.
// INTENTIONAL FLAW (A01 - Broken Access Control): this middleware only
// proves *a* user is authenticated. It does NOT check the user's role,
// so any logged-in user can reach admin-only routes.
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing token' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

module.exports = { requireAuth };
