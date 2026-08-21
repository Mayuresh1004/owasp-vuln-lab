import { useState } from 'react';
import Home from './pages/Home.jsx';
import BrokenAccessControl from './pages/BrokenAccessControl.jsx';
import CryptographicFailures from './pages/CryptographicFailures.jsx';
import Injection from './pages/Injection.jsx';
import InsecureDesign from './pages/InsecureDesign.jsx';
import SecurityMisconfiguration from './pages/SecurityMisconfiguration.jsx';
import VulnerableComponents from './pages/VulnerableComponents.jsx';
import AuthFailures from './pages/AuthFailures.jsx';
import IntegrityFailures from './pages/IntegrityFailures.jsx';
import LoggingFailures from './pages/LoggingFailures.jsx';
import SSRF from './pages/SSRF.jsx';

const NAV = [
  { key: 'home', code: 'HOME', label: 'Dashboard' },
  { key: 'a01', code: 'A01', label: 'Broken Access Control' },
  { key: 'a02', code: 'A02', label: 'Cryptographic Failures' },
  { key: 'a03', code: 'A03', label: 'Injection (SQLi / XSS)' },
  { key: 'a04', code: 'A04', label: 'Insecure Design' },
  { key: 'a05', code: 'A05', label: 'Security Misconfiguration' },
  { key: 'a06', code: 'A06', label: 'Vulnerable Components' },
  { key: 'a07', code: 'A07', label: 'Auth Failures' },
  { key: 'a08', code: 'A08', label: 'Integrity Failures' },
  { key: 'a09', code: 'A09', label: 'Logging Failures' },
  { key: 'a10', code: 'A10', label: 'SSRF' },
];

const PAGES = {
  home: Home,
  a01: BrokenAccessControl,
  a02: CryptographicFailures,
  a03: Injection,
  a04: InsecureDesign,
  a05: SecurityMisconfiguration,
  a06: VulnerableComponents,
  a07: AuthFailures,
  a08: IntegrityFailures,
  a09: LoggingFailures,
  a10: SSRF,
};

export default function App() {
  const [view, setView] = useState('home');
  const [token, setToken] = useState('');

  const Page = PAGES[view];

  return (
    <div className="app">
      <aside className="sidebar">
        <h1>OWASP Top 10 Lab</h1>
        <p className="sub">Deliberately vulnerable test target</p>
        {NAV.map((n) => (
          <button
            key={n.key}
            className={'nav-item' + (view === n.key ? ' active' : '')}
            onClick={() => setView(n.key)}
          >
            <span className="code">{n.code}</span>
            {n.label}
          </button>
        ))}
      </aside>

      <main className="content">
        <div className="token-bar">
          <strong style={{ fontSize: 12 }}>Session token:</strong>
          {token ? (
            <span className="t">{token}</span>
          ) : (
            <span style={{ color: 'var(--muted)', fontSize: 12 }}>
              none — log in via A07 to get one
            </span>
          )}
          {token && (
            <button className="secondary" onClick={() => setToken('')}>
              Clear
            </button>
          )}
        </div>
        <Page token={token} setToken={setToken} go={setView} />
      </main>
    </div>
  );
}
