import { useState } from 'react';
import { api } from '../api.js';
import { ResponseBox } from '../ui.jsx';

const NOTES = [
  ['jsonwebtoken', '8.5.1', 'CVE-2022-23529 / CVE-2022-23539 — weak key handling / algorithm confusion'],
  ['axios', '0.21.1', 'CVE-2021-3749 (ReDoS), CVE-2020-28168 (SSRF via redirects)'],
  ['lodash', '4.17.4', 'CVE-2019-10744 / CVE-2020-8203 — prototype pollution'],
];

export default function VulnerableComponents() {
  const [res, setRes] = useState(null);

  return (
    <div>
      <div className="card">
        <h2>
          <span className="badge">A06</span> Vulnerable &amp; Outdated Components
        </h2>
        <p>
          The backend’s <code>package.json</code> intentionally pins known-vulnerable
          dependency versions. The endpoint below reports the exact versions so a
          component scanner (e.g. AMAAS or <code>npm audit</code>) can map them to CVEs.
        </p>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--muted)' }}>
              <th style={{ padding: 6 }}>Package</th>
              <th style={{ padding: 6 }}>Version</th>
              <th style={{ padding: 6 }}>Known issue</th>
            </tr>
          </thead>
          <tbody>
            {NOTES.map(([p, v, c]) => (
              <tr key={p} style={{ borderTop: '1px solid var(--border)' }}>
                <td style={{ padding: 6 }}>{p}</td>
                <td style={{ padding: 6 }}>{v}</td>
                <td style={{ padding: 6, color: 'var(--warn)' }}>{c}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Reported component versions</h3>
        <button onClick={async () => setRes(await api.get('/components'))}>
          GET /api/components
        </button>
        <ResponseBox res={res} />
        <p className="hint" style={{ marginTop: 12 }}>
          From the server folder, run <code>npm audit</code> to see these flagged.
          A patching tool should bump them to fixed releases.
        </p>
      </div>
    </div>
  );
}
