// server.js
// Vulnerable Express API for the OWASP Top 10 lab.
const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const bodyParser = require('body-parser');
const { PORT, DEBUG } = require('./config');

const app = express();

// A05: permissive CORS (any origin) and no security headers set anywhere.
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Mount category routes under /api.
app.use('/api', require('./routes/auth'));
app.use('/api', require('./routes/users'));
app.use('/api', require('./routes/comments'));
app.use('/api', require('./routes/ssrf'));
app.use('/api', require('./routes/misconfig'));
app.use('/api', require('./routes/design'));
app.use('/api', require('./routes/integrity'));
app.use('/api', require('./routes/logging'));
app.use('/api', require('./routes/components'));

app.get('/api/health', (req, res) => res.json({ ok: true }));

// Serve the React production build if present (npm run build && npm start).
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

// A05: verbose error handler leaks stack traces and internals to clients.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (DEBUG) {
    res.status(500).json({ error: err.message, stack: err.stack });
  } else {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.listen(PORT, () => {
  console.log(`[owasp-vuln-lab] API listening on http://localhost:${PORT}`);
  console.log(`[owasp-vuln-lab] DEBUG=${DEBUG} (verbose errors ON)`);
});
