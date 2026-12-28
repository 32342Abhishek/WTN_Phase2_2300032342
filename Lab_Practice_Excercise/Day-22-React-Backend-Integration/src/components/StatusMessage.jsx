export function Loading({ message = 'Loading students from backend...' }) {
  return <p className="banner info">{message}</p>;
}
export function ErrorBanner({ message, onRetry }) {
  return (<div className="banner error-banner"><strong>Error:</strong> {message}
    {onRetry && <div style={{ marginTop: 8 }}><button onClick={onRetry}>Retry</button></div>}</div>);
}
export function SuccessBanner({ message }) {
  return message ? <p className="banner success">{message}</p> : null;
}
