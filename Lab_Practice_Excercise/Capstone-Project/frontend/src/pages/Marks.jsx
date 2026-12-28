import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/axiosClient.js';
import { useAuth } from '../context/AuthContext.jsx';
import StatusMessage from '../components/StatusMessage.jsx';
const emptyForm = { studentId: '', courseId: '', subject: '', marksObtained: '', maxMarks: 100 };
export default function Marks() {
  const { canWrite, isAdmin } = useAuth();
  const [marks, setMarks] = useState([]);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [filterStudentId, setFilterStudentId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const load = async (studentId = '') => {
    setLoading(true);
    try {
      const url = studentId ? `/api/marks/student/${studentId}` : '/api/marks';
      setMarks((await api.get(url)).data);
    } catch (err) { setError(errorMessage(err)); }
    finally { setLoading(false); }
  };
  useEffect(() => {
    load();
    api.get('/api/students').then((res) => setStudents(res.data)).catch(() => {});
  }, []);
  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setSuccess('');
    const obtained = Number(form.marksObtained);
    const max = Number(form.maxMarks);
    if (obtained < 0 || obtained > max) {
      setError('Marks obtained must be between 0 and max marks.'); return;
    }
    const payload = { studentId: Number(form.studentId),
      courseId: form.courseId ? Number(form.courseId) : null,
      subject: form.subject.trim(), marksObtained: obtained, maxMarks: max };
    try {
      if (editingId) { await api.put(`/api/marks/${editingId}`, payload); setSuccess('Marks updated.'); }
      else { await api.post('/api/marks', payload); setSuccess('Marks added.'); }
      setForm(emptyForm); setEditingId(null); await load(filterStudentId);
    } catch (err) { setError(errorMessage(err, 'Save failed (ADMIN/FACULTY role required).')); }
  };
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this marks record?')) return;
    try { await api.delete(`/api/marks/${id}`); setSuccess('Marks deleted.'); await load(filterStudentId); }
    catch (err) { setError(errorMessage(err, 'Delete failed (ADMIN role required).')); }
  };
  return (
    <>
      <h1>Marks Management</h1>
      <StatusMessage loading={loading} error={error} success={success} />
      {canWrite && (
        <div className="card">
          <h2>{editingId ? 'Edit Marks' : 'Add Marks'}</h2>
          <form onSubmit={handleSubmit}>
            <label>Student
              <select required value={form.studentId}
                onChange={(e) => setForm({ ...form, studentId: e.target.value })}>
                <option value="">-- Select student --</option>
                {students.map((s) => (
                  <option key={s.studentId} value={s.studentId}>
                    {s.studentId} - {s.studentName}
                  </option>
                ))}
              </select>
            </label>
            <label>Course ID (optional)<input type="number" value={form.courseId}
              onChange={(e) => setForm({ ...form, courseId: e.target.value })} /></label>
            <label>Subject<input required value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })} /></label>
            <label>Marks Obtained<input type="number" min="0" step="0.5" required
              value={form.marksObtained}
              onChange={(e) => setForm({ ...form, marksObtained: e.target.value })} /></label>
            <label>Max Marks<input type="number" min="1" step="0.5" required value={form.maxMarks}
              onChange={(e) => setForm({ ...form, maxMarks: e.target.value })} /></label>
            <button type="submit">{editingId ? 'Update' : 'Add'}</button>
            {editingId && <button type="button" className="secondary"
              onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel</button>}
          </form>
        </div>
      )}
      <div className="card">
        <h2>Marks Records</h2>
        <form onSubmit={(e) => { e.preventDefault(); load(filterStudentId); }}
          style={{ display: 'flex', gap: '0.5rem' }}>
          <input type="number" placeholder="Filter by student ID" value={filterStudentId}
            onChange={(e) => setFilterStudentId(e.target.value)} />
          <button type="submit">Filter</button>
          <button type="button" className="secondary"
            onClick={() => { setFilterStudentId(''); load(); }}>Show all</button>
        </form>
        {marks.length === 0 && !loading ? <p className="muted">No marks records found.</p> : (
          <table>
            <thead><tr><th>ID</th><th>Student</th><th>Subject</th><th>Obtained</th>
              <th>Max</th><th>Grade</th><th>Actions</th></tr></thead>
            <tbody>
              {marks.map((m) => (
                <tr key={m.marksId}>
                  <td>{m.marksId}</td><td>{m.studentId}</td><td>{m.subject}</td>
                  <td>{m.marksObtained}</td><td>{m.maxMarks}</td><td>{m.grade}</td>
                  <td>
                    {canWrite && <button type="button" className="secondary"
                      onClick={() => { setEditingId(m.marksId); setForm({
                        studentId: m.studentId, courseId: m.courseId || '',
                        subject: m.subject, marksObtained: m.marksObtained,
                        maxMarks: m.maxMarks }); }}>Edit</button>}
                    {isAdmin && <button type="button" className="danger"
                      onClick={() => handleDelete(m.marksId)}>Delete</button>}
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
