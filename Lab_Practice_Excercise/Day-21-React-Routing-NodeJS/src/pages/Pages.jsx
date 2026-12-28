import { Link, NavLink, Outlet, useNavigate, useParams } from 'react-router-dom';
import { students } from '../data/students.js';
export function HomePage() { const navigate = useNavigate();
  return (<section className="card"><h2>Home</h2>
    <p>Programmatic navigation example:</p>
    <button onClick={() => navigate('/students')}>Go to Students (useNavigate)</button></section>); }
export function StudentsLayout() { return (<>
  <section className="card"><h2>Students (nested route parent)</h2>
    <nav className="row">{students.map((s) => (
      <NavLink key={s.studentId} to={`/students/${s.studentId}`}>{s.studentName}</NavLink>))}</nav>
    <p className="muted">Child route renders below via &lt;Outlet /&gt;.</p></section>
  <Outlet /></>); }
export function StudentIndexPage() { return <section className="card">
  <p>Select a student above to open the dynamic route <code>/students/:id</code>.</p></section>; }
export function StudentDetailPage() { const { id } = useParams();
  const student = students.find((s) => s.studentId === Number(id));
  if (!student) return <section className="card"><h2>Student not found</h2>
    <p>No student with ID {id}. <Link to="/students">Back to students</Link></p></section>;
  return (<section className="card"><h2>{student.studentName}</h2>
    <p>Dynamic route parameter id = {id}</p>
    <table><tbody><tr><th>Department</th><td>{student.department}</td></tr>
    <tr><th>Email</th><td>{student.email}</td></tr>
    <tr><th>Marks</th><td>{student.marks}</td></tr></tbody></table>
    <p><Link to="/students">Back to students</Link></p></section>); }
export function AboutPage() { return <section className="card"><h2>About</h2>
  <p>See the node-server folder for the plain Node.js http server and core-module examples.</p></section>; }
export function NotFoundPage() { return <section className="card"><h2>404</h2><p>Page not found.</p></section>; }
