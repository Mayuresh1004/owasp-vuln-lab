// Shared small UI helpers used by the category pages.
export function Field({ label, ...props }) {
  return (
    <label style={{ display: 'block', marginBottom: 10 }}>
      <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>{label}</div>
      <input {...props} />
    </label>
  );
}

export function ResponseBox({ res }) {
  if (!res) return null;
  return (
    <div className="response">
      <div className={'status' + (res.status >= 400 ? ' err' : '')}>HTTP {res.status}</div>
      <div>
        {typeof res.data === 'string' ? res.data : JSON.stringify(res.data, null, 2)}
      </div>
    </div>
  );
}
