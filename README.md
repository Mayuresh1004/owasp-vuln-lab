# OWASP Top 10 Vulnerable Lab

A deliberately insecure full-stack web application built as a **test target** for
security scanners / auto-patching tools such as **AMAAS**. It demonstrates every
category of the [OWASP Top 10 (2021)](https://owasp.org/Top10/) with realistic,
exploitable flaws and a matching UI to exercise each one.

> ⚠️ **For authorized security testing only.** This app contains real
> vulnerabilities (including server-side RCE and SSRF). Run it only on an
> isolated, non-public host (e.g. `127.0.0.1` / a lab VM). Never expose it to
> the internet.

## Stack

- **Backend:** Node.js + Express, SQLite (Node's built-in `node:sqlite`).
- **Frontend:** React 18 + Vite (proxies `/api` → `:4000` in dev).
- **Monorepo:** npm workspaces (`server/`, `client/`).

## Quick start

```bash
npm install          # installs root + server + client workspaces
npm run seed         # (optional) create a fresh database with sample data
npm run dev          # starts API on :4000 and UI on :5173 (concurrently)
```

Open http://localhost:5173 and use the sidebar to walk each category.

### Production / single-process mode

```bash
npm install
npm run build        # builds the React app into client/dist
npm start            # Express serves the API *and* the built UI on :4000
```

## Default accounts (seeded)

| username | password | role  |
|----------|----------|-------|
| admin    | admin123 | admin |
| bob      | password | user  |
| alice    | secret   | user  |

## Architecture

```
owasp-vuln-lab/
├── package.json            # workspaces + dev/build/start scripts
├── server/
│   ├── server.js           # Express app, CORS, verbose error handler
│   ├── config.js           # hardcoded weak JWT secret (A02/A07)
│   ├── db.js               # SQLite schema + seed (plaintext passwords!)
│   ├── middleware.js       # requireAuth (A01: no role check)
│   ├── seed.js             # force-reseed helper
│   └── routes/
│       ├── auth.js         # A07 login/register, A01 /me
│       ├── users.js        # A01, A02, A03 (SQLi search)
│       ├── comments.js     # A03 stored XSS
│       ├── ssrf.js         # A10
│       ├── misconfig.js    # A05
│       ├── design.js       # A04
│       ├── integrity.js    # A08
│       ├── logging.js      # A09
│       └── components.js   # A06 version report
└── client/
    ├── src/App.jsx         # sidebar shell + shared token
    ├── src/api.js          # fetch wrapper
    └── src/pages/*.jsx     # one page per OWASP category
```

## Vulnerability map (for scanner validation)

| ID | Category | Vulnerable endpoint(s) | What a scanner should flag |
|----|----------|------------------------|----------------------------|
| **A01** | Broken Access Control | `GET /api/users/:id` (no authz), `GET /api/admin/all` (role not enforced) | Missing authorization checks; IDOR; privilege escalation |
| **A02** | Cryptographic Failures | `db.js` (plaintext passwords), `GET /api/profile/:id` (raw SSN/CC) | Plaintext password storage; sensitive data in transit/at rest unencrypted |
| **A03** | Injection | `GET /api/products/search?q=` (SQLi), `POST /api/comments` (stored XSS) | SQL injection (string-concatenated query); reflected/stored XSS |
| **A04** | Insecure Design | `GET /api/reset-token`, `POST /api/reset-password`, `GET /api/otp` | Predictable/predictable reset tokens; missing rate limiting / anti-automation |
| **A05** | Security Misconfiguration | `GET /api/debug/config`, `GET /api/debug/phpinfo`, error handler (stack traces), CORS `*` | Information disclosure; verbose errors; missing security headers (HSTS/CSP); debug endpoints exposed |
| **A06** | Vulnerable & Outdated Components | `package.json`, `GET /api/components` | Outdated deps: `jsonwebtoken@8.5.1`, `axios@0.21.1`, `lodash@4.17.4` (known CVEs) |
| **A07** | Identification & Auth Failures | `POST /api/login`, `POST /api/register` | Plaintext credential comparison; no lockout/rate limiting; weak hardcoded JWT secret; no password policy |
| **A08** | Software & Data Integrity Failures | `POST /api/import` (`eval`), `POST /api/merge` (prototype pollution) | Insecure deserialization / `eval` on input; prototype pollution |
| **A09** | Security Logging & Monitoring Failures | `POST /api/login` (failures unlogged), `GET /api/log` (no auth) | Missing audit logging of auth failures; unauthenticated log access |
| **A10** | Server-Side Request Forgery | `GET /api/fetch?url=` | Unvalidated server-side URL fetch; no allowlist; follows redirects |

## Suggested AMAAS validation flow

1. **Point AMAAS at** `http://localhost:4000` (API) and/or `http://localhost:5173` (UI).
2. **Detect** each of the 10 categories above (the map gives exact endpoints + CVEs).
3. **Patch**, then re-run to confirm:
   - A01: add role checks / object ownership; enforce admin middleware.
   - A02: hash passwords (bcrypt/argon2); encrypt or tokenize PII; mask in responses.
   - A03: parameterized queries; sanitize/encode output (DOMPurify + CSP).
   - A04: cryptographically random, short-lived tokens; rate limiting.
   - A05: disable debug endpoints; generic errors; add security headers; tighten CORS.
   - A06: `npm audit fix` / bump to patched dependency versions.
   - A07: strong hashing; lockout + rate limiting; high-entropy secret from env/secret manager.
   - A08: safe JSON parse; avoid `eval`; freeze prototypes / sanitize merge keys.
   - A09: structured logging of security events to a SIEM; auth on log access.
   - A10: allowlist schemes/hosts; block private/link-local ranges; disable redirects.

## Resetting state

```bash
npm run seed         # wipes lab.db and reseeds sample users/products/comments
```
