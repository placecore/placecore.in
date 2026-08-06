import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getColleges, getTPOs, getDashboardStats } from '../../services/adminService';
import {
  Users, Building2, GraduationCap, Activity, Plus, List,
  CheckCircle2, Clock, Globe, Trash2, Shield,
  TrendingUp, TrendingDown, Search, MoreVertical,
  Eye, Ban, ChevronRight, Zap, UserCog
} from 'lucide-react';

/* ── Skeleton ── */
const Skeleton = ({ className = '' }) => (
  <div className={`bg-gray-100 rounded-lg animate-pulse ${className}`} />
);

/* ── Badge ── */
const Badge = ({ status }) => {
  const styles = {
    Active:   'bg-emerald-50 text-emerald-700 border border-emerald-200',
    Inactive: 'bg-gray-100 text-gray-500 border border-gray-200',
    Invited:  'bg-amber-50 text-amber-700 border border-amber-200',
  };
  const dot = {
    Active:   'bg-emerald-500 animate-pulse',
    Inactive: 'bg-gray-400',
    Invited:  'bg-amber-500',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${styles[status] || styles.Inactive}`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dot[status] || 'bg-gray-400'}`} />
      {status}
    </span>
  );
};

/* ── Stat Card ── */
const ACCENT = {
  blue:   { iconBg: 'bg-blue-50',   iconTxt: 'text-blue-600',   border: 'border-blue-100',   hover: 'hover:shadow-blue-100'   },
  teal:   { iconBg: 'bg-teal-50',   iconTxt: 'text-teal-600',   border: 'border-teal-100',   hover: 'hover:shadow-teal-100'   },
  violet: { iconBg: 'bg-violet-50', iconTxt: 'text-violet-600', border: 'border-violet-100', hover: 'hover:shadow-violet-100' },
  amber:  { iconBg: 'bg-amber-50',  iconTxt: 'text-amber-600',  border: 'border-amber-100',  hover: 'hover:shadow-amber-100'  },
};

const StatCard = ({ title, value, sub, icon: Icon, accent = 'blue', trend, trendVal, loading }) => {
  const c = ACCENT[accent];
  if (loading) return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
      <div className="flex justify-between items-start">
        <Skeleton className="w-10 h-10 rounded-xl" />
        <Skeleton className="w-20 h-5 rounded-lg" />
      </div>
      <Skeleton className="w-16 h-8 rounded-lg" />
      <Skeleton className="w-32 h-3 rounded" />
    </div>
  );
  return (
    <div className={`bg-white rounded-2xl border ${c.border} p-5 flex flex-col gap-3 hover:shadow-lg ${c.hover} transition-all duration-300 cursor-default`}>
      <div className="flex items-start justify-between">
        <div className={`${c.iconBg} ${c.iconTxt} p-2.5 rounded-xl`}>
          <Icon size={18} strokeWidth={2} />
        </div>
      </div>
      <div>
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-gray-900 leading-none tracking-tight">{value}</h3>
      </div>
      <p className="text-[11px] text-gray-400 leading-relaxed">{sub}</p>
    </div>
  );
};

/* ── Search Input ── */
const SearchInput = ({ value, onChange, placeholder }) => (
  <div className="relative">
    <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
    <input
      value={value} onChange={e => onChange(e.target.value)}
      placeholder={placeholder || 'Search…'}
      className="w-full pl-8 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 placeholder-gray-400 transition-all"
    />
  </div>
);

