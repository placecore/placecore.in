import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, FileText, CheckCircle, Clock, ArrowRight, Loader2, Bell, GraduationCap, Calendar } from 'lucide-react';
import { getDrives, getMyApplications, getStudentProfile } from '../../services/studentService';

const fmt = (d) => {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
  catch { return d; }
};

const normalizeAppStatus = (status) => {
  const s = (status || '').trim().toUpperCase();
  if (!s || s === 'APPLIED' || s === 'PENDING') return 'Applied';
  if (s === 'SHORTLISTED') return 'Shortlisted';
  if (s === 'INTERVIEWED' || s === 'INTERVIEW') return 'Interview';
  if (s === 'SELECTED') return 'Selected';
  if (s === 'REJECTED') return 'Rejected';
  return status;
};

const StatusBadge = ({ status }) => {
  const normalized = status === 'Active' ? 'Open' : normalizeAppStatus(status || 'Applied');
  const map = {
    Applied:      'bg-blue-50 text-blue-700 border-blue-200',
    Shortlisted:  'bg-violet-50 text-violet-700 border-violet-200',
    Interview:    'bg-amber-50 text-amber-700 border-amber-200',
    Interviewing: 'bg-amber-50 text-amber-700 border-amber-200',
    Selected:     'bg-emerald-50 text-emerald-700 border-emerald-200',
    Rejected:     'bg-red-50 text-red-600 border-red-200',
    Open:         'bg-emerald-50 text-emerald-700 border-emerald-200',
    Closed:       'bg-red-50 text-red-600 border-red-200',
    Completed:    'bg-gray-50 text-gray-500 border-gray-200',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${map[normalized] || map.Applied}`}>
      {normalized}
    </span>
  );
};

const StudentDashboardHome = ({ setActiveTab: externalSetActiveTab }) => {
  const navigate = useNavigate();
  const setActiveTab = externalSetActiveTab || ((tab) => navigate(`/student/${tab}`));
  const [userProfile, setUserProfile] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user') || '{}'); } catch { return {}; }
  });

  const [drives,       setDrives]       = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading,      setLoading]      = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [dRes, aRes, pRes] = await Promise.allSettled([
          getDrives(),
          getMyApplications(),
          getStudentProfile(),
        ]);
        if (dRes.status === 'fulfilled') {
          const d = dRes.value;
          setDrives(Array.isArray(d) ? d : d?.drives ?? []);
        }
        if (aRes.status === 'fulfilled') {
          const a = aRes.value;
          setApplications(Array.isArray(a) ? a : a?.applications ?? []);
        }
        if (pRes.status === 'fulfilled') {
          const p = pRes.value?.profile || pRes.value?.data || pRes.value || {};
          if (p && typeof p === 'object' && Object.keys(p).length > 0) {
            setUserProfile(prev => {
              const updated = { ...prev, ...p };
              try { localStorage.setItem('user', JSON.stringify(updated)); } catch (e) {}
              return updated;
            });
          }
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);
 
  const stats = [
    { label: 'Open Drives',   value: drives.filter(d => ['Open', 'Active'].includes(d.calculated_status || d.status || 'Open')).length, icon: Briefcase,   bg: 'bg-violet-50', text: 'text-violet-600' },
    { label: 'Applied',       value: applications.length,                                                      icon: FileText,    bg: 'bg-blue-50',   text: 'text-blue-600'   },
    { label: 'Interviews',    value: applications.filter(a => normalizeAppStatus(a.status) === 'Interview').length, icon: Clock,       bg: 'bg-amber-50',  text: 'text-amber-600'  },
    { label: 'Selected',      value: applications.filter(a => normalizeAppStatus(a.status) === 'Selected').length,  icon: CheckCircle, bg: 'bg-emerald-50',text: 'text-emerald-600'},
  ];
 
  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-[11px] font-bold text-violet-500 uppercase tracking-widest mb-1.5">Student</p>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
            Welcome back, {userProfile?.full_name?.split(' ')[0] || 'Student'} 👋
          </h2>
          <p className="text-sm text-gray-400 mt-1">Here are the latest placement opportunities for you.</p>
        </div>
        <button onClick={() => setActiveTab('drives')}
          className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow-sm shadow-violet-200 hover:-translate-y-px">
          <Briefcase size={15} /> Browse Drives
        </button>
      </div>
 
      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, bg, text }) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-all duration-200">
            <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}>
              <Icon size={18} className={text} strokeWidth={1.8} />
            </div>
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">{label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {loading ? <Loader2 size={18} className="animate-spin text-gray-300 mt-1" /> : value}
            </p>
          </div>
        ))}
      </div>
 
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
 
          {/* Recent Drives */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 bg-violet-50 text-violet-600 rounded-lg flex items-center justify-center"><Briefcase size={14} /></div>
                <h3 className="text-sm font-semibold text-gray-800">Latest Drives</h3>
              </div>
              <button onClick={() => setActiveTab('drives')} className="text-xs font-semibold text-violet-600 hover:underline flex items-center gap-1">
                View All <ArrowRight size={12} />
              </button>
            </div>
            <div className="p-4 space-y-2">
              {loading ? (
                <div className="flex justify-center py-6"><Loader2 size={18} className="animate-spin text-gray-300" /></div>
              ) : drives.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-6">No drives available yet.</p>
              ) : drives.slice(0, 4).map(d => (
                <div key={d.id}
                  onClick={() => setActiveTab('drives')}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors border border-gray-50 cursor-pointer group">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-400 to-violet-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                    {(d.company_name || d.company || '?').charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 group-hover:text-violet-600 transition-colors">{d.company_name || d.company}</p>
                    <p className="text-[11px] text-gray-400">{d.job_role || d.role} · Min CGPA {d.min_cgpa ?? '—'}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div className="text-right hidden sm:block">
                      <p className="text-[11px] text-gray-400">Deadline</p>
                      <p className="text-[11px] font-semibold text-gray-700">{fmt(d.registration_deadline)}</p>
                    </div>
                    <StatusBadge status={d.calculated_status || d.status || 'Open'} />
                  </div>
                </div>
              ))}
            </div>
          </div>
 
          {/* My Applications */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center"><FileText size={14} /></div>
                <h3 className="text-sm font-semibold text-gray-800">My Applications</h3>
              </div>
              <button onClick={() => setActiveTab('applications')} className="text-xs font-semibold text-violet-600 hover:underline flex items-center gap-1">
                View All <ArrowRight size={12} />
              </button>
            </div>
            {loading ? (
              <div className="flex justify-center py-8"><Loader2 size={18} className="animate-spin text-gray-300" /></div>
            ) : applications.length === 0 ? (
              <div className="py-10 text-center">
                <FileText size={28} className="text-gray-200 mx-auto mb-2" />
                <p className="text-sm text-gray-400">You haven't applied to any drives yet.</p>
                <button onClick={() => setActiveTab('drives')} className="text-xs text-violet-600 font-semibold hover:underline mt-1">Browse Drives</button>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50/80 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                    <th className="px-5 py-3 text-left">Company</th>
                    <th className="px-4 py-3 text-left hidden sm:table-cell">Role</th>
                    <th className="px-4 py-3 text-left hidden md:table-cell">Applied</th>
                    <th className="px-4 py-3 text-left">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {applications.slice(0, 5).map((a, i) => (
                    <tr key={a.id || i} className="hover:bg-gray-50/60 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-400 to-violet-600 text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">
                            {(a.company_name || a.company || '?').charAt(0)}
                          </div>
                          <span className="font-medium text-gray-800 text-xs">{a.company_name || a.company || '—'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500 hidden sm:table-cell">{a.job_role || a.role || '—'}</td>
                      <td className="px-4 py-3 text-xs text-gray-400 hidden md:table-cell">{fmt(a.applied_at || a.appliedOn)}</td>
                      <td className="px-4 py-3"><StatusBadge status={a.status || 'Applied'} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
 
        {/* Right Panel */}
        <div className="space-y-5">
          {/* Profile Card */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-400 to-violet-600 text-white text-lg font-bold flex items-center justify-center">
                {(userProfile.full_name || userProfile.personal_email || userProfile.email || 'S').charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">{userProfile.full_name || 'Student'}</p>
                <p className="text-xs text-gray-400">{userProfile.personal_email || userProfile.email || ''}</p>
              </div>
            </div>
            <div className="space-y-2.5">
              {[
                { icon: GraduationCap, label: 'Branch',   value: (userProfile.branch === 'Other' ? userProfile.branch_other : userProfile.branch) || userProfile.branch || '—' },
                { icon: Calendar,     label: 'Batch',    value: userProfile.graduation_year || userProfile.passout_year || userProfile.eligible_batch || '—' },
                { icon: FileText,     label: 'Enroll No',value: userProfile.enrollment_number || userProfile.enrollment_no || '—' },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-2.5 text-xs">
                  <div className="w-7 h-7 bg-gray-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Icon size={13} className="text-gray-400" />
                  </div>
                  <span className="text-gray-400">{label}</span>
                  <span className="ml-auto font-semibold text-gray-700">{value}</span>
                </div>
              ))}
            </div>
            <button onClick={() => navigate('/student/profile/edit')}
              className="w-full mt-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
              Edit Profile
            </button>
          </div>
 
          {/* Quick Actions */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">Quick Actions</h3>
            <div className="space-y-1.5">
              {[
                { label: 'Browse Drives',    tab: 'drives',       bg: 'bg-violet-50', text: 'text-violet-600', icon: Briefcase   },
                { label: 'My Applications',  tab: 'applications', bg: 'bg-blue-50',   text: 'text-blue-600',   icon: FileText    },
                { label: 'Notices',          tab: 'notices',      bg: 'bg-amber-50',  text: 'text-amber-600',  icon: Bell        },
              ].map(({ label, tab, bg, text, icon: Icon }) => (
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
    </div>
  );
};
 
export default StudentDashboardHome;