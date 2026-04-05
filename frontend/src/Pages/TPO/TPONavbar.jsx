import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Bell, Search, ChevronRight, X, LogOut } from 'lucide-react';

const PAGE_LABELS = {
  dashboard: 'Dashboard', students: 'Students', drives: 'Placement Drives',
  applications: 'Applications', notices: 'Notice Board', profile: 'My Profile',
};

const TPONavbar = ({ activeTab, onMenuClick }) => {
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ,    setSearchQ]    = useState('');
  const searchRef = useRef(null);
  let user = {};
  try { user = JSON.parse(localStorage.getItem('user') || '{}'); } catch { user = {}; }

  useEffect(() => {
    const handler = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false); setSearchQ('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/tpo/login');
  };

  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-gray-100 px-5 py-3 flex items-center justify-between gap-4 flex-shrink-0">
      {/* Left */}
      <div className="flex items-center gap-3 min-w-0">
        <button className="p-1.5 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors lg:hidden" onClick={onMenuClick}>
          <Menu size={19} />
        </button>
        {/* PlaceCore wordmark mobile */}
        <div className="pr-4 border-r border-gray-100 lg:hidden">
          <span className="text-[15px] font-bold tracking-tight text-gray-900" style={{ fontFamily: "'Sora',sans-serif", letterSpacing: '-0.03em' }}>
            Place<span className="text-teal-600">Core</span>
          </span>
        </div>
        <nav className="flex items-center gap-1.5 text-sm min-w-0">
          <span className="text-gray-400 hidden md:inline">TPO</span>
          <ChevronRight size={12} className="text-gray-300 hidden md:inline flex-shrink-0" />
          <span className="font-semibold text-gray-800 truncate">{PAGE_LABELS[activeTab] || 'Dashboard'}</span>
        </nav>
      </div>

      {/* Right */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        {/* Search */}
        <div className="relative" ref={searchRef}>
          {searchOpen ? (
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input autoFocus value={searchQ} onChange={e => setSearchQ(e.target.value)}
                  placeholder="Search students…"
                  className="w-52 pl-8 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400/30 focus:border-teal-400 placeholder-gray-400 transition-all" />
              </div>
              <button onClick={() => { setSearchOpen(false); setSearchQ(''); }} className="p-1.5 text-gray-400 hover:text-gray-700">
                <X size={14} />
              </button>
            </div>
          ) : (
            <button onClick={() => setSearchOpen(true)} className="p-2 rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors">
              <Search size={16} />
            </button>
          )}
        </div>

        {/* Bell */}
        <button className="relative p-2 rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors">
          <Bell size={16} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
        </button>

        {/* Avatar */}
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 text-white text-xs font-bold flex items-center justify-center shadow-sm">
          {(user?.full_name || 'T').charAt(0).toUpperCase()}
        </div>

        {/* Logout */}
        <button onClick={handleLogout}
          className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-red-500 hover:bg-red-50 px-3 py-2 rounded-xl transition-all">
          <LogOut size={14} /> Logout
        </button>
      </div>
    </header>
  );
};

export default TPONavbar;