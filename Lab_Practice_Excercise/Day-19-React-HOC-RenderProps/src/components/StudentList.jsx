export default function StudentList({ students }) {
  return (<section className="card"><h2>Student List</h2>
    <table><thead><tr><th>ID</th><th>Name</th><th>Department</th><th>Marks</th></tr></thead>
    <tbody>{students.map((s) => <tr key={s.studentId}><td>{s.studentId}</td>
      <td>{s.studentName}</td><td>{s.department}</td><td>{s.marks}</td></tr>)}</tbody></table></section>);
}
