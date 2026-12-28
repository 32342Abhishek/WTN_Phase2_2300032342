import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/axiosClient.js';
import { useAuth } from '../context/AuthContext.jsx';
import StatusMessage from '../components/StatusMessage.jsx';
const emptyForm = { courseCode: '', courseName: '', department: '', credits: 4,
  durationWeeks: 12, description: '' };
export default function Courses() {
  const { canWrite, isAdmin } = useAuth();
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const load = async () => {
    setLoading(true);
    try { setCourses((await api.get('/api/courses')).data); }
    catch (err) { setError(errorMessage(err)); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setSuccess('');
    const payload = { ...form, credits: Number(form.credits),
      durationWeeks: Number(form.durationWeeks) };
    try {
      if (editingId) { await api.put(`/api/courses/${editingId}`, payload); setSuccess('Course updated.'); }
      else { await api.post('/api/courses', payload); setSuccess('Course created.'); }
      setForm(emptyForm); setEditingId(null); await load();
    } catch (err) { setError(errorMessage(err, 'Save failed (ADMIN/FACULTY role required).')); }
  };
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this course?')) return;
    try { await api.delete(`/api/courses/${id}`); setSuccess('Course deleted.'); await load(); }
    catch (err) { setError(errorMessage(err, 'Delete failed (ADMIN role required).')); }
  };
  return (
    <>
      <h1>Course Management</h1>
      <StatusMessage loading={loading} error={error} success={success} />
      {canWrite && (
        <div className="card">
          <h2>{editingId ? 'Edit Course' : 'Add Course'}</h2>
          <form onSubmit={handleSubmit}>
            <label>Course Code<input required value={form.courseCode}
              onChange={(e) => setForm({ ...form, courseCode: e.target.value })} /></label>
            <label>Course Name<input required value={form.courseName}
              onChange={(e) => setForm({ ...form, courseName: e.target.value })} /></label>
            <label>Department<input required value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })} /></label>
            <label>Credits (1-10)<input type="number" min="1" max="10" required value={form.credits}
              onChange={(e) => setForm({ ...form, credits: e.target.value })} /></label>
            <label>Duration (weeks)<input type="number" min="1" required value={form.durationWeeks}
              onChange={(e) => setForm({ ...form, durationWeeks: e.target.value })} /></label>
            <label>Description<input value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
            <button type="submit">{editingId ? 'Update' : 'Create'}</button>
            {editingId && <button type="button" className="secondary"
              onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel</button>}
          </form>
        </div>
      )}
      <div className="card">
        <h2>Courses</h2>
        {courses.length === 0 && !loading ? <p className="muted">No courses found.</p> : (
          <table>
            <thead><tr><th>ID</th><th>Code</th><th>Name</th><th>Department</th>
              <th>Credits</th><th>Weeks</th><th>Actions</th></tr></thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c.courseId}>
                  <td>{c.courseId}</td><td>{c.courseCode}</td><td>{c.courseName}</td>
                  <td>{c.department}</td><td>{c.credits}</td><td>{c.durationWeeks}</td>
                  <td>
                    {canWrite && <button type="button" className="secondary"
                      onClick={() => { setEditingId(c.courseId); setForm(c); }}>Edit</button>}
                    {isAdmin && <button type="button" className="danger"
                      onClick={() => handleDelete(c.courseId)}>Delete</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
