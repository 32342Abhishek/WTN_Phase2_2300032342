import { useEffect, useState } from 'react';
// Render props: this component owns the "loading data" logic and lets the
// caller decide how to render it by passing a function as children.
// Data here is local sample data with a simulated delay - no network call is made.
export default function DataProvider({ data, children }) {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  useEffect(() => { const t = setTimeout(() => { setItems(data); setLoading(false); }, 800);
    return () => clearTimeout(t); }, [data]);
  return children({ loading, items });
}
