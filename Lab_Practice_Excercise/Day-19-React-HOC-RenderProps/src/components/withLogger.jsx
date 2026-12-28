import { useEffect, useRef } from 'react';
// Higher Order Component: takes a component, returns an enhanced component.
// Adds mount/props logging plus a small banner, without changing the wrapped component.
export default function withLogger(WrappedComponent, componentName) {
  function WithLogger(props) {
    const renders = useRef(0); renders.current += 1;
    useEffect(() => { console.log(`[withLogger] ${componentName} mounted with props:`, props); }, []);
    useEffect(() => { console.log(`[withLogger] ${componentName} rendered #${renders.current}`); });
    return (<div>
      <p className="banner info">[withLogger] {componentName} - render #{renders.current}
        (details in browser console)</p>
      <WrappedComponent {...props} />
    </div>);
  }
  WithLogger.displayName = `withLogger(${componentName})`;
  return WithLogger;
}
