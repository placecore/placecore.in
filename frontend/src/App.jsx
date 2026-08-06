import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import StudentLogin      from './Pages/Student/Login';
import StudentDashboard, {
  StudentDashboardHome,
  ActiveDrives,
  MyApplications,
  StudentNotices,
  StudentProfile
} from './Pages/Student/StudentDashboard';
import SuperAdmin, { ModuleGuard } from './Pages/SuperAdmin/SuperAdmin';
import SADashboard from './Pages/SuperAdmin/SADashboard';
import SAColleges  from './Pages/SuperAdmin/SAColleges';
import SATPOs      from './Pages/SuperAdmin/SATPOs';
import SADrives    from './Pages/SuperAdmin/SADrives';
import SAStudents  from './Pages/SuperAdmin/SAStudents';
import SASystem    from './Pages/SuperAdmin/SASystem';
import SAAdminHierarchy from './Pages/SuperAdmin/SAAdminHierarchy';
import SALogin           from './Pages/SuperAdmin/SALogin';
import TPOLogin          from './Pages/TPO/TPOLogin';
import TPODashboard, {
  DashboardHome as TPODashboardHome,
  StudentLists,
  DriveList,
  TrackApplications,
  TPONotices,
  TPOProfile,
  Reports
} from './Pages/TPO/TPODashboard';
import SetPassword       from './Auth/SetPassword';
import ErrorBoundary     from './components/ErrorBoundary';
import { getCollegeSlug } from './utils/slugUtils';

// ── Protected Route ──────────────────────────────────────────────────────────
const ProtectedRoute = ({ children, allowedRoles, redirectTo, section }) => {
  const token = localStorage.getItem('token');
  const location = useLocation();
  let user = {};
  try { user = JSON.parse(localStorage.getItem('user') || '{}'); } catch { user = {}; }

  if (!token) return <Navigate to={redirectTo} replace />;
  if (allowedRoles && allowedRoles.length > 0 && user.role && !allowedRoles.includes(user.role)) {
    return <Navigate to={redirectTo} replace />;
  }

  // Auto-prefix URL with college slug if user belongs to a college and current URL does not have it yet
  const collegeSlug = getCollegeSlug(user);
  if (collegeSlug && section) {
    const hasSlugInPath = location.pathname.startsWith(`/${collegeSlug}/`);
    if (!hasSlugInPath && location.pathname.startsWith(`/${section}`)) {
      const remainder = location.pathname.replace(new RegExp(`^/${section}`), '');
      const newPath = `/${collegeSlug}/${section}${remainder}`;
      return <Navigate to={newPath} replace />;
    }
  }

  return children;
};

const RenderStudentRoutes = () => (
  <Routes>
    <Route index element={<Navigate to="dashboard" replace />} />
    <Route path="dashboard" element={<StudentDashboardHome />} />
    <Route path="drives" element={<ActiveDrives />} />
    <Route path="applications" element={<MyApplications />} />
    <Route path="notices" element={<StudentNotices />} />
    <Route path="profile" element={<StudentProfile mode="view" />} />
    <Route path="profile/edit" element={<StudentProfile mode="edit" />} />
    <Route path="edit-profile" element={<Navigate to="../profile/edit" replace />} />
    <Route path="*" element={<Navigate to="dashboard" replace />} />
  </Routes>
);

const RenderTPORoutes = () => (
  <Routes>
    <Route index element={<Navigate to="dashboard" replace />} />
    <Route path="dashboard" element={<TPODashboardHome />} />
    <Route path="students" element={<StudentLists />} />
    <Route path="drives" element={<DriveList />} />
    <Route path="applications" element={<TrackApplications />} />
    <Route path="notices" element={<TPONotices />} />
    <Route path="profile" element={<TPOProfile />} />
    <Route path="reports" element={<Reports />} />
    <Route path="*" element={<Navigate to="dashboard" replace />} />
  </Routes>
);

const RenderSuperAdminRoutes = () => (
  <Routes>
    <Route index element={<Navigate to="dashboard" replace />} />
    <Route path="dashboard" element={<ModuleGuard module="dashboard"><SADashboard /></ModuleGuard>} />
    <Route path="colleges" element={<ModuleGuard module="colleges"><SAColleges /></ModuleGuard>} />
    <Route path="tpos" element={<ModuleGuard module="tpos"><SATPOs /></ModuleGuard>} />
    <Route path="drives" element={<ModuleGuard module="drives"><SADrives /></ModuleGuard>} />
    <Route path="students" element={<ModuleGuard module="students"><SAStudents /></ModuleGuard>} />
    <Route path="system" element={<ModuleGuard module="system"><SASystem /></ModuleGuard>} />
    <Route path="admin_hierarchy" element={<ModuleGuard module="admin_hierarchy"><SAAdminHierarchy /></ModuleGuard>} />
    <Route path="*" element={<Navigate to="dashboard" replace />} />
  </Routes>
);

function App() {
  const navigate = useNavigate();

  // Redirect to /set-password if Supabase auth hash/query lands on other routes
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
    <ErrorBoundary>
      <Routes>
        {/* Public */}
        <Route path="/" element={<StudentLogin />} />
        <Route path="/login" element={<StudentLogin />} />
        <Route path="/superadmin/login" element={<SALogin />} />
        <Route path="/tpo/login" element={<TPOLogin />} />
        <Route path="/set-password" element={<SetPassword />} />

        {/* Alias routes */}
        <Route path="/college-admin/*" element={<Navigate to="/superadmin/dashboard" replace />} />
   
        {/* Protected: Super Admin / Admin Hierarchy Nested Routes */}
        <Route path="/superadmin/*" element={
          <ProtectedRoute allowedRoles={['super_admin', 'college_admin', 'sub_admin']} redirectTo="/superadmin/login" section="superadmin">
            <SuperAdmin><RenderSuperAdminRoutes /></SuperAdmin>
          </ProtectedRoute>
        } />
        <Route path="/:collegeSlug/superadmin/*" element={
          <ProtectedRoute allowedRoles={['super_admin', 'college_admin', 'sub_admin']} redirectTo="/superadmin/login" section="superadmin">
            <SuperAdmin><RenderSuperAdminRoutes /></SuperAdmin>
          </ProtectedRoute>
        } />
   
        {/* Protected: TPO Nested Routes */}
        <Route path="/tpo/*" element={
          <ProtectedRoute allowedRoles={['tpo']} redirectTo="/tpo/login" section="tpo">
            <TPODashboard><RenderTPORoutes /></TPODashboard>
          </ProtectedRoute>
        } />
        <Route path="/:collegeSlug/tpo/*" element={
          <ProtectedRoute allowedRoles={['tpo']} redirectTo="/tpo/login" section="tpo">
            <TPODashboard><RenderTPORoutes /></TPODashboard>
          </ProtectedRoute>
        } />
   
        {/* Protected: Student Nested Routes */}
        <Route path="/student/*" element={
          <ProtectedRoute allowedRoles={['student']} redirectTo="/login" section="student">
            <StudentDashboard><RenderStudentRoutes /></StudentDashboard>
          </ProtectedRoute>
        } />
        <Route path="/:collegeSlug/student/*" element={
          <ProtectedRoute allowedRoles={['student']} redirectTo="/login" section="student">
            <StudentDashboard><RenderStudentRoutes /></StudentDashboard>
          </ProtectedRoute>
        } />
   
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ErrorBoundary>
  );
}

export default App;