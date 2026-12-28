import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { studentApi, describeError } from '../services/studentApi.js';
import useStudents from '../hooks/useStudents.js';
import StudentForm from '../components/StudentForm.jsx';
import StudentTable from '../components/StudentTable.jsx';
import { ErrorBanner, Loading, SuccessBanner } from '../components/StatusMessage.jsx';
export function DashboardPage() {
  const { students, loading, error, reload } = useStudents();
  if (loading) return <Loading />;
  if (error) return <ErrorBanner message={error} onRetry={reload} />;
  const avg = students.length
    ? (students.reduce((a, s) => a + (Number(s.marks) || 0), 0) / students.length).toFixed(1) : '0';
  const departments = [...new Set(students.map((s) => s.department))];
  const topper = [...students].sort((a, b) => b.marks - a.marks)[0];
  return (<><section className="card"><h2>Dashboard</h2>
    <div className="grid">
      <div className="card"><h3>{students.length}</h3><p>Total students</p></div>
      <div className="card"><h3>{departments.length}</h3><p>Departments</p></div>
      <div className="card"><h3>{avg}</h3><p>Average marks</p></div>
      <div className="card"><h3>{topper ? topper.studentName : '-'}</h3>
        <p>Topper{topper ? ` (${topper.marks})` : ''}</p></div>
    </div></section>
    <section className="card"><h2>Recent students</h2>
      <StudentTable students={students.slice(-5).reverse()}
        onEdit={() => {}} onDelete={() => {}} deletingId={null} />
      <p><Link to="/students">Manage all students</Link></p></section></>);
}
export function StudentsPage() {
  const { students, loading, error, reload } = useStudents();
  const [query, setQuery] = useState('');
  const [success, setSuccess] = useState('');
  const [actionError, setActionError] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const navigate = useNavigate();
  const handleDelete = async (student) => {
    if (!window.confirm(`Delete ${student.studentName} (ID ${student.studentId})?`)) return;
    setDeletingId(student.studentId); setSuccess(''); setActionError('');
    try { await studentApi.remove(student.studentId);
      setSuccess(`Student ${student.studentId} deleted.`); await reload(); }
    catch (e) { setActionError(describeError(e)); }
    finally { setDeletingId(null); }
  };
  const q = query.trim().toLowerCase();
  const visible = students.filter((s) => !q || s.studentName?.toLowerCase().includes(q)
    || s.department?.toLowerCase().includes(q) || s.email?.toLowerCase().includes(q));
  return (<section className="card"><h2>Students</h2>
    <SuccessBanner message={success} />
    {actionError && <ErrorBanner message={actionError} />}
    <div className="row"><Link to="/students/new"><button>Add Student</button></Link>
      <button className="secondary" onClick={reload}>Refresh</button></div>
    <label style={{ display: 'block', marginTop: 14 }}>Search students</label>
    <input value={query} onChange={(e) => setQuery(e.target.value)}
      placeholder="Search by name, department or email" />
    {loading ? <Loading /> : error ? <ErrorBanner message={error} onRetry={reload} />
      : <><StudentTable students={visible} deletingId={deletingId}
          onEdit={(s) => navigate(`/students/${s.studentId}/edit`)} onDelete={handleDelete} />
        <p className="muted">Showing {visible.length} of {students.length} student(s).
          Click a name in the URL bar pattern /students/ID to view details.</p>
        <p>{visible.map((s) => <span key={s.studentId}>
          <Link to={`/students/${s.studentId}`}>#{s.studentId}</Link>{' '}</span>)}</p></>}
  </section>);
}
export function StudentFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [initial, setInitial] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (!id) return;
    studentApi.getById(id).then(setInitial)
      .catch((e) => setError(describeError(e))).finally(() => setLoading(false));
  }, [id]);
  const handleSubmit = async (values) => {
    setSaving(true); setError('');
    try { if (id) await studentApi.update(id, values); else await studentApi.create(values);
      navigate('/students'); }
    catch (e) { setError(describeError(e)); }
    finally { setSaving(false); }
  };
  if (loading) return <Loading message="Loading student..." />;
  return (<section className="card"><h2>{id ? `Edit student ${id}` : 'Add Student'}</h2>
    {error && <ErrorBanner message={error} />}
    {(!id || initial) && <StudentForm initial={initial} saving={saving}
      submitLabel={id ? 'Update student' : 'Register student'}
      onSubmit={handleSubmit} onCancel={() => navigate('/students')} />}
  </section>);
}
export function StudentDetailPage() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => { studentApi.getById(id).then(setStudent)
    .catch((e) => setError(describeError(e))).finally(() => setLoading(false)); }, [id]);
  if (loading) return <Loading message="Loading student..." />;
  if (error) return <ErrorBanner message={error} />;
  return (<section className="card"><h2>{student.studentName}</h2>
    <table><tbody>
      <tr><th>Student ID</th><td>{student.studentId}</td></tr>
      <tr><th>Department</th><td>{student.department}</td></tr>
      <tr><th>Email</th><td>{student.email}</td></tr>
      <tr><th>Marks</th><td>{student.marks}</td></tr>
      <tr><th>Result</th><td className={student.marks >= 40 ? 'pass' : 'fail'}>
        {student.marks >= 40 ? 'Pass' : 'Fail'}</td></tr>
    </tbody></table>
    <p className="row"><Link to={`/students/${student.studentId}/edit`}>Edit</Link>
      <Link to="/students">Back to students</Link></p></section>);
}
export function AboutPage() {
  return (<section className="card"><h2>About this mini-project</h2>
    <p>React (Vite) frontend for the Student Management System, combining components,
    props/state, forms with validation, React Router (dashboard, list, add, edit, details)
    and Axios CRUD calls to the Spring Boot REST API at <code>{studentApi.baseURL}</code>.</p>
    <p>Routes: <code>/</code>, <code>/students</code>, <code>/students/new</code>,
    <code>/students/:id</code>, <code>/students/:id/edit</code>, <code>/about</code>.</p></section>);
}
export function NotFoundPage() {
  return <section className="card"><h2>404</h2><p>Page not found. <Link to="/">Go to dashboard</Link></p></section>;
}
