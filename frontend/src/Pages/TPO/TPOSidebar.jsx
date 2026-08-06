import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, GraduationCap, Briefcase, FileSearch, Bell, User, LogOut, Zap, X } from 'lucide-react';

import { getRoleBasePath } from '../../utils/slugUtils';

const NAV_ITEMS = [
  { id: 'dashboard',    label: 'Dashboard',       icon: LayoutDashboard },
  { id: 'students',     label: 'Students',         icon: GraduationCap   },
  { id: 'drives',       label: 'Placement Drives', icon: Briefcase       },
  { id: 'applications', label: 'Applications',     icon: FileSearch      },
  { id: 'notices',      label: 'Notice Board',     icon: Bell            },
  { id: 'profile',      label: 'My Profile',       icon: User            },
];

const TPOSidebar = ({ activeTab, setActiveTab, isOpen, closeSidebar }) => {
  const navigate = useNavigate();
  let user = {};
  try { user = JSON.parse(localStorage.getItem('user') || '{}'); } catch { user = {}; }

  useEffect(() => {
    if (document.getElementById('pc-sora-font')) return;
    const link = document.createElement('link');
    link.id   = 'pc-sora-font';
    link.rel  = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Sora:wght@600;700&display=swap';
    document.head.appendChild(link);
  }, []);

  const handleNav = (id) => {
    const basePath = getRoleBasePath('tpo', user);
    navigate(`${basePath}/${id}`);
    closeSidebar?.();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/tpo/login', { replace: true });
  };

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/40 z-20 lg:hidden" onClick={closeSidebar} />
      )}
      <aside className={`
        fixed top-0 left-0 h-full z-30
        w-[228px] bg-white border-r border-gray-100
        flex flex-col
        transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0
      `}>
        {/* Logo */}
        <div className="px-5 pt-5 pb-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-teal-600 rounded-xl flex items-center justify-center shadow-md shadow-teal-200">
              <Zap size={15} className="text-white" />
            </div>
            <div>
              <span style={{ fontFamily: "'Sora', sans-serif" }} className="font-bold text-gray-900 text-sm">PlaceCore</span>
              <span className="block text-[9px] text-gray-400 font-semibold uppercase tracking-widest leading-tight mt-0.5">TPO Portal</span>
            </div>
          </div>
          <button className="p-1 text-gray-400 hover:text-gray-700 transition-colors lg:hidden" onClick={closeSidebar}>
            <X size={15} />
          </button>
        </div>

        <div className="mx-4 h-px bg-gray-100 flex-shrink-0" />

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 pt-3 pb-2 space-y-0.5">
          <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest px-3 pb-2">Navigation</p>
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button key={id} onClick={() => handleNav(id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  active ? 'bg-teal-600 text-white shadow-md shadow-teal-200' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
                }`}>
                <Icon size={16} strokeWidth={active ? 2.5 : 2} />
                <span>{label}</span>
                {active && <span className="ml-auto w-1.5 h-1.5 bg-white/60 rounded-full" />}
              </button>
            );
          })}
        </nav>

        <div className="mx-4 h-px bg-gray-100 flex-shrink-0" />

        {/* Footer */}
        <div className="px-3 py-3 flex-shrink-0 space-y-1">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-100">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
              {(user?.full_name || 'T').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-gray-800 truncate">{user?.full_name || 'Placement Officer'}</p>
              <p className="text-[10px] text-gray-400 truncate">{user?.email || ''}</p>
            </div>
          </div>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all">
            <LogOut size={15} /> Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default TPOSidebar;