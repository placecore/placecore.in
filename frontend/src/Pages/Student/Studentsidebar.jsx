import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Briefcase, FileText, Bell, User, LogOut, X } from 'lucide-react';
 
import { getRoleBasePath } from '../../utils/slugUtils';

const NAV = [
  { id: 'dashboard',    label: 'Dashboard',    icon: LayoutDashboard },
  { id: 'drives',       label: 'Browse Drives', icon: Briefcase       },
  { id: 'applications', label: 'My Applications',icon: FileText       },
  { id: 'notices',      label: 'Notices',       icon: Bell            },
  { id: 'profile',      label: 'My Profile',    icon: User            },
];
 
const StudentSidebar = ({ activeTab, isOpen, closeSidebar }) => {
  const navigate = useNavigate();
  let user = {};
  try { user = JSON.parse(localStorage.getItem('user') || '{}'); } catch { user = {}; }
 
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };
 
  const Content = () => {
    const basePath = getRoleBasePath('student', user);

    return (
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="px-5 py-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-violet-600 rounded-xl flex items-center justify-center">
              <svg viewBox="0 0 28 28" fill="none" width="18" height="18">
                <rect x="4" y="4" width="8" height="8" rx="2" fill="white"/>
                <rect x="16" y="4" width="8" height="8" rx="2" fill="white" fillOpacity=".6"/>
                <rect x="4" y="16" width="8" height="8" rx="2" fill="white" fillOpacity=".6"/>
                <rect x="16" y="16" width="8" height="8" rx="2" fill="#c4b5fd"/>
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900" style={{ fontFamily: "'Sora', sans-serif" }}>PlaceCore</p>
              <p className="text-[10px] text-violet-500 font-semibold uppercase tracking-widest">Student Portal</p>
            </div>
          </div>
          <button onClick={closeSidebar} className="lg:hidden p-1 rounded-lg text-gray-400 hover:text-gray-600">
            <X size={16} />
          </button>
        </div>
   
        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-3 mb-2">Navigation</p>
          {NAV.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id || (id === 'profile' && activeTab.startsWith('profile'));
            return (
              <button key={id}
                onClick={() => { navigate(`${basePath}/${id}`); closeSidebar?.(); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-violet-600 text-white shadow-sm shadow-violet-200'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}>
              <Icon size={16} strokeWidth={active ? 2.5 : 1.8} />
              <span>{label}</span>
              {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white/60" />}
            </button>
          );
        })}
      </nav>
 
      {/* User */}
      <div className="px-3 py-4 border-t border-gray-100">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-gray-50 mb-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-400 to-violet-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
            {(user.full_name || user.personal_email || user.email || 'S').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-gray-800 truncate">{user.full_name || 'Student'}</p>
            <p className="text-[10px] text-gray-400 truncate">{user.personal_email || user.email || ''}</p>
          </div>
        </div>
        <button onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
          <LogOut size={14} /> Logout
        </button>
      </div>
    </div>
  );
};
 
  return (
    <>
      {/* Desktop */}
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 bottom-0 w-[228px] bg-white border-r border-gray-100 z-30">
        <Content />
      </aside>
 
      {/* Mobile overlay */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="fixed inset-0 bg-black/20 backdrop-blur-sm" onClick={closeSidebar} />
          <aside className="relative w-[228px] bg-white border-r border-gray-100 z-50 flex flex-col">
            <Content />
          </aside>
        </div>
      )}
    </>
  );
};
 
export default StudentSidebar;
 