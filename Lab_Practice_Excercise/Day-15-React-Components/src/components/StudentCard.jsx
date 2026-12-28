export default function StudentCard({ student, onSelect, selected }) {
  return (
    <article className="card">
      <h3>{student.studentName}</h3>
      <p>ID: {student.studentId}<br />Department: {student.department}<br />Marks: {student.marks}</p>
      <button onClick={() => onSelect(student)} disabled={selected}>
        {selected ? 'Selected' : 'View details'}</button>
    </article>
  );
}
