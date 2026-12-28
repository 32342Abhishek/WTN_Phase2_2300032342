export default function StatusMessage({ loading, error, success }) {
  return (
    <>
      {loading && <p className="muted">Loading...</p>}
      {error && <div className="error" role="alert">{error}</div>}
      {success && <div className="success" role="status">{success}</div>}
    </>
  );
}
