import { NavLink, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
export default function Header() {
  const { institute, darkHeader, setDarkHeader } = useAppContext();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (<header className="site" style={darkHeader ? {} : { background: '#5b6b8c' }}>
    <h1>{institute} - Student Portal</h1>
    <nav>
      <NavLink to="/">Home</NavLink><NavLink to="/students">Students</NavLink>
      <NavLink to="/courses">Courses</NavLink><NavLink to="/about">About</NavLink>
      <NavLink to="/dashboard">Student Dashboard (protected)</NavLink>
      {user ? <span>{user.username} <button className="secondary"
          onClick={() => { logout(); navigate('/'); }}>Logout</button></span>
        : <NavLink to="/login">Login</NavLink>}
      <button className="secondary" onClick={() => setDarkHeader(!darkHeader)}>Toggle header theme</button>
    </nav></header>);
}
