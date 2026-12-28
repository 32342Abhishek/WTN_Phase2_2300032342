export default function StudentTable({ students, onEdit, onDelete, deletingId }) {
  if (students.length === 0) return <p className="muted">No students to display.</p>;
  return (<table><thead><tr><th>ID</th><th>Name</th><th>Department</th><th>Email</th>
    <th>Marks</th><th>Actions</th></tr></thead>
    <tbody>{students.map((s) => <tr key={s.studentId}><td>{s.studentId}</td>
      <td>{s.studentName}</td><td>{s.department}</td><td>{s.email}</td><td>{s.marks}</td>
      <td><div className="row">
        <button className="secondary" onClick={() => onEdit(s)}>Edit</button>
        <button className="danger" disabled={deletingId === s.studentId}
          onClick={() => onDelete(s)}>{deletingId === s.studentId ? 'Deleting...' : 'Delete'}</button>
      </div></td></tr>)}</tbody></table>);
}
