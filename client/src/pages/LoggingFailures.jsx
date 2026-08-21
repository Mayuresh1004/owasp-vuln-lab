import { useState } from 'react';
import { api } from '../api.js';
import { ResponseBox } from '../ui.jsx';

export default function LoggingFailures() {
  const [event, setEvent] = useState('{"action":"login_failed","user":"bob"}');
  const [resLog, setResLog] = useState(null);
  const [resRead, setResRead] = useState(null);

  const writeLog = async () => {
    let parsed;
    try {
      parsed = JSON.parse(event);
    } catch (e) {
      setResLog({ status: 400, data: { error: 'invalid JSON' } });
      return;
    }
    setResLog(await api.post('/log', parsed));
  };
  const readLog = async () => setResRead(await api.get('/log'));

  return (
    <div>
      <div className="card">
        <h2>
          <span className="badge">A09</span> Security Logging &amp; Monitoring Failures
        </h2>
        <p>
          Two problems: (1) <strong>failed logins are not logged</strong> at all
          (see <code>auth.js</code> — the 401 branch swallows the event), so
          brute-force attacks leave no trail and trigger no alert. (2) The audit
          log endpoint below is <strong>readable without authentication</strong>,
          and events (incl. PII) are written to a plain file in cleartext.
        </p>
        <div className="hint">
          A patching tool should add structured security logging (failed auth,
          admin actions) shipped to a SIEM, plus auth on the log endpoint.
        </div>
      </div>

      <div className="card">
        <h3>Write an event (insecure, cleartext file)</h3>
        <label style={{ display: 'block', marginBottom: 10 }}>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>event (JSON)</div>
          <textarea value={event} onChange={(e) => setEvent(e.target.value)} />
        </label>
        <button onClick={writeLog}>POST /api/log</button>
        <ResponseBox res={resLog} />
      </div>

      <div className="card">
        <h3>Read the audit log (no auth required)</h3>
        <button onClick={readLog}>GET /api/log</button>
        <ResponseBox res={resRead} />
      </div>
    </div>
  );
}
