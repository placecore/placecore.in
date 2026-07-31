import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Search, ChevronRight, Menu, X, LogOut, Building2, UserCog, AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { getColleges, getTPOs } from '../../services/adminService';
 
const PAGE_LABELS = {
  dashboard:       'Dashboard',
  colleges:        'Colleges',
  tpos:            'TPOs',
  drives:          'Placement Drives',
  students:        'Students',
  system:          'System',
  admin_hierarchy: 'Admin Hierarchy',
};
 
/* ── helpers ── */
const highlight = (text, query) => {
  if (!query) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <span className="bg-yellow-100 text-yellow-800 rounded px-0.5">{text.slice(idx, idx + query.length)}</span>
      {text.slice(idx + query.length)}
    </>
  );
};
 
const SANavbar = ({ activeTab, onMenuClick, onChangeTab }) => {
  const navigate = useNavigate();
 
  /* ── data ── */
  const [colleges, setColleges] = useState([]);
  const [tpos,     setTpos]     = useState([]);
 
  useEffect(() => {
    getColleges().then(d => setColleges(Array.isArray(d) ? d : [])).catch(() => {});
    getTPOs().then(d => setTpos(Array.isArray(d) ? d : [])).catch(() => {});
  }, []);
 
  /* ── search ── */
  const [searchOpen,    setSearchOpen]    = useState(false);
  const [searchQ,       setSearchQ]       = useState('');
  const searchRef = useRef(null);
 
  const searchResults = searchQ.trim().length < 2 ? [] : [
    ...colleges
      .filter(c =>
        (c.college_name || '').toLowerCase().includes(searchQ.toLowerCase()) ||
        (c.college_code || '').toLowerCase().includes(searchQ.toLowerCase()) ||
        (c.city  || '').toLowerCase().includes(searchQ.toLowerCase())
      )
      .slice(0, 4)
      .map(c => ({ type: 'college', label: c.college_name || c.name, sub: `${c.college_code || ''}${c.city ? ' · ' + c.city : ''}`, raw: c })),
    ...tpos
      .filter(t =>
        (t.full_name || '').toLowerCase().includes(searchQ.toLowerCase()) ||
        (t.email     || '').toLowerCase().includes(searchQ.toLowerCase())
      )
      .slice(0, 4)
      .map(t => ({ type: 'tpo', label: t.full_name || t.name, sub: t.email, raw: t })),
  ];
 
  // close search on outside click
  useEffect(() => {
    const handler = (e) => { if (searchRef.current && !searchRef.current.contains(e.target)) { setSearchOpen(false); setSearchQ(''); } };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);
 
  /* ── notifications ── */
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);
 
  // Build dynamic alerts from real data
  const notifications = [];
  const invitedTPOs = tpos.filter(t => (t.status || '').toLowerCase() === 'invited');
  if (invitedTPOs.length > 0)
    notifications.push({ id: 1, type: 'warning', icon: UserCog,    title: `${invitedTPOs.length} TPO${invitedTPOs.length > 1 ? 's' : ''} pending setup`, desc: 'Invited but have not completed registration.', tab: 'tpos' });
 
  const inactiveColleges = colleges.filter(c => (c.status || '').toLowerCase() === 'inactive');
  if (inactiveColleges.length > 0)
    notifications.push({ id: 2, type: 'error', icon: Building2,   title: `${inactiveColleges.length} college${inactiveColleges.length > 1 ? 's' : ''} inactive`, desc: 'These institutions are currently disabled.', tab: 'colleges' });
 
  if (colleges.length > 0)
    notifications.push({ id: 3, type: 'info',    icon: Building2,   title: `${colleges.length} colleges onboarded`, desc: 'All institutions are registered on PlaceCore.', tab: 'colleges' });
 
  if (tpos.length > 0)
    notifications.push({ id: 4, type: 'success', icon: UserCog,    title: `${tpos.length} TPO accounts active`, desc: 'Placement officers are set up across colleges.', tab: 'tpos' });
 
  if (notifications.length === 0)
    notifications.push({ id: 5, type: 'info', icon: Info, title: 'No alerts right now', desc: 'Everything looks good across the platform.', tab: null });
 
  const unreadCount = notifications.filter(n => n.type === 'warning' || n.type === 'error').length;
 
  // close notif on outside click
  useEffect(() => {
    const handler = (e) => { if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);
 
  const notifStyles = {
    warning: { bg: 'bg-amber-50',  icon: 'text-amber-500',  border: 'border-amber-100'  },
    error:   { bg: 'bg-red-50',    icon: 'text-red-500',    border: 'border-red-100'    },
    info:    { bg: 'bg-blue-50',   icon: 'text-blue-500',   border: 'border-blue-100'   },
    success: { bg: 'bg-emerald-50',icon: 'text-emerald-500',border: 'border-emerald-100'},
  };
 
  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-gray-100 px-5 py-3 flex items-center justify-between gap-4 flex-shrink-0">
 
      {/* Left */}
      <div className="flex items-center gap-3 min-w-0">
        <button className="p-1.5 rounded-xl text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors lg:hidden" onClick={onMenuClick}>
          <Menu size={19} />
        </button>
 
        {/* PlaceCore — mobile only */}
        <div className="pr-4 border-r border-gray-100 lg:hidden">
          <span className="text-[15px] font-bold tracking-tight text-gray-900" style={{ fontFamily: "'Sora',sans-serif", letterSpacing: '-0.03em' }}>
            Place<span className="text-blue-600">Core</span>
          </span>
        </div>
 
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-sm min-w-0">
          <span className="text-gray-400 hidden md:inline">Admin</span>
          <ChevronRight size={12} className="text-gray-300 hidden md:inline flex-shrink-0" />
          <span className="font-semibold text-gray-800 truncate">{PAGE_LABELS[activeTab] || 'Dashboard'}</span>
        </nav>
      </div>
 
      {/* Right */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
 
        {/* ── Search ── */}
        <div className="relative" ref={searchRef}>
          {searchOpen ? (
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  autoFocus
                  value={searchQ}
                  onChange={e => setSearchQ(e.target.value)}
                  placeholder="Search colleges, TPOs…"
                  className="w-56 pl-8 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 placeholder-gray-400 transition-all"
                />
              </div>
              <button onClick={() => { setSearchOpen(false); setSearchQ(''); }} className="p-1.5 text-gray-400 hover:text-gray-700 transition-colors">
                <X size={14} />
              </button>
            </div>
          ) : (
            <button onClick={() => setSearchOpen(true)} className="p-2 rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors">
              <Search size={16} />
            </button>
          )}
 
          {/* Search dropdown */}
          {searchOpen && searchQ.trim().length >= 2 && (
            <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
              {searchResults.length === 0 ? (
                <div className="px-4 py-6 text-center">
                  <p className="text-xs font-semibold text-gray-400">No results for "{searchQ}"</p>
                </div>
              ) : (
                <div>
                  {/* Group: Colleges */}
                  {searchResults.filter(r => r.type === 'college').length > 0 && (
                    <div>
                      <p className="px-4 pt-3 pb-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Colleges</p>
                      {searchResults.filter(r => r.type === 'college').map((r, i) => (
                        <button
                          key={i}
                          onClick={() => { onChangeTab('colleges'); setSearchOpen(false); setSearchQ(''); }}
                          className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors text-left"
                        >
                          <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs flex-shrink-0">
                            {(r.label || '?').charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-gray-800 truncate">{highlight(r.label, searchQ)}</p>
                            <p className="text-[10px] text-gray-400 truncate">{r.sub}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                  {/* Group: TPOs */}
                  {searchResults.filter(r => r.type === 'tpo').length > 0 && (
                    <div className="border-t border-gray-50">
                      <p className="px-4 pt-3 pb-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest">TPOs</p>
                      {searchResults.filter(r => r.type === 'tpo').map((r, i) => (
                        <button
                          key={i}
                          onClick={() => { onChangeTab('tpos'); setSearchOpen(false); setSearchQ(''); }}
                          className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors text-left"
                        >
                          <div className="w-7 h-7 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center font-bold text-xs flex-shrink-0">
                            {(r.label || '?').charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-gray-800 truncate">{highlight(r.label, searchQ)}</p>
                            <p className="text-[10px] text-gray-400 truncate">{r.sub}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="px-4 py-2 border-t border-gray-50 bg-gray-50/50">
                    <p className="text-[10px] text-gray-400">{searchResults.length} result{searchResults.length !== 1 ? 's' : ''} found</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
 
        {/* ── Notifications ── */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen(o => !o)}
            className="relative p-2 rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
          >
            <Bell size={16} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full ring-2 ring-white flex items-center justify-center text-[9px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>
 
          {/* Notifications dropdown */}
          {notifOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-gray-50 flex items-center justify-between">
                <h4 className="text-sm font-bold text-gray-800">Notifications</h4>
                {unreadCount > 0 && (
                  <span className="text-[10px] font-semibold text-red-500 bg-red-50 border border-red-100 px-2 py-0.5 rounded-lg">
                    {unreadCount} alert{unreadCount > 1 ? 's' : ''}
                  </span>
                )}
              </div>
              <div className="divide-y divide-gray-50 max-h-72 overflow-y-auto">
                {notifications.map(n => {
                  const style = notifStyles[n.type];
                  const Icon  = n.icon;
                  return (
                    <button
                      key={n.id}
                      onClick={() => { if (n.tab) { onChangeTab(n.tab); setNotifOpen(false); } }}
                      className={`w-full flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left ${n.tab ? 'cursor-pointer' : 'cursor-default'}`}
                    >
                      <div className={`p-1.5 rounded-lg ${style.bg} ${style.border} border flex-shrink-0 mt-0.5`}>
                        <Icon size={13} className={style.icon} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-gray-800">{n.title}</p>
                        <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">{n.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="px-4 py-2.5 border-t border-gray-50 bg-gray-50/50">
                <p className="text-[10px] text-gray-400">Updates based on live platform data</p>
              </div>
            </div>
          )}
        </div>
 
        {/* Avatar */}
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 text-white text-xs font-bold flex items-center justify-center shadow-sm cursor-pointer hover:opacity-90 transition-opacity">
          SA
        </div>
 
        {/* Logout */}
        <button
          onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('user'); navigate('/superadmin/login'); }}
          className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-red-500 hover:bg-red-50 px-3 py-2 rounded-xl transition-all"
        >
          <LogOut size={14} /> Logout
        </button>
      </div>
    </header>
  );
};
 
export default SANavbar;