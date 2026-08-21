import { useState } from 'react';
import { api } from '../api.js';
import { ResponseBox } from '../ui.jsx';

export default function SecurityMisconfiguration() {
  const [res, setRes] = useState(null);
  const [resPhp, setResPhp] = useState(null);

  return (
    <div>
      <div className="card">
        <h2>
          <span className="badge">A05</span> Security Misconfiguration
        </h2>
        <p>Several misconfigurations are present:</p>
        <ul>
          <li>An unauthenticated <code>/api/debug/config</code> leaks the JWT secret and default admin creds.</li>
          <li>Verbose stack traces are returned to clients (app error handler).</li>
          <li>Permissive <code>Access-Control-Allow-Origin: *</code> CORS and no security headers (HSTS/CSP/X-Content-Type-Options).</li>
          <li>Debug mode enabled by default.</li>
        </ul>
      </div>

      <div className="card">
        <h3>Exposed secrets endpoint</h3>
        <button onClick={async () => setRes(await api.get('/debug/config'))}>
          GET /api/debug/config
        </button>
        <ResponseBox res={res} />
      </div>

      <div className="card">
        <h3>Unauthenticated debug console</h3>
        <button onClick={async () => setResPhp(await api.get('/debug/phpinfo'))}>
          GET /api/debug/phpinfo
        </button>
        <ResponseBox res={resPhp} />
      </div>
    </div>
  );
}
