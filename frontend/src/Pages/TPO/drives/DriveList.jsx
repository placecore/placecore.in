import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Calendar, GraduationCap, Briefcase, Trash2, Loader2, ExternalLink, Edit2 } from 'lucide-react';
import { getDrives, deleteDrive } from '../../../services/tpoService';
import CreateDrive from './CreateDrive';
 
const formatDate = (d) => {
  if (!d || d === '—') return '—';
  try { return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
  catch { return d; }
};
 
const StatusBadge = ({ status }) => {
  const normalized = status === 'Active' ? 'Open' : status;
  const map = {
    Open:         'bg-emerald-50 text-emerald-700 border-emerald-200',
    Active:       'bg-emerald-50 text-emerald-700 border-emerald-200',
    Completed:    'bg-gray-50 text-gray-500 border-gray-200',
    Interviewing: 'bg-amber-50 text-amber-700 border-amber-200',
    Closed:       'bg-red-50 text-red-600 border-red-200',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${map[normalized] || map.Open}`}>
      {normalized}
    </span>
  );
};
 
const FILTERS = ['All', 'Open', 'Interviewing', 'Closed', 'Completed'];
 
const DriveList = ({ onViewApplications }) => {
  const navigate = useNavigate();
  const [view,         setView]         = useState('list');
  const [editingDrive, setEditingDrive] = useState(null);
  const [drives,       setDrives]       = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');
  const [deleting,     setDeleting]     = useState(null);
  const [filter,       setFilter]       = useState('All');
  const [search,       setSearch]       = useState('');
 
  const fetchDrives = async () => {
    setLoading(true); setError('');
    try {
      const data = await getDrives();
      const list = data?.drives ?? (Array.isArray(data) ? data : []);
      setDrives(list);
    } catch {
      setError('Failed to load drives. Please try again.');
    } finally {
      setLoading(false);
    }
  };
 
  useEffect(() => { fetchDrives(); }, []);
 
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this placement drive?')) return;
    setDeleting(id);
    try {
      await deleteDrive(id);
      setDrives(prev => prev.filter(d => (d.id || d._id) !== id));
    } catch {
      alert('Failed to delete drive.');
    } finally {
      setDeleting(null);
    }
  };
 
  if (view === 'create' || editingDrive) {
    return (
      <CreateDrive
        drive={editingDrive}
        onBack={() => {
          setView('list');
          setEditingDrive(null);
          fetchDrives();
        }}
      />
    );
  }
 
  const filtered = drives
    .filter(d => {
      if (filter === 'All') return true;
      const raw = (d.calculated_status || d.status || 'Open').toUpperCase();
      const st = raw === 'ACTIVE' ? 'OPEN' : raw;
      return st === filter.toUpperCase();
    })
    .filter(d => (d.company_name || d.company || '').toLowerCase().includes(search.toLowerCase()));
 
  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-[11px] font-bold text-teal-500 uppercase tracking-widest mb-1.5">TPO</p>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Placement Drives</h2>
          <p className="text-sm text-gray-400 mt-1">Manage job postings and track ongoing interviews.</p>
        </div>
        <button
          onClick={() => setView('create')}
          className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow-sm shadow-teal-200 hover:-translate-y-px"
        >
          <Plus size={14} /> Post New Drive
        </button>
      </div>
 
      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                filter === f ? 'bg-teal-600 text-white shadow-sm' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
              }`}>
              {f}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search company…"
            className="w-52 pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400/30 focus:border-teal-400 placeholder-gray-400 transition-all" />
        </div>
      </div>
 
      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={fetchDrives} className="underline font-semibold ml-2">Retry</button>
        </div>
      )}
 
      {/* Cards */}
      {loading ? (
        <div className="flex items-center justify-center py-20 gap-2 text-gray-400">
          <Loader2 size={20} className="animate-spin" /><span className="text-sm">Loading drives…</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-20 flex flex-col items-center gap-3">
          <div className="w-12 h-12 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-center">
            <Briefcase size={22} className="text-gray-300" />
          </div>
          <p className="text-sm font-semibold text-gray-400">No drives found</p>
          <button onClick={() => setView('create')} className="text-xs text-teal-600 font-semibold hover:underline">Post your first drive</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(drive => {
            const id      = drive.id || drive._id;
            const company = drive.company_name || drive.company || 'Company';
            const role    = drive.job_role || drive.role || '—';
            const cgpa    = drive.min_cgpa ?? '—';
            const deadline = formatDate(drive.registration_deadline || drive.deadline);
            const status  = drive.calculated_status || drive.status || 'Open';
            const init    = company.charAt(0).toUpperCase();
            return (
              <div key={id} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-all duration-200 group relative">
                <div className="absolute top-4 right-4">
                  <StatusBadge status={status} />
                </div>
 
                <div className="flex items-center gap-3 mb-4 pr-24">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 text-white text-base font-bold flex items-center justify-center flex-shrink-0">
                    {init}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-gray-900 text-sm truncate group-hover:text-teal-600 transition-colors">{company}</h3>
                    <p className="text-xs text-gray-400 truncate">{role}</p>
                  </div>
                </div>
 
                <div className="space-y-2 border-t border-gray-50 pt-4">
                  <div className="flex items-center text-xs text-gray-500 justify-between">
                    <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Registration Method</span>
                    {drive.registration_link ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-violet-700 bg-violet-50 border border-violet-200 px-2 py-0.5 rounded-md">
                        <ExternalLink size={10} /> External Portal
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-700 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-md">
                        Internal Form
                      </span>
                    )}
                  </div>
                  <div className="flex items-center text-xs text-gray-500 gap-2">
                    <GraduationCap size={13} className="text-gray-300 flex-shrink-0" />
                    <span className="font-semibold text-gray-800">Min CGPA: {cgpa}</span>
                  </div>
                  <div className="flex items-center text-xs text-gray-500 gap-2">
                    <Calendar size={13} className="text-gray-300 flex-shrink-0" />
                    <span>Deadline: {deadline}</span>
                  </div>
                  {drive.registration_link && (
                    <div className="flex items-center text-xs gap-2 pt-1">
                      <ExternalLink size={13} className="text-gray-300 flex-shrink-0" />
                      <a href={drive.registration_link} target="_blank" rel="noreferrer"
                        className="text-teal-600 hover:underline truncate font-medium">Company Portal Link</a>
                    </div>
                  )}
                </div>
 
                <div className="mt-4 flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (onViewApplications) onViewApplications(drive);
                      else navigate('/tpo/applications', { state: { selectedDrive: drive } });
                    }}
                    className="flex-1 py-2 rounded-xl border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-teal-50 hover:border-teal-200 hover:text-teal-700 transition-all"
                  >
                    View Applications
                  </button>
                  <button
                    onClick={() => setEditingDrive(drive)}
                    className="p-2 rounded-xl border border-gray-200 text-gray-400 hover:text-teal-600 hover:bg-teal-50 hover:border-teal-200 transition-all"
                    title="Edit Drive"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(id)}
                    disabled={deleting === id}
                    className="p-2 rounded-xl border border-gray-200 text-gray-400 hover:text-red-500 hover:bg-red-50 hover:border-red-200 transition-all disabled:opacity-50"
                    title="Delete Drive"
                  >
                    {deleting === id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
 
export default DriveList;