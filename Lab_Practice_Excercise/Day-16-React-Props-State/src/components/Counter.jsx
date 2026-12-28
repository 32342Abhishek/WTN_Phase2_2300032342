import { useState } from 'react';
export default function Counter() {
  const [count, setCount] = useState(0);
  return (<section className="card"><h2>Counter (useState)</h2>
    <p style={{ fontSize: 28 }}>Count: {count}</p>
    <div className="row">
      <button onClick={() => setCount(count + 1)}>Increment</button>
      <button className="secondary" onClick={() => setCount(count - 1)}>Decrement</button>
      <button className="secondary" onClick={() => setCount(0)}>Reset</button>
    </div></section>);
}
