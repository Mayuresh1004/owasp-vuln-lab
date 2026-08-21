import { useState } from 'react';
import { api } from '../api.js';
import { Field, ResponseBox } from '../ui.jsx';

export default function Injection() {
  const [q, setQ] = useState("' OR '1'='1");
  const [resSearch, setResSearch] = useState(null);

  const [author, setAuthor] = useState('tester');
  const [body, setBody] = useState('<img src=x onerror="alert(document.domain)">');
  const [comments, setComments] = useState(null);
  const [resPost, setResPost] = useState(null);

  const search = async () => {
    setResSearch(await api.get(`/products/search?q=${encodeURIComponent(q)}`));
  };
  const loadComments = async () => {
    setComments(await api.get('/comments'));
  };
  const postComment = async () => {
    setResPost(await api.post('/comments', { author, body }));
    await loadComments();
  };

  return (
    <div>
      <div className="card">
        <h2>
          <span className="badge">A03</span> Injection — SQLi &amp; Stored XSS
        </h2>
        <p>
          <strong>SQL Injection:</strong> product search concatenates input
          straight into the SQL string. <br />
          <strong>Stored XSS:</strong> comments are stored and rendered without
          sanitization (this page uses <code>dangerouslySetInnerHTML</code>).
        </p>
      </div>

      <div className="card">
        <h3>SQL Injection — product search</h3>
        <div className="hint">
          Try <code>' OR '1'='1</code> to dump every product, or{' '}
          <code>' UNION SELECT id,username,password,1 FROM users--</code> to
          leak the plaintext password table.
        </div>
        <div className="row">
          <Field label="q" value={q} onChange={(e) => setQ(e.target.value)} />
          <button onClick={search}>GET /api/products/search</button>
        </div>
        <ResponseBox res={resSearch} />
      </div>

      <div className="card">
        <h3>Stored XSS — comment wall</h3>
        <div className="hint">
          Submit <code>&lt;img src=x onerror="alert(document.domain)"&gt;</code>{' '}
          then load the wall — the script executes in the browser.
        </div>
        <Field label="author" value={author} onChange={(e) => setAuthor(e.target.value)} />
        <label style={{ display: 'block', marginBottom: 10 }}>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>body (HTML)</div>
          <textarea value={body} onChange={(e) => setBody(e.target.value)} />
        </label>
        <div className="row">
          <button onClick={postComment}>POST /api/comments</button>
          <button className="secondary" onClick={loadComments}>
            Load wall
          </button>
        </div>
        <ResponseBox res={resPost} />

        {comments && (
          <div>
            <h3 style={{ marginTop: 18 }}>Rendered wall (unsafe):</h3>
            <div className="response">
              {comments.data.map((c) => (
                <div key={c.id} style={{ marginBottom: 10 }}>
                  <strong>{c.author}</strong>{' '}
                  <span style={{ color: 'var(--muted)', fontSize: 11 }}>{c.created_at}</span>
                  <div dangerouslySetInnerHTML={{ __html: c.body }} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
