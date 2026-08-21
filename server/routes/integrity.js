// routes/integrity.js
// Demonstrates:
//   A08 - Software and Data Integrity Failures
//     * /api/import accepts a "serialized" payload and reconstructs it with
//       eval() -> remote code execution / insecure deserialization.
//     * /api/merge accepts untrusted JSON that is shallow-merged into an
//       object, enabling prototype pollution (__proto__ injection).
const express = require('express');

const router = express.Router();

// POST /api/import { payload: "<base64 of a JS expression/object literal>" }
// A08: eval-based deserialization. Anything in `payload` runs in the server
// process. Example payload: {"payload":"eyJ4IjoxfQ=="} -> eval('({x:1})'),
// but {"payload":"ZGVidWcoMSk="} -> runs `delete require.cache` style code.
router.post('/import', (req, res) => {
  const { payload } = req.body || {};
  if (!payload) return res.status(400).json({ error: 'payload required' });
  try {
    const decoded = Buffer.from(payload, 'base64').toString('utf8');
    // INSECURE: arbitrary code execution via eval.
    const obj = eval('(' + decoded + ')');
    res.json({ imported: obj });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// POST /api/merge { source: {...} }
// A08: prototype pollution via unvalidated deep merge.
router.post('/merge', (req, res) => {
  const { source } = req.body || {};
  const target = {};
  const merge = (dst, src) => {
    for (const k in src) {
      if (typeof src[k] === 'object' && src[k] !== null) {
        dst[k] = dst[k] || {};
        merge(dst[k], src[k]);
      } else {
        dst[k] = src[k];
      }
    }
    return dst;
  };
  merge(target, source || {});
  res.json({ merged: target, polluted: String(({}).polluted) });
});

module.exports = router;
