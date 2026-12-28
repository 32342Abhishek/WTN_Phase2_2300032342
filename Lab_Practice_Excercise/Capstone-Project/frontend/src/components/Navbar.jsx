import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;
  const handleLogout = () => { logout(); navigate('/login'); };
  return (
    <nav className="navbar">
      <span className="brand">Student Management</span>
      <NavLink to="/" end>Dashboard</NavLink>
      <NavLink to="/register-student">Register Student</NavLink>
      <NavLink to="/courses">Courses</NavLink>
      <NavLink to="/marks">Marks</NavLink>
      <span className="spacer" />
      <span className="user-chip">👤 {user.username} · {user.role}</span>
      <button type="button" className="secondary" onClick={handleLogout}>Logout</button>
    </nav>
  );
}
