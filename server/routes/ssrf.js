// routes/ssrf.js
// Demonstrates:
//   A10 - Server-Side Request Forgery (SSRF)
//     * The server fetches an arbitrary user-supplied URL with no scheme/
//       host allowlist and follows redirects. An attacker can target
//       internal services (e.g. http://169.254.169.254/ for cloud metadata,
//       or http://localhost:4000/api/debug/config).
//     * Uses axios@0.21.1, an outdated release with known SSRF/ReDoS issues.
const express = require('express');
const axios = require('axios');

const router = express.Router();

// GET /api/fetch?url=https://example.com
router.get('/fetch', async (req, res) => {
  const target = req.query.url;
  if (!target) return res.status(400).json({ error: 'url query param required' });
  try {
    // No validation of scheme/host; redirects followed by default.
    const resp = await axios.get(target, { timeout: 5000 });
    res.json({ status: resp.status, data: resp.data });
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

module.exports = router;
