// routes/components.js
// Demonstrates:
//   A06 - Vulnerable and Outdated Components
//     * Reports the exact dependency versions in use so a scanner (e.g.
//       AMAAS) can map them to known CVEs. The package.json intentionally
//       pins several outdated releases:
//         - jsonwebtoken@8.5.1  (CVE-2022-23529 / CVE-2022-23539 / ...)
//         - axios@0.21.1        (CVE-2021-3749 ReDoS, CVE-2020-28168 SSRF)
//         - lodash@4.17.4       (CVE-2019-10744 prototype pollution)
const express = require('express');

const router = express.Router();

router.get('/components', (req, res) => {
  res.json({
    runtime: process.versions,
    dependencies: {
      express: '4.21.2',
      'node:sqlite': 'built-in (Node ' + process.versions.node + ')',
      jsonwebtoken: '8.5.1',
      axios: '0.21.1',
      lodash: '4.17.4',
      cors: '2.8.5',
      'body-parser': '1.20.3',
    },
  });
});

module.exports = router;
