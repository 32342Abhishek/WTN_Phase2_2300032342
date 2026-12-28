import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errorMessage } from '../api/axiosClient.js';
import { useAuth } from '../context/AuthContext.jsx';
import StatusMessage from '../components/StatusMessage.jsx';
export default function RegisterStudent() {
  const { canWrite } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({ studentName: '', department: '', email: '',
    marks: '', courseId: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  useEffect(() => {
    api.get('/api/courses').then((res) => setCourses(res.data))
      .catch((err) => setError(errorMessage(err, 'Could not load courses.')));
  }, []);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    const marks = Number(form.marks);
    if (Number.isNaN(marks) || marks < 0 || marks > 100) {
      setError('Marks must be between 0 and 100.'); setLoading(false); return;
    }
    try {
      await api.post('/api/students', {
        studentName: form.studentName.trim(), department: form.department.trim(),
        email: form.email.trim(), marks,
        courseId: form.courseId ? Number(form.courseId) : null,
      });
      setSuccess('Student registered. A Kafka student-registered event was published.');
      setTimeout(() => navigate('/'), 800);
    } catch (err) {
      setError(errorMessage(err, 'Registration failed (ADMIN/FACULTY role required).'));
    } finally { setLoading(false); }
  };
  return (
    <div className="card" style={{ maxWidth: 560 }}>
      <h1>Student Registration</h1>
      {!canWrite && <div className="error">Your role can view data but cannot register
        students. Login as admin or faculty to use this form.</div>}
      <StatusMessage loading={loading} error={error} success={success} />
      <form onSubmit={handleSubmit}>
        <label htmlFor="studentName">Student Name</label>
        <input id="studentName" required value={form.studentName}
          onChange={(e) => setForm({ ...form, studentName: e.target.value })} />
        <label htmlFor="department">Department</label>
        <input id="department" required value={form.department}
          onChange={(e) => setForm({ ...form, department: e.target.value })} />
        <label htmlFor="email">Email</label>
        <input id="email" type="email" required value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <label htmlFor="marks">Marks (0-100)</label>
        <input id="marks" type="number" min="0" max="100" step="0.5" required value={form.marks}
          onChange={(e) => setForm({ ...form, marks: e.target.value })} />
        <label htmlFor="courseId">Course</label>
        <select id="courseId" value={form.courseId}
          onChange={(e) => setForm({ ...form, courseId: e.target.value })}>
          <option value="">-- Select course (optional) --</option>
          {courses.map((c) => (
            <option key={c.courseId} value={c.courseId}>
              {c.courseCode} - {c.courseName}
            </option>
          ))}
        </select>
        <button type="submit" disabled={loading || !canWrite}>
          {loading ? 'Registering...' : 'Register Student'}
        </button>
      </form>
    </div>
  );
}
