import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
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

  return (
    <div className="flex h-screen bg-[#f3f5f8] overflow-hidden font-sans text-gray-900">
      <StudentSidebar
        activeTab={activeTab}
        isOpen={sidebarOpen}
        closeSidebar={() => setSidebarOpen(false)}
      />
      <div className="flex flex-col flex-1 min-w-0 lg:ml-[228px]">
        <StudentNavbar activeTab={activeTab} onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
 
export default StudentDashboard;