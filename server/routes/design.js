// routes/design.js
// Demonstrates:
//   A04 - Insecure Design
//     * Password-reset tokens are fully predictable (deterministic,
//       no randomness), so an attacker can forge a reset for any user.
//     * No rate limiting / anti-automation on sensitive flows (shown here
//       as a documented lack of throttling on the OTP endpoint).
const express = require('express');
const crypto = require('crypto');
const { db } = require('../db');

const router = express.Router();

// GET /api/reset-token?username=bob
// A04: predictable reset token. It is just a reversible encoding of the
// username plus a static salt -> trivially forgeable, no entropy.
router.get('/reset-token', (req, res) => {
  const { username } = req.query;
  if (!username) return res.status(400).json({ error: 'username required' });
  const user = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (!user) return res.status(404).json({ error: 'user not found' });
  // Insecure: deterministic, no random nonce, no expiry worth mentioning.
  const token = Buffer.from(`${username}:static-salt:${user.id}`).toString('base64');
  res.json({ username, resetToken: token });
});

// POST /api/reset-password { username, resetToken, newPassword }
// A04: accepts the predictable token and updates the password in plaintext.
router.post('/reset-password', (req, res) => {
  const { username, resetToken, newPassword } = req.body || {};
  const expected = Buffer.from(
    `${username}:static-salt:` + (db.prepare('SELECT id FROM users WHERE username = ?').get(username)?.id || 0)
  ).toString('base64');
  if (resetToken !== expected) return res.status(403).json({ error: 'invalid token' });
  db.prepare('UPDATE users SET password = ? WHERE username = ?').run(newPassword, username);
  res.json({ ok: true });
});

// GET /api/otp?user=bob
// A04: "one-time" code generated without a secure RNG and with no rate limit,
// making brute-force trivial.
router.get('/otp', (req, res) => {
  const { user } = req.query;
  if (!user) return res.status(400).json({ error: 'user required' });
  const code = String(crypto.createHash('md5').update(user + 'otp').digest('hex')).slice(0, 6);
  res.json({ user, otp: code });
});

module.exports = router;
