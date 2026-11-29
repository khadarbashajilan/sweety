/**
 * @file Registration page.
 */

import { Link, Navigate } from 'react-router-dom';
import AuthForm from '../components/AuthForm';
import { useAuth } from '../context/auth';

/** Creates an account; a logged-in user is sent to Readings. */
export default function RegisterPage() {
  const { user, register } = useAuth();

  if (user) return <Navigate to="/readings" replace />;

  return (
    <AuthForm
      title="Register"
      fields={[
        { name: 'name', label: 'Name', type: 'text', autoComplete: 'name' },
        { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
        { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password' },
      ]}
      onSubmit={({ name, email, password }) => register(name, email, password)}
      footer={
        <>
          Already registered? <Link to="/login">Log in</Link>
        </>
      }
    />
  );
}
