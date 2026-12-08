import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Users, Briefcase, CheckCircle, Clock, Bell, User, ArrowRight, Loader2 } from 'lucide-react';
import TPONavbar         from './TPONavbar';
import TPOSidebar        from './TPOSidebar';
import StudentLists      from './students/StudentLists';
import DriveList         from './drives/DriveList';
import TrackApplications from './applications/TrackApplications';
import Reports           from './Reports';
import TPONotices        from './TPONotices';
import TPOProfile        from './TPOProfile';
import { getDrives, getStudents } from '../../services/tpoService';

export { StudentLists, DriveList, TrackApplications, Reports, TPONotices, TPOProfile };

export const DashboardHome = ({ setActiveTab: externalSetActiveTab, setSelectedDrive }) => {
  const navigate = useNavigate();
  const setActiveTab = externalSetActiveTab || ((tab) => navigate(`/tpo/${tab}`));
  let user = {};
  try { user = JSON.parse(localStorage.getItem('user') || '{}'); } catch { user = {}; }
 
  const [stats,       setStats]       = useState({ students: 0, placed: 0, drives: 0, pending: 0 });
  const [recentDrives, setRecentDrives] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
 
  useEffect(() => {
    const load = async () => {
      setLoadingStats(true);
      try {
        const [drivesRes, studentsRes] = await Promise.all([
          getDrives().catch(() => ({ drives: [] })),
          getStudents().catch(() => []),
        ]);
 
        const drives   = drivesRes?.drives ?? (Array.isArray(drivesRes) ? drivesRes : []);
        const students = Array.isArray(studentsRes) ? studentsRes : (studentsRes?.data ?? []);

        const getDriveSt = (d) => (d.calculated_status || d.status || 'Active').toUpperCase();

        const activeDrives = drives.filter(d => {
          const st = getDriveSt(d);
          return st === 'OPEN' || st === 'ACTIVE' || st === 'INTERVIEWING';
        });
        const openDrives = drives.filter(d => {
          const st = getDriveSt(d);
          return st === 'OPEN' || st === 'ACTIVE';
        });
        const placed = students.filter(s => (s.placement_status || s.status || '').toUpperCase() === 'PLACED').length;

        setStats({
          students: students.length,
          placed,
          drives:   activeDrives.length,
          pending:  openDrives.length,
        });
        setRecentDrives(drives.slice(0, 5));
      } catch (e) {
        console.error('Dashboard load error:', e);
      } finally {
        setLoadingStats(false);
      }
    };
    load();
  }, []);

  const STATS = [
    { label: 'Total Students',  value: loadingStats ? '…' : stats.students.toString(), icon: Users,       bg: 'bg-violet-50',  text: 'text-violet-600'  },
    { label: 'Placed Students', value: loadingStats ? '…' : stats.placed.toString(),   icon: CheckCircle, bg: 'bg-emerald-50', text: 'text-emerald-600' },
    { label: 'Active Drives',   value: loadingStats ? '…' : stats.drives.toString(),   icon: Briefcase,   bg: 'bg-teal-50',    text: 'text-teal-600'    },
    { label: 'Open Drives',     value: loadingStats ? '…' : stats.pending.toString(),  icon: Clock,       bg: 'bg-amber-50',   text: 'text-amber-600'   },
  ];

  const statusCls = (status) => {
    const st = (status || '').toUpperCase();
    if (st === 'OPEN' || st === 'ACTIVE') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (st === 'INTERVIEWING') return 'bg-amber-50 text-amber-700 border-amber-200';
    if (st === 'CLOSED') return 'bg-red-50 text-red-600 border-red-200';
    if (st === 'COMPLETED') return 'bg-gray-50 text-gray-500 border-gray-200';
    return 'bg-blue-50 text-blue-700 border-blue-200';
  };
 
  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-[11px] font-bold text-teal-500 uppercase tracking-widest mb-1.5">TPO</p>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
            Welcome back, {user?.full_name?.split(' ')[0] || 'Officer'}
          </h2>
          <p className="text-sm text-gray-400 mt-1">Here's what's happening with placements today.</p>
        </div>
        <button onClick={() => setActiveTab('drives')}
          className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow-sm shadow-teal-200 hover:-translate-y-px">
          <Briefcase size={15} /> Post New Drive
        </button>
      </div>
 
      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {STATS.map(({ label, value, icon: Icon, bg, text }) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-all duration-200">
            <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}>
              <Icon size={18} className={text} strokeWidth={1.8} />
            </div>
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">{label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {loadingStats ? <Loader2 size={18} className="animate-spin text-gray-300 mt-1" /> : value}
            </p>
          </div>
        ))}
      </div>
 
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
 
          {/* Active Drives */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 bg-teal-50 text-teal-600 rounded-lg flex items-center justify-center"><Briefcase size={14} /></div>
                <h3 className="text-sm font-semibold text-gray-800">Recent Placement Drives</h3>
              </div>
              <button onClick={() => setActiveTab('drives')} className="text-xs font-semibold text-teal-600 hover:underline">View All</button>
            </div>
            <div className="p-4 space-y-2">
              {loadingStats ? (
                <div className="flex justify-center py-6"><Loader2 size={18} className="animate-spin text-gray-300" /></div>
              ) : recentDrives.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-6">No drives yet. <button onClick={() => setActiveTab('drives')} className="text-teal-600 font-semibold hover:underline">Post one now</button></p>
              ) : recentDrives.map(d => (
                <div key={d.id}
                  onClick={() => { setSelectedDrive?.(d); setActiveTab('applications'); }}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors border border-gray-50 cursor-pointer">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                    {(d.company_name || d.company || '?').charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800">{d.company_name || d.company}</p>
                    <p className="text-[11px] text-gray-400">{d.job_role || d.role} · CGPA {d.min_cgpa ?? '—'}</p>
                  </div>
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${statusCls(d.calculated_status || d.status || 'Open')}`}>{d.calculated_status === 'Active' ? 'Open' : (d.calculated_status || d.status || 'Open')}</span>
                </div>
              ))}
            </div>
          </div>
 
          {/* Recent Students */}
          <RecentStudents setActiveTab={setActiveTab} />
        </div>
 
        {/* Quick Actions */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 h-fit">
          <h3 className="text-sm font-semibold text-gray-800 mb-4">Quick Actions</h3>
          <div className="space-y-1.5">
            {[
              { label: 'Add Student', tab: 'students',     icon: Users,    bg: 'bg-violet-50', text: 'text-violet-600' },
              { label: 'Post Drive',  tab: 'drives',       icon: Briefcase,bg: 'bg-teal-50',   text: 'text-teal-600'  },
              { label: 'Send Notice', tab: 'notices',      icon: Bell,     bg: 'bg-amber-50',  text: 'text-amber-600' },
              { label: 'My Profile',  tab: 'profile',      icon: User,     bg: 'bg-gray-50',   text: 'text-gray-600'  },
            ].map(({ label, tab, icon: Icon, bg, text }) => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors text-left group">
                <div className={`w-8 h-8 ${bg} rounded-lg flex items-center justify-center flex-shrink-0`}>
                  <Icon size={14} className={text} />
                </div>
                <span className="text-sm font-medium text-gray-700">{label}</span>
                <ArrowRight size={13} className="ml-auto text-gray-300 group-hover:text-gray-400 transition-colors" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
 
// Separate component to load recent students
const RecentStudents = ({ setActiveTab: externalSetActiveTab }) => {
  const navigate = useNavigate();
  const setActiveTab = externalSetActiveTab || ((tab) => navigate(`/tpo/${tab}`));
  const [students, setStudents] = useState([]);
  const [loading,  setLoading]  = useState(true);
 
  useEffect(() => {
    getStudents()
      .then(res => setStudents((Array.isArray(res) ? res : res?.data ?? []).slice(0, 3)))
      .catch(() => setStudents([]))
      .finally(() => setLoading(false));
  }, []);
 
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-violet-50 text-violet-600 rounded-lg flex items-center justify-center"><Users size={14} /></div>
          <h3 className="text-sm font-semibold text-gray-800">Recent Students</h3>
        </div>
        <button onClick={() => setActiveTab('students')} className="text-xs font-semibold text-teal-600 hover:underline">View All</button>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50/80 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
            <th className="px-5 py-3 text-left">Student</th>
            <th className="px-4 py-3 text-left">Enroll No.</th>
            <th className="px-4 py-3 text-left">Year</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {loading ? (
            <tr><td colSpan={3} className="text-center py-6"><Loader2 size={16} className="animate-spin text-gray-300 mx-auto" /></td></tr>
          ) : students.length === 0 ? (
            <tr><td colSpan={3} className="text-center py-6 text-xs text-gray-400">No students yet</td></tr>
          ) : students.map((s, i) => (
            <tr key={s.id || i} className="hover:bg-gray-50/60 transition-colors">
              <td className="px-5 py-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-teal-400 to-teal-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {(s.full_name || s.email || '?').charAt(0).toUpperCase()}
                  </div>
                  <span className="font-medium text-gray-800 text-xs">{s.full_name || s.email || '—'}</span>
                </div>
              </td>
              <td className="px-4 py-3 text-xs text-gray-500">{s.enrollment_number || '—'}</td>
              <td className="px-4 py-3 text-xs text-gray-500">{s.graduation_year || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
 
const TPODashboard = ({ children }) => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const tpoMatch = location.pathname.match(/\/tpo\/?(.*)$/);
  const activeTab = (tpoMatch && tpoMatch[1]) ? tpoMatch[1] : 'dashboard';

  return (
    <div className="flex h-screen bg-[#f3f5f8] overflow-hidden font-sans text-gray-900">
      <TPOSidebar
        activeTab={activeTab}
        isOpen={sidebarOpen} closeSidebar={() => setSidebarOpen(false)}
      />
      <div className="flex flex-col flex-1 min-w-0 lg:ml-[228px]">
        <TPONavbar activeTab={activeTab} onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto p-6">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
};
 
export default TPODashboard;
 