import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errorMessage } from '../api/axiosClient.js';
import StatusMessage from '../components/StatusMessage.jsx';
export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await register(form.username.trim(), form.password, form.email.trim());
      navigate('/');
    } catch (err) {
      setError(errorMessage(err, 'Registration failed.'));
    } finally { setLoading(false); }
  };
  return (
    <div className="card" style={{ maxWidth: 420, margin: '2rem auto' }}>
      <h1>Create account</h1>
      <p className="muted">Self-registration creates a STUDENT account.</p>
      <StatusMessage loading={loading} error={error} />
      <form onSubmit={handleSubmit}>
        <label htmlFor="username">Username</label>
        <input id="username" required minLength={3} autoComplete="username" value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })} />
        <label htmlFor="email">Email</label>
        <input id="email" type="email" required autoComplete="email" value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <label htmlFor="password">Password (min 6 characters)</label>
        <input id="password" type="password" required minLength={6} autoComplete="new-password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create account'}</button>
      </form>
      <p className="muted">Already registered? <Link to="/login">Login</Link></p>
    </div>
  );
}
