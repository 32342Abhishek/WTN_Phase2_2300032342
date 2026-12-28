import { useState } from 'react';
import StudentCard from './StudentCard.jsx';
export default function StudentSearch({ students }) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const results = students.filter((s) => !q ||
    s.studentName.toLowerCase().includes(q) || s.department.toLowerCase().includes(q));
  return (<section className="card"><h2>Student search (state)</h2>
    <label>Search by name or department</label>
    <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. CSE or Priya" />
    <p className="muted">{results.length} student(s) found</p>
    <div className="grid">{results.map((s) => <StudentCard key={s.studentId} {...s} />)}</div>
    {results.length === 0 && <p>No students match "{query}".</p>}
  </section>);
}
