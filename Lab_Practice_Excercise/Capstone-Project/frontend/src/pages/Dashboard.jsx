import { useEffect, useMemo, useState } from 'react';
import api, { errorMessage } from '../api/axiosClient.js';
import { useAuth } from '../context/AuthContext.jsx';
import StatusMessage from '../components/StatusMessage.jsx';

const SERVICE_LABELS = [
  ['students', 'Student service'],
  ['courses', 'Course service'],
  ['marks', 'Marks service'],
  ['notifications', 'Kafka notifications'],
];

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const [students, setStudents] = useState([]);
  const [courseCount, setCourseCount] = useState(0);
  const [marksCount, setMarksCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [services, setServices] = useState({});
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Load each service independently: if course/marks are still starting,
  // the rest of the dashboard stays usable and the pills below show what is down.
  const load = async () => {
    setLoading(true); setError('');
    const [s, c, m, n] = await Promise.allSettled([
      api.get('/api/students'), api.get('/api/courses'),
      api.get('/api/marks'), api.get('/api/marks/notifications'),
    ]);
    const results = { students: s, courses: c, marks: m, notifications: n };
    setServices(Object.fromEntries(
      Object.entries(results).map(([k, r]) => [k, r.status === 'fulfilled'])));
    if (s.status === 'fulfilled') setStudents(s.value.data);
    if (c.status === 'fulfilled') setCourseCount(c.value.data.length);
    if (m.status === 'fulfilled') setMarksCount(m.value.data.length);
    if (n.status === 'fulfilled') setNotifications(n.value.data.slice(0, 5));
    const down = SERVICE_LABELS.filter(([k]) => results[k].status === 'rejected')
      .map(([, label]) => label);
    if (down.length === SERVICE_LABELS.length) {
      setError(errorMessage(s.reason, 'Backend services are not reachable yet.'));
    } else if (down.length) {
      setError(`Still starting or unavailable: ${down.join(', ')}. Everything else below is live — hit Refresh once they are up.`);
    }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const stats = useMemo(() => {
    const marks = students.map((s) => Number(s.marks)).filter(Number.isFinite);
    const average = marks.length
      ? Math.round((marks.reduce((a, b) => a + b, 0) / marks.length) * 10) / 10 : 0;
    const top = students.length
      ? [...students].sort((a, b) => Number(b.marks) - Number(a.marks))[0] : null;
    const departments = new Set(students.map((s) => s.department).filter(Boolean)).size;
    return { average, top, departments };
  }, [students]);

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const url = search.trim()
        ? `/api/students/search?name=${encodeURIComponent(search.trim())}`
        : '/api/students';
      const { data } = await api.get(url);
      setStudents(data);
    } catch (err) { setError(errorMessage(err)); }
  };
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this student?')) return;
    try {
      await api.delete(`/api/students/${id}`);
      setSuccess('Student deleted.');
      await load();
    } catch (err) { setError(errorMessage(err, 'Delete failed (ADMIN role required).')); }
  };
  const showCourse = async (id) => {
    try {
      const { data } = await api.get(`/api/students/${id}/course`);
      window.alert(`Course: ${data.courseName} (${data.courseCode}) - source: ${data.source}`);
    } catch (err) { setError(errorMessage(err, 'Could not load course for this student.')); }
  };

  return (
    <>
      <div className="hero">
        <div>
          <h1>Student Dashboard</h1>
          <p className="muted">Welcome back, {user.username} ({user.role}) — here is your institute at a glance.</p>
        </div>
        <button type="button" className="secondary" onClick={load} disabled={loading}>
          {loading ? 'Refreshing…' : '↻ Refresh'}
        </button>
      </div>

      <div className="service-row" aria-label="Service status">
        {SERVICE_LABELS.map(([key, label]) => (
          <span key={key} className={`pill ${services[key] ? 'up' : 'down'}`}>
            {label}{services[key] ? '' : ' · down'}
          </span>
        ))}
      </div>

      <StatusMessage loading={loading} error={error} success={success} />
      <div className="grid">
        <div className="card"><div className="stat-icon">👩‍🎓</div>
          <div className="stat">{students.length}</div><div className="stat-label">Students shown</div></div>
        <div className="card"><div className="stat-icon">📚</div>
          <div className="stat">{courseCount}</div><div className="stat-label">Courses</div></div>
        <div className="card"><div className="stat-icon">📝</div>
          <div className="stat">{marksCount}</div><div className="stat-label">Marks records</div></div>
        <div className="card"><div className="stat-icon">📊</div>
          <div className="stat">{stats.average || '—'}</div><div className="stat-label">Average marks</div></div>
        <div className="card"><div className="stat-icon">🏆</div>
          <div className="stat">{stats.top ? stats.top.marks : '—'}</div>
          <div className="stat-label">{stats.top ? `Top: ${stats.top.studentName}` : 'Top performer'}</div></div>
        <div className="card"><div className="stat-icon">🏫</div>
          <div className="stat">{stats.departments}</div><div className="stat-label">Departments</div></div>
      </div>

      <div className="card">
        <h2>Students</h2>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem' }}>
          <input placeholder="Search by name" value={search}
            onChange={(e) => setSearch(e.target.value)} />
          <button type="submit">Search</button>
          {search && <button type="button" className="secondary"
            onClick={() => { setSearch(''); load(); }}>Clear</button>}
        </form>
        {students.length === 0 && !loading ? (
          <div className="empty"><span className="big">🌱</span>
            No students yet. {isAdmin
              ? 'Register your first student to see this dashboard come alive.'
              : 'Ask an admin to register the first student.'}
          </div>
        ) : (
          <table>
            <thead><tr><th>ID</th><th>Name</th><th>Department</th><th>Email</th>
              <th>Marks</th><th>Actions</th></tr></thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.studentId}>
                  <td>{s.studentId}</td><td><strong>{s.studentName}</strong></td>
                  <td><span className="badge">{s.department}</span></td>
                  <td>{s.email}</td>
                  <td className="marks-cell">{s.marks}
                    <div className="marks-bar"><span style={{
                      width: `${Math.max(0, Math.min(100, Number(s.marks) || 0))}%` }} /></div>
                  </td>
                  <td>
                    <button type="button" className="secondary"
                      onClick={() => showCourse(s.studentId)}>Course</button>
                    {isAdmin && <button type="button" className="danger"
                      onClick={() => handleDelete(s.studentId)}>Delete</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h2>Latest registration notifications (Kafka)</h2>
        {notifications.length === 0
          ? <p className="muted">No notifications yet. Register a student to publish an event.</p>
          : <ul className="notification-list">
              {notifications.map((n) => <li key={n.id}>🔔 {n.message}</li>)}
            </ul>}
      </div>
    </>
  );
}
