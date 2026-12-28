import { useState } from 'react';
const SUBJECTS = ['Java', 'Spring Boot', 'React', 'MySQL', 'Aptitude'];
export default function MarksCalculator() {
  const [marks, setMarks] = useState({ Java: '', 'Spring Boot': '', React: '', MySQL: '', Aptitude: '' });
  const values = SUBJECTS.map((s) => Number(marks[s]) || 0);
  const entered = SUBJECTS.every((s) => marks[s] !== '');
  const total = values.reduce((a, b) => a + b, 0);
  const average = total / SUBJECTS.length;
  const passed = entered && values.every((v) => v >= 40);
  const update = (subject, value) => {
    if (value === '' || (/^\d{1,3}$/.test(value) && Number(value) <= 100))
      setMarks({ ...marks, [subject]: value });
  };
  return (<section className="card"><h2>Marks calculator</h2>
    {SUBJECTS.map((s) => (<div key={s}><label>{s} marks (0-100)</label>
      <input type="number" min="0" max="100" value={marks[s]}
        onChange={(e) => update(s, e.target.value)} placeholder="Enter marks" /></div>))}
    {entered ? (<div><p>Total: <strong>{total}</strong> / {SUBJECTS.length * 100}</p>
      <p>Average: <strong>{average.toFixed(2)}</strong></p>
      <p className={passed ? 'pass' : 'fail'}>{passed ? 'Pass' : 'Fail'} (minimum 40 in every subject)</p></div>)
      : <p className="muted">Enter marks for all subjects to see total, average and result.</p>}
  </section>);
}
