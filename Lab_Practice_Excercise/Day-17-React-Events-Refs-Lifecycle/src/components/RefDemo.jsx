import { useRef, useState } from 'react';
export default function RefDemo() {
  const inputRef = useRef(null);      // focus + read value without re-rendering
  const boxRef = useRef(null);        // direct DOM access
  const [readValue, setReadValue] = useState('');
  const [highlighted, setHighlighted] = useState(false);
  const toggleBox = () => { const el = boxRef.current; if (!el) return;
    el.style.background = highlighted ? '#fff' : '#fff3cd';
    el.style.borderColor = highlighted ? '#dbe2f0' : '#e6a817';
    setHighlighted(!highlighted); };
  return (<section className="card"><h2>useRef: focus, read value, access DOM</h2>
    <label>Uncontrolled input (value lives in the DOM, read through a ref)</label>
    <input ref={inputRef} placeholder="Type something, then read it" />
    <div className="row">
      <button onClick={() => inputRef.current?.focus()}>Focus input</button>
      <button className="secondary" onClick={() => setReadValue(inputRef.current?.value ?? '')}>Read value via ref</button>
      <button className="secondary" onClick={toggleBox}>Highlight box via ref</button>
    </div>
    {readValue !== '' && <p>Value read from DOM: <strong>{readValue}</strong></p>}
    <div ref={boxRef} className="card">This box is styled directly through a DOM ref.</div>
  </section>);
}
