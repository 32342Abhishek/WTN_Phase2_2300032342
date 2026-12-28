// Receives data through props: studentId, studentName, department, marks.
export default function StudentCard({ studentId, studentName, department, marks }) {
  return (<article className="card"><h3>{studentName}</h3>
    <p>Student ID: {studentId}<br />Department: {department}<br />Marks: {marks}</p>
    <p className={marks >= 40 ? 'pass' : 'fail'}>{marks >= 40 ? 'Pass' : 'Fail'}</p></article>);
}
