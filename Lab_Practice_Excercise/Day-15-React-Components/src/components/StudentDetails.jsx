export default function StudentDetails({ student }) {
  if (!student) return <section className="card"><h2>Student details</h2>
    <p>Select a student to see full details.</p></section>;
  return (<section className="card"><h2>Student details</h2>
    <table><tbody>
      <tr><th>Student ID</th><td>{student.studentId}</td></tr>
      <tr><th>Name</th><td>{student.studentName}</td></tr>
      <tr><th>Department</th><td>{student.department}</td></tr>
      <tr><th>Email</th><td>{student.email}</td></tr>
      <tr><th>Marks</th><td>{student.marks}</td></tr>
      <tr><th>Result</th><td className={student.marks >= 40 ? 'pass' : 'fail'}>
        {student.marks >= 40 ? 'Pass' : 'Fail'}</td></tr>
    </tbody></table></section>);
}
