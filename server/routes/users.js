// routes/users.js
// Demonstrates:
//   A01 - Broken Access Control
//     * /api/users/:id has NO authorization check -> anyone can read any
//       user's record, including other admins.
//     * /api/admin/all uses requireAuth (authenticated) but NOT requireAdmin,
//       so any logged-in user can enumerate all accounts and their PII.
//   A02 - Cryptographic Failures
//     * Records include ssn and credit_card returned in plaintext.
//   A03 - Injection (SQL Injection)
//     * /api/products/search builds the query via string concatenation.
const express = require('express');
const { db } = require('../db');
const { requireAuth } = require('../middleware');

const router = express.Router();

// GET /api/users/:id
// A01 + A02: unauthenticated, returns sensitive PII (SSN, credit card).
router.get('/users/:id', (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'not found' });
  res.json(user); // leaks ssn + credit_card
});

// GET /api/admin/all
// A01: requireAuth proves identity but does not enforce the admin role.
router.get('/admin/all', requireAuth, (req, res) => {
  const users = db
    .prepare('SELECT id, username, role, email, ssn, credit_card FROM users')
    .all();
  res.json({ caller: req.user.username, users });
});

// GET /api/profile/:id
// A02: returns full sensitive profile without any encryption/tokenization.
router.get('/profile/:id', (req, res) => {
  const user = db
    .prepare('SELECT username, email, ssn, credit_card FROM users WHERE id = ?')
    .get(req.params.id);
  if (!user) return res.status(404).json({ error: 'not found' });
  res.json(user);
});

// GET /api/products/search?q=...
// A03: SQL Injection. The query is built by concatenating user input.
router.get('/products/search', (req, res) => {
  const q = req.query.q || '';
  const searchPattern = `%${q}%`;
  const sql = 'SELECT id, name, description, price FROM products WHERE name LIKE ? OR description LIKE ?';
  try {
    const rows = db.prepare(sql).all(searchPattern, searchPattern);
    res.json(rows);
  } catch (e) {
    // A05: raw DB error bubbled to client (see error handler).
    res.status(500).json({ error: e.message });
  }
});

// GET /api/products
router.get('/products', (req, res) => {
  res.json(db.prepare('SELECT * FROM products').all());
});

module.exports = router;
