/**
 * @file Top navigation for logged-in users.
 */

import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/auth';

/** Links to the pages, the user's name and Logout. */
export default function NavBar() {
  const { user, logout } = useAuth();

  return (
    <nav>
      <strong>Sweety</strong>
      <NavLink to="/readings">Readings</NavLink>
      <NavLink to="/reports">Reports</NavLink>
      <div className="account">
        <span>{user?.name}</span>
        <button type="button" onClick={logout}>
          Logout
        </button>
      </div>
    </nav>
  );
}
