/**
 * @file Root component: the route table.
 */

import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import ChartPage from './pages/ChartPage';
import LoginPage from './pages/LoginPage';
import ReadingsPage from './pages/ReadingsPage';
import RegisterPage from './pages/RegisterPage';
import ReportsPage from './pages/ReportsPage';

/** Public login and register pages; readings, reports and chart need a login. */
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/readings" element={<ReadingsPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/chart" element={<ChartPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/readings" replace />} />
    </Routes>
  );
}
