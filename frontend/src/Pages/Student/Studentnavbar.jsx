import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Bell, Search, ChevronRight, LogOut } from 'lucide-react';
 
const PAGE_LABELS = {
  dashboard:      'Dashboard',
  drives:         'Browse Drives',
  applications:   'My Applications',
  notices:        'Notices',
  profile:        'My Profile',
  'profile/edit': 'Edit Profile',
  'edit-profile': 'Edit Profile',
};
 
const StudentNavbar = ({ activeTab, onMenuClick }) => {
  const navigate = useNavigate();
  let user = {};
  try { user = JSON.parse(localStorage.getItem('user') || '{}'); } catch { user = {}; }
 
  const [searchOpen, setSearchOpen] = useState(false);
 
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };
 
  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-gray-100 px-5 py-3 flex items-center justify-between gap-4 flex-shrink-0">
      {/* Left */}
      <div className="flex items-center gap-3 min-w-0">
        <button className="p-1.5 rounded-xl text-gray-500 hover:bg-gray-100 transition-colors lg:hidden" onClick={onMenuClick}>
          <Menu size={19} />
        </button>
        <div className="pr-4 border-r border-gray-100 lg:hidden">
          <span className="text-[15px] font-bold text-gray-900" style={{ fontFamily: "'Sora',sans-serif" }}>
            Place<span className="text-violet-600">Core</span>
          </span>
        </div>
        <nav className="flex items-center gap-1.5 text-sm min-w-0">
          <span className="text-gray-400 hidden md:inline">Student</span>
          <ChevronRight size={12} className="text-gray-300 hidden md:inline flex-shrink-0" />
          {activeTab === 'profile/edit' || activeTab === 'edit-profile' ? (
            <>
              <button 
                onClick={() => navigate('/student/profile')}
                className="text-gray-500 hover:text-violet-600 font-medium transition-colors cursor-pointer"
              >
                Profile
              </button>
              <ChevronRight size={12} className="text-gray-300 flex-shrink-0" />
              <span className="font-semibold text-gray-800 truncate">Edit Profile</span>
            </>
          ) : (
            <span className="font-semibold text-gray-800 truncate">{PAGE_LABELS[activeTab] || 'Dashboard'}</span>
          )}
        </nav>
      </div>
 
      {/* Right */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <button onClick={() => setSearchOpen(o => !o)}
          className="p-2 rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors">
          <Search size={16} />
        </button>
 
        <button className="relative p-2 rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors">
          <Bell size={16} />
          <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-violet-500 rounded-full ring-2 ring-white flex items-center justify-center text-[8px] font-bold text-white">3</span>
        </button>
 
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-violet-700 text-white text-xs font-bold flex items-center justify-center shadow-sm">
          {(user.full_name || user.email || 'S').charAt(0).toUpperCase()}
        </div>
 
        <button onClick={handleLogout}
          className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-red-500 hover:bg-red-50 px-3 py-2 rounded-xl transition-all">
          <LogOut size={14} /> Logout
        </button>
      </div>
    </header>
  );
};
 
export default StudentNavbar;