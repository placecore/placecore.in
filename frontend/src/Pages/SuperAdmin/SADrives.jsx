import React, { useState, useEffect } from 'react';
import { getAllDrivesAdmin, getColleges } from '../../services/adminService';
import {
  Briefcase, Search, Filter, Calendar, MapPin, Building2,
  CheckCircle2, Clock, Eye, AlertCircle, Loader2, X, ChevronRight, GraduationCap
} from 'lucide-react';

/* ── Skeleton ── */
const Skeleton = ({ className = '' }) => (
  <div className={`bg-gray-100 rounded-lg animate-pulse ${className}`} />
);

/* ── Status Badge ── */
const StatusBadge = ({ status }) => {
  const map = {
    Active:       'bg-emerald-50 text-emerald-700 border-emerald-200',
    Open:         'bg-emerald-50 text-emerald-700 border-emerald-200',
    Interviewing: 'bg-amber-50 text-amber-700 border-amber-200',
    Completed:    'bg-blue-50 text-blue-700 border-blue-200',
    Closed:       'bg-gray-100 text-gray-600 border-gray-200',
  };
  const dot = {
    Active:       'bg-emerald-500 animate-pulse',
    Open:         'bg-emerald-500 animate-pulse',
    Interviewing: 'bg-amber-500 animate-pulse',
    Completed:    'bg-blue-500',
    Closed:       'bg-gray-400',
  };
  const st = status || 'Active';
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${map[st] || map.Active}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot[st] || 'bg-emerald-500'}`} />
      {st}
    </span>
  );
};

/* ── View Drive Modal ── */
const ViewDriveModal = ({ drive, onClose }) => {
  if (!drive) return null;
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-gray-100 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 border border-teal-100 flex items-center justify-center font-bold text-lg flex-shrink-0">
              {(drive.company_name || 'C').charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">{drive.company_name}</h3>
              <p className="text-xs font-semibold text-teal-600">{drive.job_role || drive.role || 'Placement Drive'}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1 text-sm">
          {/* Key Info Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Institution</p>
              <p className="text-xs font-bold text-gray-800 truncate mt-0.5">{drive.colleges?.college_name || drive.college_name || '—'}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">CTC / Package</p>
              <p className="text-xs font-bold text-emerald-600 truncate mt-0.5">{drive.ctc || drive.package || 'Confidential'}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Location</p>
              <p className="text-xs font-medium text-gray-700 truncate mt-0.5">{drive.location || drive.job_location || 'Pan India / Flexible'}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Status</p>
              <div className="mt-0.5"><StatusBadge status={drive.calculated_status || drive.status} /></div>
            </div>
          </div>

          {/* Dates */}
          <div className="bg-blue-50/60 rounded-xl p-4 border border-blue-100 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Last Date to Apply</p>
              <p className="text-xs font-semibold text-gray-800 mt-0.5">{drive.last_date ? new Date(drive.last_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Drive Date</p>
              <p className="text-xs font-semibold text-gray-800 mt-0.5">{drive.drive_date ? new Date(drive.drive_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</p>
            </div>
          </div>

          {/* Criteria */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Eligibility Criteria</h4>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                <p className="text-[10px] text-gray-400">Min CGPA</p>
                <p className="font-bold text-gray-800 mt-0.5">{drive.min_cgpa ?? '0.0'}</p>
              </div>
              <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                <p className="text-[10px] text-gray-400">Max Backlogs</p>
                <p className="font-bold text-gray-800 mt-0.5">{drive.max_backlogs ?? 'None'}</p>
              </div>
              <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                <p className="text-[10px] text-gray-400">Min 10th / 12th %</p>
                <p className="font-bold text-gray-800 mt-0.5">{drive.min_10th || drive.min_12th ? `${drive.min_10th || 0}% / ${drive.min_12th || 0}%` : '—'}</p>
              </div>
            </div>
          </div>

          {/* Description */}
          {drive.description && (
            <div className="space-y-1.5">
              <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Description</h4>
              <p className="text-xs text-gray-600 bg-gray-50 p-3 rounded-xl border border-gray-100 whitespace-pre-line leading-relaxed">
                {drive.description}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50 flex-shrink-0">
          <button onClick={onClose} className="w-full py-2.5 text-xs font-semibold text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl transition-colors">
            Close View
          </button>
        </div>
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════
   MAIN DRIVES COMPONENT
══════════════════════════════════════════ */
const SADrives = () => {
  const [drives,        setDrives]        = useState([]);
  const [colleges,      setColleges]      = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [searchQ,       setSearchQ]       = useState('');
  const [collegeFilter, setCollegeFilter] = useState('All');
  const [statusFilter,  setStatusFilter]  = useState('All');
  const [selectedDrive, setSelectedDrive] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [dRes, cRes] = await Promise.all([
        getAllDrivesAdmin().catch(() => ({ drives: [] })),
        getColleges().catch(() => [])
      ]);
      setDrives(dRes.drives || []);
      setColleges(Array.isArray(cRes) ? cRes : []);
    } catch (err) {
      console.error('Error loading drives:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredDrives = drives.filter(d => {
    const company = (d.company_name || '').toLowerCase();
    const role    = (d.job_role || d.role || '').toLowerCase();
    const loc     = (d.location || '').toLowerCase();
    const colName = (d.colleges?.college_name || d.college_name || '').toLowerCase();
    const matchesQ = company.includes(searchQ.toLowerCase()) || role.includes(searchQ.toLowerCase()) || loc.includes(searchQ.toLowerCase()) || colName.includes(searchQ.toLowerCase());

    const matchesCol = collegeFilter === 'All' || d.college_id === collegeFilter;
    const matchesStatus = statusFilter === 'All' || (d.calculated_status || d.status || '').toLowerCase() === statusFilter.toLowerCase();

    return matchesQ && matchesCol && matchesStatus;
  });

  const activeCount       = drives.filter(d => (d.calculated_status || d.status || '').toLowerCase() === 'active' || (d.calculated_status || d.status || '').toLowerCase() === 'open').length;
  const interviewingCount = drives.filter(d => (d.calculated_status || d.status || '').toLowerCase() === 'interviewing').length;
  const completedCount    = drives.filter(d => (d.calculated_status || d.status || '').toLowerCase() === 'completed').length;

  return (
    <div className="space-y-6 pb-10">

      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-[11px] font-bold text-blue-500 uppercase tracking-widest mb-1.5">Super Admin</p>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Placement Drives Registry</h2>
          <p className="text-sm text-gray-400 mt-1">Monitor all recruitment drives across onboarded institutions.</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-teal-100 p-5 flex flex-col gap-2 hover:shadow-md transition-all">
          <div className="p-2 rounded-xl bg-teal-50 text-teal-600 w-fit"><Briefcase size={18} /></div>
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">Total Drives</p>
          <h3 className="text-3xl font-bold text-gray-900">{loading ? '…' : drives.length}</h3>
          <p className="text-[11px] text-gray-400">Recorded across all colleges</p>
        </div>
        <div className="bg-white rounded-2xl border border-emerald-100 p-5 flex flex-col gap-2 hover:shadow-md transition-all">
          <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 w-fit"><CheckCircle2 size={18} /></div>
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">Active Drives</p>
          <h3 className="text-3xl font-bold text-gray-900">{loading ? '…' : activeCount}</h3>
          <p className="text-[11px] text-gray-400">Currently accepting applications</p>
        </div>
        <div className="bg-white rounded-2xl border border-amber-100 p-5 flex flex-col gap-2 hover:shadow-md transition-all">
          <div className="p-2 rounded-xl bg-amber-50 text-amber-600 w-fit"><Clock size={18} /></div>
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">Interviewing</p>
          <h3 className="text-3xl font-bold text-gray-900">{loading ? '…' : interviewingCount}</h3>
          <p className="text-[11px] text-gray-400">Shortlisting / interview rounds</p>
        </div>
        <div className="bg-white rounded-2xl border border-blue-100 p-5 flex flex-col gap-2 hover:shadow-md transition-all">
          <div className="p-2 rounded-xl bg-blue-50 text-blue-600 w-fit"><GraduationCap size={18} /></div>
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">Completed</p>
          <h3 className="text-3xl font-bold text-gray-900">{loading ? '…' : completedCount}</h3>
          <p className="text-[11px] text-gray-400">Concluded drive process</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search drive by company, role, or location…"
            value={searchQ}
            onChange={e => setSearchQ(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 placeholder-gray-400 transition-all"
          />
        </div>

        {/* College Filter */}
        <select
          value={collegeFilter}
          onChange={e => setCollegeFilter(e.target.value)}
          className="px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30 text-gray-700 transition-all"
        >
          <option value="All">All Colleges</option>
          {colleges.map(c => (
            <option key={c.id} value={c.id}>{c.college_name || c.name}</option>
          ))}
        </select>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30 text-gray-700 transition-all"
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Interviewing">Interviewing</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-teal-50 text-teal-600 rounded-lg flex items-center justify-center">
              <Briefcase size={14} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-800">Placement Drives</h3>
              <p className="text-[11px] text-gray-400">Showing {filteredDrives.length} of {drives.length} drives</p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1,2,3].map(i => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : filteredDrives.length === 0 ? (
            <div className="py-16 flex flex-col items-center gap-3 text-center">
              <div className="w-12 h-12 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-center">
                <Briefcase size={22} className="text-gray-300" />
              </div>
              <p className="text-sm font-semibold text-gray-400">No placement drives found</p>
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-gray-50/80 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                  <th className="px-5 py-3">Company & Role</th>
                  <th className="px-4 py-3">College</th>
                  <th className="px-4 py-3 text-center">CTC / Package</th>
                  <th className="px-4 py-3 text-center">Dates</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredDrives.map((d, idx) => {
                  const colName = d.colleges?.college_name || d.college_name || (colleges.find(c => c.id === d.college_id)?.college_name) || 'N/A';
                  return (
                    <tr key={d.id || idx} className="hover:bg-gray-50/60 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 text-white font-bold text-sm flex items-center justify-center flex-shrink-0">
                            {(d.company_name || 'C').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800 text-sm">{d.company_name}</p>
                            <p className="text-xs text-gray-400 mt-0.5">{d.job_role || d.role || 'Role N/A'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs font-semibold text-gray-700">
                        {colName}
                      </td>
                      <td className="px-4 py-4 text-center text-xs font-bold text-emerald-600">
                        {d.ctc || d.package || 'Confidential'}
                      </td>
                      <td className="px-4 py-4 text-center text-xs text-gray-500">
                        <p className="font-medium text-gray-700">Drive: {d.drive_date ? new Date(d.drive_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '—'}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">Last: {d.last_date ? new Date(d.last_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '—'}</p>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <StatusBadge status={d.calculated_status || d.status} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => setSelectedDrive(d)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors"
                        >
                          <Eye size={13} /> View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* View Drive Modal */}
      {selectedDrive && (
        <ViewDriveModal
          drive={selectedDrive}
          onClose={() => setSelectedDrive(null)}
        />
      )}
    </div>
  );
};

export default SADrives;
