import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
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