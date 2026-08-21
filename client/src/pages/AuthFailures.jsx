import { useState } from 'react';
import { api } from '../api.js';
import { Field, ResponseBox } from '../ui.jsx';

export default function AuthFailures({ token, setToken }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [resLogin, setResLogin] = useState(null);

  const [rUser, setRUser] = useState('newuser');
  const [rPass, setRPass] = useState('123');
  const [resReg, setResReg] = useState(null);

  const login = async () => {
    const res = await api.post('/login', { username, password });
    setResLogin(res);
    if (res.data && res.data.token) setToken(res.data.token);
  };
  const register = async () => setResReg(await api.post('/register', { username: rUser, password: rPass }));

  return (
    <div>
      <div className="card">
        <h2>
          <span className="badge">A07</span> Identification &amp; Authentication Failures
        </h2>
        <p>
          The auth flow is weak: passwords are compared in <strong>plaintext</strong>,
          there is <strong>no lockout or rate limiting</strong>, and JWTs are signed
          with a hardcoded low-entropy secret (<code>super-secret-key</code>) — easily
          forgeable. Weak passwords (e.g. <code>123</code>) are accepted.
        </p>
        <p className="hint">
          Default accounts: <code>admin / admin123</code>, <code>bob / password</code>,
          <code> alice / secret</code>. Log in to receive a token used by other pages.
        </p>
      </div>

      <div className="card">
        <h3>Login (sets session token)</h3>
        <div className="row">
          <Field label="username" value={username} onChange={(e) => setUsername(e.target.value)} />
          <Field label="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button onClick={login}>POST /api/login</button>
        <ResponseBox res={resLogin} />
        {token && (
          <p style={{ color: 'var(--ok)', fontSize: 12, marginTop: 8 }}>
            ✓ Token stored in the top bar — try using it on A01’s admin endpoint.
          </p>
        )}
      </div>

      <div className="card">
        <h3>Register (no password policy)</h3>
        <div className="row">
          <Field label="username" value={rUser} onChange={(e) => setRUser(e.target.value)} />
          <Field label="password" value={rPass} onChange={(e) => setRPass(e.target.value)} />
        </div>
        <button onClick={register}>POST /api/register</button>
        <ResponseBox res={resReg} />
      </div>
    </div>
  );
}
