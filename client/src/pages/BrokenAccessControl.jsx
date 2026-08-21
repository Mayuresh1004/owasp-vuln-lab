import { useState } from 'react';
import { api } from '../api.js';
import { Field, ResponseBox } from '../ui.jsx';

export default function BrokenAccessControl({ token }) {
  const [id, setId] = useState('1');
  const [resUser, setResUser] = useState(null);

  const [resAdmin, setResAdmin] = useState(null);
  const [busyAdmin, setBusyAdmin] = useState(false);

  const getUser = async () => {
    setResUser(await api.get(`/users/${id}`));
  };
  const getAdmin = async () => {
    setBusyAdmin(true);
    // requireAuth only checks authentication, NOT the admin role.
    setResAdmin(await api.get('/admin/all', token));
    setBusyAdmin(false);
  };

  return (
    <div>
      <div className="card">
        <h2>
          <span className="badge">A01</span> Broken Access Control
        </h2>
        <p>
          Two flaws here: (1) <code>GET /api/users/:id</code> has{' '}
          <strong>no authorization check at all</strong> — you can read any
          user’s full record (including SSN and credit card) without logging in.
          (2) <code>GET /api/admin/all</code> only requires a valid token, not
          an <em>admin</em> role, so a normal user can enumerate everyone.
        </p>
        <div className="hint">
          Try user id <code>1</code> (admin) then <code>2</code> (bob) — both
          return without any token. Then log in as bob (A07) and call the admin
          endpoint.
        </div>
      </div>

      <div className="card">
        <h3>1. Unauthenticated user lookup (A01 + A02)</h3>
        <div className="row">
          <Field label="User ID" value={id} onChange={(e) => setId(e.target.value)} />
          <button onClick={getUser}>GET /api/users/:id</button>
        </div>
        <ResponseBox res={resUser} />
      </div>

      <div className="card">
        <h3>2. Admin-only endpoint reachable by any user (A01)</h3>
        <p style={{ fontSize: 12 }}>
          Token status: {token ? 'present (non-admin is enough)' : 'missing — still works if you skip auth, but try with bob’s token'}
        </p>
        <button disabled={busyAdmin} onClick={getAdmin}>
          GET /api/admin/all {token ? '(with your token)' : ''}
        </button>
        <ResponseBox res={resAdmin} />
      </div>
    </div>
  );
}
