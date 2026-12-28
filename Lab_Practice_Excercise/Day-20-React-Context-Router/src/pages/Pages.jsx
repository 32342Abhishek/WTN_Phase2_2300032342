import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { students, courses } from '../data/students.js';
import { useAppContext } from '../context/AppContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
export function HomePage() { const { institute } = useAppContext();
  return <section className="card"><h2>Home</h2>
    <p>Welcome to the {institute} Student Portal. Use the navigation above.
    The Student Dashboard is a protected route - try opening it before logging in.</p></section>; }
export function StudentsPage() { return (<section className="card"><h2>Students</h2>
  <table><thead><tr><th>ID</th><th>Name</th><th>Department</th><th>Marks</th></tr></thead>
  <tbody>{students.map((s) => <tr key={s.studentId}><td>{s.studentId}</td><td>{s.studentName}</td>
    <td>{s.department}</td><td>{s.marks}</td></tr>)}</tbody></table></section>); }
export function CoursesPage() { return (<section className="card"><h2>Courses</h2>
  <ul>{courses.map((c) => <li key={c.courseId}>{c.courseName} ({c.credits} credits)</li>)}</ul></section>); }
export function AboutPage() { const { institute, setInstitute } = useAppContext();
  return (<section className="card"><h2>About</h2>
    <p>Institute name comes from Context API and is shared by Header, Home and this page
    without prop drilling. Current value: <strong>{institute}</strong></p>
    <label>Change institute name (updates everywhere via Context)</label>
    <input value={institute} onChange={(e) => setInstitute(e.target.value)} /></section>); }
export function LoginPage() { const { login } = useAuth(); const navigate = useNavigate();
  const location = useLocation(); const [username, setUsername] = useState('');
  const [password, setPassword] = useState(''); const [error, setError] = useState('');
  const submit = (e) => { e.preventDefault();
    if (!username.trim() || !password) { setError('Enter both username and password.'); return; }
    login(username.trim()); navigate(location.state?.from || '/dashboard', { replace: true }); };
  return (<section className="card"><h2>Login (demo)</h2>
    <p className="muted">Demo only: any username/password is accepted locally.
    Real authentication belongs on the backend.</p>
    <form onSubmit={submit}><label>Username</label>
      <input value={username} onChange={(e) => setUsername(e.target.value)} />
      <label>Password</label>
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      {error && <p className="error">{error}</p>}<button type="submit">Login</button></form></section>); }
export function DashboardPage() { const { user } = useAuth();
  const avg = (students.reduce((a, s) => a + s.marks, 0) / students.length).toFixed(1);
  return (<section className="card"><h2>Student Dashboard</h2>
    <p>Welcome, {user.username}. You can see this because you are logged in.</p>
    <p>Total students: {students.length} | Average marks: {avg} |
    Topper: {[...students].sort((a, b) => b.marks - a.marks)[0].studentName}</p></section>); }
export function NotFoundPage() { return <section className="card"><h2>404</h2><p>Page not found.</p></section>; }
