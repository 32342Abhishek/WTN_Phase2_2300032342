// Small composable wrapper: label + control + error message.
export default function FormField({ label, error, children }) {
  return (<div><label>{label}</label>{children}
    {error && <p className="error">{error}</p>}</div>);
}
