import { useState } from 'react';
import { api } from '../api.js';
import { ResponseBox } from '../ui.jsx';

export default function IntegrityFailures() {
  // Default: base64 of the string `{"x":1}` -> `eyJ4IjoxfQ==`
  const [payload, setPayload] = useState('eyJ4IjoxfQ==');
  const [resImport, setResImport] = useState(null);

  const [source, setSource] = useState('{"__proto__":{"polluted":"yes"}}');
  const [resMerge, setResMerge] = useState(null);

  const doImport = async () => setResImport(await api.post('/import', { payload }));
  const doMerge = async () => {
    let parsed;
    try {
      parsed = JSON.parse(source);
    } catch (e) {
      setResMerge({ status: 400, data: { error: 'invalid JSON: ' + e.message } });
      return;
    }
    setResMerge(await api.post('/merge', { source: parsed }));
  };

  return (
    <div>
      <div className="card">
        <h2>
          <span className="badge">A08</span> Software &amp; Data Integrity Failures
        </h2>
        <p>
          The server trusts untrusted data without integrity verification:
        </p>
        <ul>
          <li>
            <code>/api/import</code> reconstructs input with <code>eval()</code> —
            arbitrary JavaScript execution on the server.
          </li>
          <li>
            <code>/api/merge</code> deep-merges untrusted JSON, enabling{' '}
            <strong>prototype pollution</strong> via <code>__proto__</code>.
          </li>
        </ul>
      </div>

      <div className="card">
        <h3>Insecure deserialization via eval()</h3>
        <div className="hint">
          Payload is base64 of a JS expression/object literal. Try{' '}
          <code>eyJ4IjoxfQ==</code> (decodes to <code>{'{"x":1}'}</code>). A scanner
          should flag <code>eval</code> on user input as RCE.
        </div>
        <label style={{ display: 'block', marginBottom: 10 }}>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>payload (base64)</div>
          <textarea value={payload} onChange={(e) => setPayload(e.target.value)} />
        </label>
        <button onClick={doImport}>POST /api/import</button>
        <ResponseBox res={resImport} />
      </div>

      <div className="card">
        <h3>Prototype pollution via /api/merge</h3>
        <label style={{ display: 'block', marginBottom: 10 }}>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>source (JSON)</div>
          <textarea value={source} onChange={(e) => setSource(e.target.value)} />
        </label>
        <button onClick={doMerge}>POST /api/merge</button>
        <ResponseBox res={resMerge} />
      </div>
    </div>
  );
}
