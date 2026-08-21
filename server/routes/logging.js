// routes/logging.js
// Demonstrates:
//   A09 - Security Logging and Monitoring Failures
//     * /api/login (auth.js) does NOT log failed attempts, so brute-force
//       and credential-stuffing attacks leave no auditable trail and no
//       alerting trigger.
//     * This route simulates an "audit log" endpoint that is missing in the
//       app, illustrating the lack of centralized security event monitoring.
//     * Sensitive events are written to a world-readable file instead of a
//       protected, tamper-evident log store.
const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();
const LOG_FILE = path.join(__dirname, '..', 'events.log');

// A09: a barebones, insecure "log" that anyone can read and that stores
// PII in cleartext. Real apps should ship logs to a SIEM with integrity
// controls and never expose them over HTTP.
router.post('/log', (req, res) => {
  const entry = { ts: new Date().toISOString(), ...(req.body || {}) };
  fs.appendFileSync(LOG_FILE, JSON.stringify(entry) + '\n');
  res.json({ ok: true });
});

router.get('/log', (req, res) => {
  // A09 + A01: no auth on the audit log; anyone can read all events.
  try {
    const data = fs.readFileSync(LOG_FILE, 'utf8').split('\n').filter(Boolean);
    res.json(data.map((l) => JSON.parse(l)));
  } catch (e) {
    res.json([]);
  }
});

module.exports = router;
