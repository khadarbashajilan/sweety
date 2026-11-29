/**
 * @file Top navigation for logged-in users.
 */

import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/auth';

/** Links to the pages, the user's name and Logout. */
export default function NavBar() {
  const { user, logout } = useAuth();

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <strong className="brand">Sweety</strong>
        <nav aria-label="Main">
          <NavLink to="/readings">Readings</NavLink>
          <NavLink to="/reports">Reports</NavLink>
          <NavLink to="/chart">Chart</NavLink>
        </nav>
        <div className="account">
          <span>{user?.name}</span>
          <button type="button" className="quiet" onClick={logout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
