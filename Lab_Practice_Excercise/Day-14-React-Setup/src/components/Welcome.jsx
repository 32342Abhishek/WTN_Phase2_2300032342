export default function Welcome({ student }) {
  return (
    <section className="card">
      <h2>Welcome, {student.name}!</h2>
      <p>This is your first React application, created with Vite.</p>
      <table><tbody>
        <tr><th>Student ID</th><td>{student.studentId}</td></tr>
        <tr><th>Name</th><td>{student.name}</td></tr>
        <tr><th>Department</th><td>{student.department}</td></tr>
        <tr><th>Email</th><td>{student.email}</td></tr>
        <tr><th>Course</th><td>{student.course}</td></tr>
      </tbody></table>
    </section>
  );
}
