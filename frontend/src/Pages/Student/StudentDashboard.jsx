import React, { useState } from 'react';
import StudentSidebar      from './Studentsidebar';
import StudentNavbar       from './Studentnavbar';
import StudentDashboardHome from './Studentdashboardhome';
import ActiveDrives        from './ActiveDrives';
import MyApplications      from './Myapplications';
import StudentNotices      from './Studentnotices';
import StudentProfile      from './Studentprofile';
 
const StudentDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab,   setActiveTab]   = useState('dashboard');
 
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':    return <StudentDashboardHome setActiveTab={setActiveTab} />;
      case 'drives':       return <ActiveDrives />;
      case 'applications': return <MyApplications />;
      case 'notices':      return <StudentNotices />;
      case 'profile':      return <StudentProfile />;
      default:             return <StudentDashboardHome setActiveTab={setActiveTab} />;
    }
  };
 
  return (
    <div className="flex h-screen bg-[#f3f5f8] overflow-hidden font-sans text-gray-900">
      <StudentSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={sidebarOpen}
        closeSidebar={() => setSidebarOpen(false)}
      />
      <div className="flex flex-col flex-1 min-w-0 lg:ml-[228px]">
        <StudentNavbar activeTab={activeTab} onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};
 
export default StudentDashboard;