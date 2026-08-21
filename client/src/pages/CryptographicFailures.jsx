import { useState } from 'react';
import { api } from '../api.js';
import { Field, ResponseBox } from '../ui.jsx';

export default function CryptographicFailures() {
  const [id, setId] = useState('1');
  const [res, setRes] = useState(null);

  const getProfile = async () => {
    setRes(await api.get(`/profile/${id}`));
  };

  return (
    <div>
      <div className="card">
        <h2>
          <span className="badge">A02</span> Cryptographic Failures
        </h2>
        <p>
          Sensitive data is stored and transmitted without protection:
        </p>
        <ul>
          <li>Passwords are saved in <strong>plaintext</strong> (see <code>db.js</code> seed).</li>
          <li>
            <code>GET /api/profile/:id</code> returns <strong>SSN and credit
            card numbers in cleartext</strong> — no encryption, no tokenization,
            no masking.
          </li>
          <li>No TLS is enforced and responses lack sensitive-header protection.</li>
        </ul>
      </div>

      <div className="card">
        <h3>Fetch a raw PII profile (A02)</h3>
        <div className="row">
          <Field label="User ID" value={id} onChange={(e) => setId(e.target.value)} />
          <button onClick={getProfile}>GET /api/profile/:id</button>
        </div>
        <ResponseBox res={res} />
      </div>
    </div>
  );
}
