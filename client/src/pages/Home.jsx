const ITEMS = [
  ['A01', 'Broken Access Control', 'Missing authz checks; any user can read others’ data or reach admin endpoints.'],
  ['A02', 'Cryptographic Failures', 'Plaintext passwords and unencrypted PII (SSN, credit cards) at rest and in API responses.'],
  ['A03', 'Injection', 'SQL injection in product search and stored XSS in the comment wall.'],
  ['A04', 'Insecure Design', 'Predictable password-reset tokens and unthrottled OTP generation.'],
  ['A05', 'Security Misconfiguration', 'Verbose stack traces, exposed secrets endpoint, permissive CORS, no security headers.'],
  ['A06', 'Vulnerable & Outdated Components', 'Pins known-vulnerable deps (jsonwebtoken, axios, lodash) reported via /api/components.'],
  ['A07', 'Identification & Auth Failures', 'Plaintext creds, no lockout, weak hardcoded JWT secret.'],
  ['A08', 'Software & Data Integrity Failures', 'eval()-based deserialization and prototype pollution via /api/merge.'],
  ['A09', 'Security Logging & Monitoring Failures', 'Login failures not logged; audit log readable without auth.'],
  ['A10', 'Server-Side Request Forgery (SSRF)', 'Server fetches arbitrary user-supplied URLs with no allowlist.'],
];

export default function Home({ go }) {
  return (
    <div>
      <div className="card">
        <h2>OWASP Top 10 (2021) Vulnerable Lab</h2>
        <p>
          This is an intentionally insecure full-stack application built as a
          test target for security scanners such as <strong>AMAAS</strong>. Every
          page below exercises a specific OWASP category. Use the sidebar to
          navigate, then run your scanner / patching tool against the running
          server (API on <code>:4000</code>, UI on <code>:5173</code>).
        </p>
        <p className="hint">
          ⚠️ For authorized testing only. Do not deploy this app to a public
          network — it contains real, exploitable vulnerabilities.
        </p>
      </div>

      <div className="grid">
        {ITEMS.map(([code, title, desc]) => (
          <div className="card" key={code}>
            <h3>
              <span className="badge">{code}</span>
              {title}
            </h3>
            <p>{desc}</p>
            <button className="secondary" onClick={() => go(code.toLowerCase())}>
              Open →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
