import { useState } from 'react';
import { api } from '../api.js';
import { Field, ResponseBox } from '../ui.jsx';

export default function SSRF() {
  // Default points the server at its own internal debug endpoint to prove
  // it will fetch arbitrary internal URLs on the user's behalf.
  const [url, setUrl] = useState('http://localhost:4000/api/debug/config');
  const [res, setRes] = useState(null);

  const fetchUrl = async () => setRes(await api.get(`/fetch?url=${encodeURIComponent(url)}`));

  return (
    <div>
      <div className="card">
        <h2>
          <span className="badge">A10</span> Server-Side Request Forgery (SSRF)
        </h2>
        <p>
          <code>/api/fetch?url=</code> makes the server retrieve and return an
          arbitrary URL. There is <strong>no scheme/host allowlist</strong> and
          redirects are followed, so an attacker can reach internal services —
          e.g. cloud metadata (<code>http://169.254.169.254/</code>) or local
          admin endpoints. The call uses an outdated <code>axios@0.21.1</code>.
        </p>
        <div className="hint">
          Try the default (server fetches its own secret config), or{' '}
          <code>http://169.254.169.254/latest/meta-data/</code> on a cloud host.
        </div>
      </div>

      <div className="card">
        <h3>Server fetches a URL for you</h3>
        <div className="row">
          <Field label="url" value={url} onChange={(e) => setUrl(e.target.value)} />
          <button onClick={fetchUrl}>GET /api/fetch</button>
        </div>
        <ResponseBox res={res} />
      </div>
    </div>
  );
}
