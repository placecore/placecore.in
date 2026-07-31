import React, { useState } from 'react';
import { Outlet, useLocation, Navigate, Link } from 'react-router-dom';
import { AlertTriangle, User } from 'lucide-react';
import StudentSidebar      from './Studentsidebar';
import StudentNavbar       from './Studentnavbar';
import StudentDashboardHome from './Studentdashboardhome';
import ActiveDrives        from './ActiveDrives';
import MyApplications      from './Myapplications';
import StudentNotices      from './Studentnotices';
import StudentProfile      from './Studentprofile';

export { StudentDashboardHome, ActiveDrives, MyApplications, StudentNotices, StudentProfile };
 
const StudentDashboard = () => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pathSegment = location.pathname.split('/')[2];
  const activeTab = pathSegment || 'dashboard';

  let user = {};
  try { user = JSON.parse(localStorage.getItem('user') || '{}'); } catch (e) {}

  const isApproved = user.approval_status === 'approved';
  const showRestricted = !isApproved && activeTab !== 'profile';

  return (
    <div className="flex h-screen bg-[#f3f5f8] overflow-hidden font-sans text-gray-900">
      <StudentSidebar
        activeTab={activeTab}
        isOpen={sidebarOpen}
        closeSidebar={() => setSidebarOpen(false)}
      />
      <div className="flex flex-col flex-1 min-w-0 lg:ml-[228px]">
        <StudentNavbar activeTab={activeTab} onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto p-6 flex flex-col">
          {showRestricted ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-white rounded-3xl border border-gray-100 shadow-sm">
              <div className="w-20 h-20 bg-amber-50 rounded-3xl flex items-center justify-center text-amber-500 mb-6 shadow-sm border border-amber-100/50">
                <AlertTriangle size={36} className="opacity-90" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3 tracking-tight">Access Restricted</h2>
              <p className="text-base text-gray-500 max-w-md mb-8 leading-relaxed">
                Your profile is currently {user.approval_status === 'pending' ? 'under review' : (user.approval_status === 'rejected' ? 'rejected' : 'incomplete')}. 
                You must have an approved profile to access drives, notices, and applications.
              </p>
              <Link to="/student/profile" 
                className="inline-flex items-center gap-2 px-6 py-3 bg-violet-600 text-white rounded-xl font-semibold shadow-sm hover:bg-violet-700 hover:-translate-y-0.5 transition-all focus:ring-4 focus:ring-violet-500/20">
                <User size={18} />
                Go to Profile
              </Link>
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  );
};
 
export default StudentDashboard;