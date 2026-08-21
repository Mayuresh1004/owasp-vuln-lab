// routes/comments.js
// Demonstrates:
//   A03 - Injection (Stored XSS)
//     * Comment bodies are stored and returned WITHOUT any sanitization or
//       output encoding. The React client renders them with
//       dangerouslySetInnerHTML, so <script>/<img onerror> payloads execute.
const express = require('express');
const { db } = require('../db');

const router = express.Router();

// GET /api/comments -> raw, unsanitized comment bodies.
router.get('/comments', (req, res) => {
  const rows = db
    .prepare('SELECT id, author, body, created_at FROM comments ORDER BY id DESC')
    .all();
  res.json(rows);
});

// POST /api/comments { author, body }
// No validation, escaping, or CSP. Stored verbatim.
router.post('/comments', (req, res) => {
  const { author, body } = req.body || {};
  if (!author || !body) {
    return res.status(400).json({ error: 'author and body required' });
  }
  const info = db
    .prepare('INSERT INTO comments (author, body, created_at) VALUES (?, ?, ?)')
    .run(author, body, new Date().toISOString());
  res.json({ id: info.lastInsertRowid, author, body });
});

module.exports = router;
