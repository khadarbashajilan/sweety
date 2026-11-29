/**
 * @file Login page.
 */

import { Link, Navigate } from 'react-router-dom';
import AuthForm from '../components/AuthForm';
import { useAuth } from '../context/auth';

/** Logs in; a logged-in user is sent to Readings. */
export default function LoginPage() {
  const { user, login } = useAuth();

  if (user) return <Navigate to="/readings" replace />;

  return (
    <AuthForm
      title="Log in"
      fields={[
        { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
        { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
      ]}
      onSubmit={({ email, password }) => login(email, password)}
      footer={
        <>
          New here? <Link to="/register">Create an account</Link>
        </>
      }
    />
  );
}
