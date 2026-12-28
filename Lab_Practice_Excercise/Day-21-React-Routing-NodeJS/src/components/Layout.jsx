import { Link, NavLink, Outlet } from 'react-router-dom';
export default function Layout() {
  return (<><header className="site"><h1>Day 21 - Routing Transitions and NodeJS</h1>
    <nav><NavLink to="/">Home</NavLink><NavLink to="/students">Students</NavLink>
    <NavLink to="/about">About</NavLink></nav></header>
    <main className="container"><Outlet />
      <p className="muted">Nested routing: this layout stays mounted while child routes render above.
      Back to <Link to="/">home</Link>.</p></main></>);
}
