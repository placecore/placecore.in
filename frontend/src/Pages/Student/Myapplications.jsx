import React, { useState, useEffect } from 'react';
import { FileText, Search, Loader2, CheckCircle, XCircle, Clock, Eye } from 'lucide-react';
import { getMyApplications } from '../../services/studentService';
 
const fmt = (d) => {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
  catch { return d; }
};
 
const normalizeAppStatus = (status) => {
  const s = (status || '').trim().toUpperCase();
  if (!s || s === 'APPLIED' || s === 'PENDING') return 'Applied';
  if (s === 'REDIRECTED TO COMPANY PORTAL') return 'Redirected to Company Portal';
  if (s === 'SHORTLISTED') return 'Shortlisted';
  if (s === 'INTERVIEWED' || s === 'INTERVIEW') return 'Interview';
  if (s === 'SELECTED') return 'Selected';
  if (s === 'REJECTED') return 'Rejected';
  return status;
};

const StatusBadge = ({ status }) => {
  const normalized = normalizeAppStatus(status);
  const map = {
    'Applied':                       { cls: 'bg-blue-50 text-blue-700 border-blue-200',         dot: 'bg-blue-500'               },
    'Redirected to Company Portal': { cls: 'bg-violet-50 text-violet-700 border-violet-200',   dot: 'bg-violet-500 animate-pulse'},
    'Shortlisted':                   { cls: 'bg-purple-50 text-purple-700 border-purple-200', dot: 'bg-purple-500'             },
    'Interview':                     { cls: 'bg-amber-50 text-amber-700 border-amber-200',      dot: 'bg-amber-500 animate-pulse'},
    'Selected':                      { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',dot: 'bg-emerald-500'            },
    'Rejected':                      { cls: 'bg-red-50 text-red-700 border-red-200',            dot: 'bg-red-500'                },
  };
  const { cls, dot } = map[normalized] || map.Applied;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {normalized}
    </span>
  );
};
 
const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');
  const [search,       setSearch]       = useState('');
  const [filter,       setFilter]       = useState('All');
 
  useEffect(() => {
    getMyApplications()
      .then(res => setApplications(Array.isArray(res) ? res : res?.applications ?? []))
      .catch(err => {
        setError(err?.response?.data?.message || 'Failed to load your applications.');
        setApplications([]);
      })
      .finally(() => setLoading(false));
  }, []);
 
  const FILTERS = ['All', 'Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];
 
  const filtered = applications.filter(a => {
    const q = search.toLowerCase();
    const st = normalizeAppStatus(a.status);
    return (
      ((a.company_name || a.company || '').toLowerCase().includes(q) ||
       (a.job_role || a.role || '').toLowerCase().includes(q)) &&
      (filter === 'All' || st === filter)
    );
  });
 
  const count = (key) => key === 'All'
    ? applications.length
    : applications.filter(a => normalizeAppStatus(a.status) === key).length;
 
  const SUMMARY = [
    { label: 'Total',       key: 'All',         icon: FileText,    bg: 'bg-blue-50',    text: 'text-blue-600'    },
    { label: 'Shortlisted', key: 'Shortlisted',  icon: Eye,         bg: 'bg-violet-50',  text: 'text-violet-600'  },
    { label: 'Interviews',  key: 'Interview',    icon: Clock,       bg: 'bg-amber-50',   text: 'text-amber-600'   },
    { label: 'Selected',    key: 'Selected',     icon: CheckCircle, bg: 'bg-emerald-50', text: 'text-emerald-600' },
    { label: 'Rejected',    key: 'Rejected',     icon: XCircle,     bg: 'bg-red-50',     text: 'text-red-500'     },
  ];
 
  return (
    <div className="space-y-6 pb-10">
      <div>
        <p className="text-[11px] font-bold text-violet-500 uppercase tracking-widest mb-1.5">Student</p>
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">My Applications</h2>
        <p className="text-sm text-gray-400 mt-1">Track your placement application status.</p>
      </div>
 
      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        {SUMMARY.map(({ label, key, icon: Icon, bg, text }) => (
          <button key={key} onClick={() => setFilter(key)}
            className={`bg-white rounded-2xl border p-4 text-left transition-all hover:shadow-md ${
              filter === key ? 'border-violet-300 shadow-sm shadow-violet-100' : 'border-gray-100'
            }`}>
            <div className={`w-9 h-9 ${bg} rounded-xl flex items-center justify-center mb-3`}>
              <Icon size={16} className={text} strokeWidth={1.8} />
            </div>
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">{label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{loading ? '—' : count(key)}</p>
          </button>
        ))}
      </div>
 
      {/* Filters + Search */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                filter === f ? 'bg-violet-600 text-white' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
              }`}>{f}</button>
          ))}
        </div>
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search company…"
            className="w-48 pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-400/30 focus:border-violet-400 placeholder-gray-400" />
        </div>
      </div>
 
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">{error}</div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-violet-50 text-violet-600 rounded-lg flex items-center justify-center"><FileText size={14} /></div>
            <h3 className="text-sm font-semibold text-gray-800">Applications</h3>
          </div>
          <span className="text-xs text-gray-400">{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
        </div>
 
        {loading ? (
          <div className="flex justify-center py-16"><Loader2 size={18} className="animate-spin text-gray-300" /></div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <FileText size={28} className="text-gray-200 mx-auto mb-3" />
            <p className="text-sm text-gray-400">No applications found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50/80 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                  <th className="px-5 py-3 text-left">Company</th>
                  <th className="px-4 py-3 text-left hidden sm:table-cell">Role</th>
                  <th className="px-4 py-3 text-left hidden md:table-cell">Applied On</th>
                  <th className="px-4 py-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((a, i) => (
                  <tr key={a.id || i} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-400 to-violet-600 text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0">
                          {(a.company_name || a.company || '?').charAt(0)}
                        </div>
                        <span className="font-semibold text-gray-800 text-xs">{a.company_name || a.company || '—'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-gray-500 hidden sm:table-cell">{a.job_role || a.role || '—'}</td>
                    <td className="px-4 py-3.5 text-xs text-gray-400 hidden md:table-cell">{fmt(a.applied_at || a.appliedOn)}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge 
                        status={
                          (a.placement_drives?.registration_link || a.drives?.registration_link) && normalizeAppStatus(a.status) === 'Applied'
                            ? 'Redirected to Company Portal'
                            : normalizeAppStatus(a.status)
                        } 
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
 
export default MyApplications;