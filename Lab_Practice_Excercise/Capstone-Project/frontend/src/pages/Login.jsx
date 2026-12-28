import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errorMessage } from '../api/axiosClient.js';
import StatusMessage from '../components/StatusMessage.jsx';
export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(form.username.trim(), form.password);
      navigate('/');
    } catch (err) {
      setError(errorMessage(err, 'Login failed. Check your username and password.'));
    } finally { setLoading(false); }
  };
  return (
    <div className="card" style={{ maxWidth: 420, margin: '2rem auto' }}>
      <h1>Login</h1>
      <StatusMessage loading={loading} error={error} />
      <form onSubmit={handleSubmit}>
        <label htmlFor="username">Username</label>
        <input id="username" required autoComplete="username" value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })} />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" required autoComplete="current-password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button type="submit" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
      </form>
      <p className="muted">Demo users (local only): admin / faculty / student - see the project README
        for the seeded passwords. New user? <Link to="/register">Create an account</Link></p>
    </div>
  );
}
