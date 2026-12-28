import StudentCard from './StudentCard.jsx';
export default function StudentList({ students, onSelect, selectedId }) {
  return (<section><h2>Students ({students.length})</h2>
    <div className="grid">{students.map((s) => (
      <StudentCard key={s.studentId} student={s} onSelect={onSelect}
        selected={s.studentId === selectedId} />))}
    </div></section>);
}
