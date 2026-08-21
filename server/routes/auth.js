// routes/auth.js
// Demonstrates:
//   A07 - Identification and Authentication Failures
//     * Passwords compared in plaintext (no hashing).
//     * No account lockout / rate limiting on failed logins.
//     * JWT signed with a hardcoded, weak, low-entropy secret.
//   A01 - Broken Access Control (see middleware.js + /me)
const express = require('express');
const jwt = require('jsonwebtoken');
const { db } = require('../db');
const { JWT_SECRET } = require('../config');

const router = express.Router();

// POST /api/login
// A07: plaintext credential comparison + no lockout/rate limiting.
router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'username and password required' });
  }

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  // Plaintext comparison (no bcrypt/scrypt/argon2).
  if (!user || user.password !== password) {
    // A09: failures are silently ignored here (no logging/alerting).
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  // Weak, short-lived-by-design token signed with a guessable secret.
  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { algorithm: 'HS256' }
  );
  res.json({ token, role: user.role, username: user.username });
});

// POST /api/register
// A07: accepts weak passwords (no policy) and stores them in plaintext.
router.post('/register', (req, res) => {
  const { username, password, email } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'username and password required' });
  }
  try {
    const info = db
      .prepare('INSERT INTO users (username, password, role, email) VALUES (?, ?, ?, ?)')
      .run(username, password, 'user', email || null);
    res.json({ id: info.lastInsertRowid, username });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// GET /api/me
// A01: returns the caller's profile. Combined with requireAuth (which does
// NOT enforce role), this is safe-ish, but admin data leakage is shown in
// users.js (/api/users/:id and /api/admin/all).
router.get('/me', (req, res) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing token' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = db
      .prepare('SELECT id, username, role, email FROM users WHERE id = ?')
      .get(decoded.id);
    res.json(user);
  } catch (e) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

module.exports = router;
