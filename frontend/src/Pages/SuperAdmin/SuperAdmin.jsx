import React, { useState } from 'react';
import SASidebar from './SASidebar';
import SANavbar  from './SANavbar';
import SADashboard from './SADashboard';
import SAColleges  from './SAColleges';
import SATPOs      from './SATPOs';
import SAStudents  from './SAStudents';
import SASystem    from './SASystem';

const SuperAdmin = () => {
  const [activeTab,   setActiveTab]   = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    /* h-screen + overflow-hidden on the outer div locks the viewport */
    <div className="flex h-screen bg-[#f3f5f8] overflow-hidden font-sans text-gray-900">

      {/* ── Fixed Sidebar ── */}
      <SASidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* ── Content area pushed right of the 228px sidebar on lg+ ── */}
      <div className="flex flex-col flex-1 min-w-0 lg:ml-[228px]">

        {/* ── Sticky Navbar ── */}
        <SANavbar
          activeTab={activeTab}
          onMenuClick={() => setSidebarOpen(true)}
        />

        {/* ── Only this scrolls ── */}
        <main className="flex-1 overflow-y-auto p-6">
          {activeTab === 'dashboard' && <SADashboard changeTab={setActiveTab} />}
          {activeTab === 'colleges'  && <SAColleges />}
          {activeTab === 'tpos'      && <SATPOs />}
          {activeTab === 'students'  && <SAStudents />}
          {activeTab === 'system'    && <SASystem />}
        </main>

      </div>
    </div>
  );
};

export default SuperAdmin;