import { useCallback, useEffect, useState } from 'react';
import { studentApi, describeError } from './services/studentApi.js';
import StudentForm from './components/StudentForm.jsx';
import StudentTable from './components/StudentTable.jsx';
import { ErrorBanner, Loading, SuccessBanner } from './components/StatusMessage.jsx';
export default function App() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setStudents(await studentApi.getAll()); }
    catch (e) { setError(describeError(e)); setStudents([]); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const handleSubmit = async (values) => {
    setSaving(true); setError(''); setSuccess('');
    try {
      if (editing) { await studentApi.update(editing.studentId, values);
        setSuccess(`Student ${editing.studentId} updated.`); setEditing(null); }
      else { const created = await studentApi.create(values);
        setSuccess(`Student registered${created?.studentId ? ` with ID ${created.studentId}` : ''}.`); }
      await load();
    } catch (e) { setError(describeError(e)); }
    finally { setSaving(false); }
  };
  const handleDelete = async (student) => {
    if (!window.confirm(`Delete ${student.studentName} (ID ${student.studentId})?`)) return;
    setDeletingId(student.studentId); setError(''); setSuccess('');
    try { await studentApi.remove(student.studentId);
      setSuccess(`Student ${student.studentId} deleted.`); await load(); }
    catch (e) { setError(describeError(e)); }
    finally { setDeletingId(null); }
  };
  const q = query.trim().toLowerCase();
  const visible = students.filter((s) => !q || s.studentName?.toLowerCase().includes(q)
    || s.department?.toLowerCase().includes(q) || s.email?.toLowerCase().includes(q));
  return (<main className="container"><h1>Day 22 - React and Spring Boot Integration</h1>
    <p className="muted">Backend base URL: <code>{studentApi.baseURL}</code> (set VITE_API_BASE_URL in .env)</p>
    <SuccessBanner message={success} />
    {error && <ErrorBanner message={error} onRetry={load} />}
    <section className="card"><h2>{editing ? `Update student ${editing.studentId}` : 'Student Registration'}</h2>
      <StudentForm key={editing?.studentId ?? 'new'} initial={editing} saving={saving}
        submitLabel={editing ? 'Update student' : 'Register student'}
        onSubmit={handleSubmit} onCancel={editing ? () => setEditing(null) : null} /></section>
    <section className="card"><h2>Student List</h2>
      <label>Search students</label>
      <input value={query} onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by name, department or email" />
      {loading ? <Loading /> : <StudentTable students={visible}
        onEdit={(s) => { setEditing(s); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
        onDelete={handleDelete} deletingId={deletingId} />}
      {!loading && !error && <p className="muted">Showing {visible.length} of {students.length} student(s).</p>}
    </section></main>);
}
