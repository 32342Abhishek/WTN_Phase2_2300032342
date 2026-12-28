export default function SubmittedStudents({ students }) {
  return (<section className="card"><h2>Submitted student details</h2>
    {students.length === 0 ? <p className="muted">No submissions yet. Submit either form above.</p> : (
    <table><thead><tr><th>Name</th><th>Roll</th><th>Email</th><th>Dept</th><th>Gender</th><th>Via</th></tr></thead>
      <tbody>{students.map((s, i) => <tr key={i}><td>{s.studentName}</td><td>{s.rollNumber}</td>
        <td>{s.email}</td><td>{s.department}</td><td>{s.gender}</td><td>{s.source}</td></tr>)}</tbody></table>)}
  </section>);
}
