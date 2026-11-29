/**
 * @file Route guard for pages that need a logged-in user.
 */

import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/auth';
import NavBar from './NavBar';

/** Shows the nav bar and the page, or redirects to login. */
export default function ProtectedRoute() {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  return (
    <>
      <NavBar />
      <main>
        <Outlet />
      </main>
    </>
  );
}
