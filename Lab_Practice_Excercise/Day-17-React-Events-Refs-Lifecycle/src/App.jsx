import { useState } from 'react';
import EventDemo from './components/EventDemo.jsx';
import RefDemo from './components/RefDemo.jsx';
import ClassLifecycle from './components/ClassLifecycle.jsx';
import HooksLifecycle from './components/HooksLifecycle.jsx';
export default function App() {
  const [showClass, setShowClass] = useState(true);
  const [showHooks, setShowHooks] = useState(true);
  return (<main className="container"><h1>Day 17 - Events, Refs and Lifecycle</h1>
    <EventDemo /><RefDemo />
    <div className="row">
      <button className="secondary" onClick={() => setShowClass(!showClass)}>
        {showClass ? 'Unmount' : 'Mount'} class component</button>
      <button className="secondary" onClick={() => setShowHooks(!showHooks)}>
        {showHooks ? 'Unmount' : 'Mount'} hooks component</button>
    </div>
    {showClass && <ClassLifecycle />}
    {showHooks && <HooksLifecycle />}
  </main>);
}
