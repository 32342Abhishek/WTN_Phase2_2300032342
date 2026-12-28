import { useEffect, useRef, useState } from 'react';
export default function HooksLifecycle() {
  const [count, setCount] = useState(0);
  const [log, setLog] = useState([]);
  const firstRender = useRef(true);
  const addLog = (msg) => setLog((l) => [...l, msg]);
  useEffect(() => {                       // componentDidMount equivalent
    addLog('useEffect(..., []) - mounted (like componentDidMount)');
    return () => console.log('HooksLifecycle: cleanup - unmounted (like componentWillUnmount)');
  }, []);
  useEffect(() => {                       // componentDidUpdate equivalent
    if (firstRender.current) { firstRender.current = false; return; }
    addLog(`useEffect(..., [count]) - count is now ${count} (like componentDidUpdate)`);
  }, [count]);
  return (<section className="card"><h2>Hooks lifecycle with useEffect</h2>
    <p>Count: {count}</p>
    <button onClick={() => setCount(count + 1)}>Update count</button>
    <ul className="log">{log.map((l, i) => <li key={i}>{l}</li>)}</ul>
    <p className="muted">Note: React StrictMode double-invokes effects in development,
      so the mount message may appear twice. Unmount and check the console for the cleanup message.</p>
  </section>);
}
