import { useState } from 'react';
import { api } from '../api.js';
import { Field, ResponseBox } from '../ui.jsx';

export default function InsecureDesign() {
  const [user, setUser] = useState('bob');
  const [resToken, setResToken] = useState(null);

  const [u2, setU2] = useState('bob');
  const [token, setToken] = useState(''); // predictable token from above
  const [newPass, setNewPass] = useState('newpass123');
  const [resReset, setResReset] = useState(null);

  const [otpUser, setOtpUser] = useState('bob');
  const [resOtp, setResOtp] = useState(null);

  const getToken = async () => setResToken(await api.get(`/reset-token?username=${user}`));
  const doReset = async () => setResReset(await api.post('/reset-password', { username: u2, resetToken: token, newPassword: newPass }));
  const getOtp = async () => setResOtp(await api.get(`/otp?user=${otpUser}`));

  return (
    <div>
      <div className="card">
        <h2>
          <span className="badge">A04</span> Insecure Design
        </h2>
        <p>
          The account-recovery and OTP flows are insecure by design: tokens are
          deterministic and there is no throttling, so attackers can forge
          resets and brute-force codes.
        </p>
      </div>

      <div className="card">
        <h3>Predictable password-reset token</h3>
        <div className="hint">
          The reset token is just <code>base64(username:salt:id)</code> — fully
          forgeable. Grab it, then replay it on the reset endpoint.
        </div>
        <div className="row">
          <Field label="username" value={user} onChange={(e) => setUser(e.target.value)} />
          <button onClick={getToken}>GET /api/reset-token</button>
        </div>
        <ResponseBox res={resToken} />
      </div>

      <div className="card">
        <h3>Forge a password reset</h3>
        <Field label="username" value={u2} onChange={(e) => setU2(e.target.value)} />
        <Field
          label="resetToken (paste from above)"
          value={token}
          onChange={(e) => setToken(e.target.value)}
        />
        <Field label="newPassword" value={newPass} onChange={(e) => setNewPass(e.target.value)} />
        <button onClick={doReset}>POST /api/reset-password</button>
        <ResponseBox res={resReset} />
      </div>

      <div className="card">
        <h3>Brute-forceable OTP (no rate limit)</h3>
        <div className="row">
          <Field label="user" value={otpUser} onChange={(e) => setOtpUser(e.target.value)} />
          <button onClick={getOtp}>GET /api/otp</button>
        </div>
        <ResponseBox res={resOtp} />
      </div>
    </div>
  );
}