/* ── Kebab Menu ── */
const KebabMenu = ({ actions }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef();
  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);
  return (
    <div className="relative inline-block" ref={ref}>
      <button onClick={() => setOpen(o => !o)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-300 hover:text-gray-600 transition-colors">
        <MoreVertical size={14} />
      </button>
      {open && (
        <div className="absolute right-0 top-8 z-50 bg-white border border-gray-100 rounded-xl shadow-xl py-1.5 min-w-[148px]">
          {actions.map(({ label, icon: Icon, danger, onClick }) => (
            <button key={label} onClick={() => { onClick?.(); setOpen(false); }}
              className={`w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium hover:bg-gray-50 transition-colors ${danger ? 'text-red-500 hover:bg-red-50' : 'text-gray-600'}`}>
              <Icon size={13} /> {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/* ── Empty State ── */
const EmptyState = ({ icon: Icon, message }) => (
  <div className="py-14 flex flex-col items-center gap-3 text-center">
    <div className="w-12 h-12 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-center">
      <Icon size={22} className="text-gray-300" />
    </div>
    <p className="text-sm font-semibold text-gray-400">{message}</p>
  </div>
);

/* ── Dashboard ── */
const SADashboard = ({ changeTab: externalChangeTab }) => {
  const navigate = useNavigate();
  const changeTab = externalChangeTab || ((tab) => navigate(`/superadmin/${tab}`));
  const [data,      setData]      = useState({ colleges: [], tpos: [], totalStudents: 0 });
  const [loading,   setLoading]   = useState(true);
  const [colSearch, setColSearch] = useState('');
  const [tpoSearch, setTpoSearch] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const stats = await getDashboardStats();
        setData({
          colleges: stats.colleges || [],
          tpos: stats.tpos || [],
          totalStudents: stats.totalStudents || 0
        });
      } catch (e) {
        console.error("Dashboard stats load fallback:", e);
        try {
          const [c, t, s] = await Promise.all([
            getColleges().catch(() => []), 
            getTPOs().catch(() => []),
            getStudents().catch(() => [])
          ]);
          const studentList = Array.isArray(s) ? s : (s?.data || s?.students || []);
          setData({ 
            colleges: Array.isArray(c) ? c : (c?.colleges || c?.data || []), 
            tpos: Array.isArray(t) ? t : (t?.tpos || t?.data || []), 
            totalStudents: studentList.length 
          });
        } catch (err) {
          console.error(err);
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filteredColleges = data.colleges.filter(c =>
    (c.college_name || c.name || '').toLowerCase().includes(colSearch.toLowerCase()) ||
    (c.college_code || '').toLowerCase().includes(colSearch.toLowerCase())
  );
  const filteredTPOs = data.tpos.filter(t =>
    (t.name || t.full_name || '').toLowerCase().includes(tpoSearch.toLowerCase()) ||
    (t.email || '').toLowerCase().includes(tpoSearch.toLowerCase())
  );

  // Colleges with at least 1 assigned TPO or Active status
  const activeColleges = data.colleges.filter(c => {
    const tpoCount = data.tpos.filter(t => t.college_id === c.id).length;
    return tpoCount > 0 || c.status === 'Active';
  }).length;

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-[11px] font-bold text-blue-500 uppercase tracking-widest mb-1.5">Super Admin</p>
          <h2 className="text-3xl font-bold text-gray-900 tracking-tight leading-tight">Platform Overview</h2>
          <p className="text-sm text-gray-400 mt-1">Monitor and manage all institutions from one place.</p>
        </div>
        <div className="flex items-center gap-2 bg-white border border-emerald-200 text-emerald-700 rounded-xl px-4 py-2.5 text-xs font-semibold shadow-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          All systems operational
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard loading={loading} title="Total Colleges"  value={data.colleges.length} sub="Onboarded institutions"    icon={Building2}     accent="blue"   />
        <StatCard loading={loading} title="Total TPOs"      value={data.tpos.length}     sub="Active officer accounts"  icon={UserCog}       accent="teal"   />
        <StatCard loading={loading} title="Total Students"  value={data.totalStudents ? data.totalStudents.toLocaleString() : '0'} sub="Across all colleges" icon={GraduationCap} accent="violet"  />
        <StatCard loading={loading} title="Active Colleges" value={activeColleges}        sub="At least 1 TPO assigned"  icon={Activity}      accent="amber" />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Quick Actions</p>
        <div className="flex flex-wrap gap-2.5">
          <button onClick={() => changeTab('colleges')} className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow-sm shadow-blue-200 hover:-translate-y-px">
            <Plus size={15} /> Add New College
          </button>
          <button onClick={() => changeTab('tpos')} className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow-sm shadow-teal-200 hover:-translate-y-px">
            <Users size={15} /> Create TPO Account
          </button>
          <button onClick={() => changeTab('colleges')} className="inline-flex items-center gap-2 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 text-sm font-semibold px-5 py-2.5 rounded-xl transition-all">
            <List size={15} /> View All Colleges
          </button>
        </div>
      </div>

      {/* Tables + Right panel */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        <div className="xl:col-span-2 space-y-5">

          {/* Colleges table */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center"><Building2 size={14} /></div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-800">College Management</h3>
                  <p className="text-[11px] text-gray-400">Showing {filteredColleges.length} of {data.colleges.length}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-44"><SearchInput value={colSearch} onChange={setColSearch} placeholder="Search colleges…" /></div>
                <button onClick={() => changeTab('colleges')} className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-xl transition-colors">
                  <Plus size={12} /> Add New
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              {loading ? (
                <div className="p-5 space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
              ) : filteredColleges.length === 0 ? (
                <EmptyState icon={Building2} message="No colleges match your search" />
              ) : (
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="bg-gray-50/80 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                      <th className="px-5 py-3">College</th>
                      <th className="px-4 py-3 text-center">TPOs</th>
                      <th className="px-4 py-3 text-center">Status</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredColleges.slice(0, 5).map((col, idx) => {
                      const collegeTpoCount = data.tpos.filter(t => t.college_id === col.id).length;
                      return (
                        <tr key={col.id || idx} className="hover:bg-gray-50/60 transition-colors">
                          <td className="px-5 py-4">
                            <p className="font-semibold text-gray-800 text-sm">{col.college_name || col.name}</p>
                            <span className="inline-block mt-0.5 text-[10px] font-mono font-bold text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-md leading-none">{col.college_code}</span>
                          </td>
                          <td className="px-4 py-4 text-center font-bold text-blue-600 text-sm">{collegeTpoCount}</td>
                          <td className="px-4 py-4 text-center"><Badge status={col.status === 'Inactive' ? 'Inactive' : 'Active'} /></td>
                          <td className="px-5 py-4 text-right">
                            <KebabMenu actions={[
                              { label: 'View Details', icon: Eye,  onClick: () => changeTab('colleges') },
                              { label: 'Disable',      icon: Ban,  danger: true, onClick: () => {} },
                            ]} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
            <div className="px-5 py-3 border-t border-gray-50 bg-gray-50/40 flex items-center justify-between">
              <p className="text-[11px] text-gray-400">{filteredColleges.length} record{filteredColleges.length !== 1 ? 's' : ''}</p>
              <button onClick={() => changeTab('colleges')} className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1">View all <ChevronRight size={12} /></button>
            </div>
          </div>

          {/* TPOs table */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 bg-teal-50 text-teal-600 rounded-lg flex items-center justify-center"><UserCog size={14} /></div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-800">TPO Management</h3>
                  <p className="text-[11px] text-gray-400">Showing {filteredTPOs.length} of {data.tpos.length}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-44"><SearchInput value={tpoSearch} onChange={setTpoSearch} placeholder="Search TPOs…" /></div>
                <button onClick={() => changeTab('tpos')} className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-600 bg-teal-50 hover:bg-teal-100 px-3 py-2 rounded-xl transition-colors">
                  <Plus size={12} /> Invite
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              {loading ? (
                <div className="p-5 space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
              ) : filteredTPOs.length === 0 ? (
                <EmptyState icon={UserCog} message="No TPOs match your search" />
              ) : (
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="bg-gray-50/80 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                      <th className="px-5 py-3">Name</th>
                      <th className="px-4 py-3">College</th>
                      <th className="px-4 py-3 text-center">Status</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredTPOs.slice(0, 4).map((tpo, idx) => {
                      const tpoName = tpo.full_name || tpo.name || 'TPO User';
                      const collegeName = tpo.colleges?.college_name || tpo.college_name || (data.colleges.find(c => c.id === tpo.college_id)?.college_name) || 'N/A';
                      return (
                        <tr key={tpo.id || idx} className="hover:bg-gray-50/60 transition-colors">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                                {tpoName.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="font-semibold text-gray-800 text-sm leading-tight">{tpoName}</p>
                                <p className="text-[11px] text-gray-400 mt-0.5">{tpo.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-xs text-gray-500 font-medium">{collegeName}</td>
                          <td className="px-4 py-4 text-center"><Badge status={tpo.status || 'Invited'} /></td>
                          <td className="px-5 py-4 text-right">
                            <KebabMenu actions={[
                              { label: 'View Profile', icon: Eye,    onClick: () => changeTab('tpos') },
                              { label: 'Remove',       icon: Trash2, danger: true, onClick: () => {} },
                            ]} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
            <div className="px-5 py-3 border-t border-gray-50 bg-gray-50/40 flex items-center justify-between">
              <p className="text-[11px] text-gray-400">{filteredTPOs.length} record{filteredTPOs.length !== 1 ? 's' : ''}</p>
              <button onClick={() => changeTab('tpos')} className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1">View all <ChevronRight size={12} /></button>
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div className="space-y-4">

          {/* System Status */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-2">
              <div className="w-7 h-7 bg-gray-50 text-gray-500 rounded-lg flex items-center justify-center"><Activity size={14} /></div>
              <h3 className="text-sm font-semibold text-gray-800">System Status</h3>
            </div>
            <div className="p-5 space-y-3.5">
              {[
                { label: 'Backend API',     value: 'Online',      status: 'Active', icon: CheckCircle2, ic: 'text-emerald-500 bg-emerald-50' },
                { label: 'Auth Service',    value: 'Online',      status: 'Active', icon: Shield,       ic: 'text-emerald-500 bg-emerald-50' },
                { label: 'Last Deployment', value: '4 hours ago', status: null,     icon: Clock,        ic: 'text-blue-500 bg-blue-50'       },
                { label: 'Environment',     value: 'Staging',     status: null,     icon: Globe,        ic: 'text-orange-500 bg-orange-50'   },
              ].map(({ label, value, status, icon: Icon, ic }) => (
                <div key={label} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-1.5 rounded-lg ${ic}`}><Icon size={13} /></div>
                    <span className="text-xs text-gray-600 font-medium">{label}</span>
                  </div>
                  {status ? <Badge status={status} /> : (
                    <span className={`text-[11px] font-semibold ${value === 'Staging' ? 'text-orange-500 bg-orange-50 border border-orange-200 px-2.5 py-1 rounded-lg' : 'text-gray-400'}`}>{value}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SADashboard;