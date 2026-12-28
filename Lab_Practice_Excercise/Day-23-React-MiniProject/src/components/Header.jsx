import { NavLink } from 'react-router-dom';
export default function Header() {
  return (<header className="site"><h1>Student Management System</h1>
    <p>Day 23 - React Mini Project</p>
    <nav><NavLink to="/">Dashboard</NavLink><NavLink to="/students">Students</NavLink>
    <NavLink to="/students/new">Add Student</NavLink><NavLink to="/about">About</NavLink></nav></header>);
}
