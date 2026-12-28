import { useState } from 'react';
export default function EventDemo() {
  const [name, setName] = useState('');
  const [clicks, setClicks] = useState(0);
  const [submitted, setSubmitted] = useState('');
  const handleSubmit = (e) => { e.preventDefault();
    setSubmitted(name ? `Hello, ${name}! Form submitted.` : 'Please enter a name first.'); };
  return (<section className="card"><h2>Events: onClick, onChange, onSubmit</h2>
    <button onClick={() => setClicks(clicks + 1)}>Clicked {clicks} time(s)</button>
    <form onSubmit={handleSubmit} style={{ marginTop: 16 }}>
      <label>Your name (onChange updates state as you type)</label>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Type your name" />
      <p className="muted">Live value from state: {name || '(empty)'}</p>
      <button type="submit">Submit (onSubmit)</button>
    </form>
    {submitted && <p className="banner info">{submitted}</p>}
  </section>);
}
