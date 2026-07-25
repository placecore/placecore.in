import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import StudentLogin      from './Pages/Student/Login';
import StudentDashboard  from './Pages/Student/StudentDashboard';
import SuperAdmin        from './Pages/SuperAdmin/SuperAdmin';
import SALogin           from './Pages/SuperAdmin/SALogin';
import TPOLogin          from './Pages/TPO/TPOLogin';
import TPODashboard      from './Pages/TPO/TPODashboard';
import SetPassword       from './Auth/SetPassword';

// ── Protected Route ──────────────────────────────────────────────────────────
const ProtectedRoute = ({ children, role, redirectTo }) => {
  const token = localStorage.getItem('token');
  let user = {};
  try { user = JSON.parse(localStorage.getItem('user') || '{}'); } catch { user = {}; }

  if (!token) return <Navigate to={redirectTo} replace />;
  if (role && user.role && user.role !== role) return <Navigate to={redirectTo} replace />;

  return children;
};
 
function App() {
  const navigate = useNavigate();

  // Redirect to /set-password if Supabase auth hash/query (error or access_token) lands on root '/' or other routes
  useEffect(() => {
    const hash = window.location.hash;
    const search = window.location.search;
    const path = window.location.pathname;

    if (path !== '/set-password') {
      if (hash.includes('error') || hash.includes('access_token') || search.includes('error') || search.includes('access_token')) {
        navigate(`/set-password${hash || search}`, { replace: true });
      }
    }
  }, [navigate]);

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<StudentLogin />} />
      <Route path="/login" element={<StudentLogin />} />
      <Route path="/superadmin/login" element={<SALogin />} />
      <Route path="/tpo/login" element={<TPOLogin />} />
      <Route path="/set-password" element={<SetPassword />} />
 
      {/* Protected: Super Admin */}
      <Route path="/superadmin/*" element={
        <ProtectedRoute redirectTo="/superadmin/login">
          <SuperAdmin />
        </ProtectedRoute>
      } />
 
      {/* Protected: TPO */}
      <Route path="/tpo/dashboard" element={
        <ProtectedRoute role="tpo" redirectTo="/tpo/login">
          <TPODashboard />
        </ProtectedRoute>
      } />
 
      {/* Protected: Student */}
      <Route path="/student/dashboard" element={
        <ProtectedRoute role="student" redirectTo="/login">
          <StudentDashboard />
        </ProtectedRoute>
      } />
 
      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
 
export default App;