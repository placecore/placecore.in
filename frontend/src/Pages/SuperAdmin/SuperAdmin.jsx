import React, { useState } from 'react';
import SASidebar from './SASidebar';
import SANavbar  from './SANavbar';
import SADashboard from './SADashboard';
import SAColleges  from './SAColleges';
import SATPOs      from './SATPOs';
import SAStudents  from './SAStudents';
import SASystem    from './SASystem';
import SAAdminHierarchy from './SAAdminHierarchy';
import { usePermissions } from '../../context/PermissionsContext';

// Permission Guard: Shows "Access Denied" if user can't view a module
const ModuleGuard = ({ module, children }) => {
  const { canView, isSuperAdmin } = usePermissions();

  if (!isSuperAdmin() && !canView(module)) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <span className="text-3xl">🔒</span>
        </div>
        <h2 className="text-lg font-semibold text-gray-900">Access Denied</h2>
        <p className="text-sm text-gray-500 mt-1">
          You don't have permission to view this module.
        </p>
      </div>
    );
  }

  return children;
};

const SuperAdmin = () => {
  const [activeTab,   setActiveTab]   = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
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
          {activeTab === 'dashboard'       && <ModuleGuard module="dashboard"><SADashboard changeTab={setActiveTab} /></ModuleGuard>}
          {activeTab === 'colleges'        && <ModuleGuard module="colleges"><SAColleges /></ModuleGuard>}
          {activeTab === 'tpos'            && <ModuleGuard module="tpos"><SATPOs /></ModuleGuard>}
          {activeTab === 'students'        && <ModuleGuard module="students"><SAStudents /></ModuleGuard>}
          {activeTab === 'system'          && <ModuleGuard module="system"><SASystem /></ModuleGuard>}
          {activeTab === 'admin_hierarchy' && <ModuleGuard module="admin_hierarchy"><SAAdminHierarchy /></ModuleGuard>}
        </main>

      </div>
    </div>
  );
};

export default SuperAdmin;