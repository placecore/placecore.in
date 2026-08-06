import React, { useState, useEffect } from 'react';
import {
  Search, Loader2, Eye, CheckCircle, Clock,
  ArrowLeft, Briefcase, GraduationCap, ChevronRight,
  XCircle, Filter, FileText, CheckCircle2, RefreshCw
} from 'lucide-react';
import { getApplications, updateApplicationStatus } from '../../../services/tpoService';

/* ── Status Badge ── */
const StatusBadge = ({ status }) => {
  const normalized = (status || '').toUpperCase();
  const map = {
    APPLIED:                         { label: 'Applied',                      cls: 'bg-blue-50 text-blue-700 border-blue-200',        dot: 'bg-blue-500' },
    PENDING:                         { label: 'Applied',                      cls: 'bg-blue-50 text-blue-700 border-blue-200',        dot: 'bg-blue-500' },
    'REDIRECTED TO COMPANY PORTAL': { label: 'Redirected to Company Portal', cls: 'bg-violet-50 text-violet-700 border-violet-200',  dot: 'bg-violet-500 animate-pulse' },
    SHORTLISTED:                     { label: 'Shortlisted',                  cls: 'bg-purple-50 text-purple-700 border-purple-200',  dot: 'bg-purple-500' },
    INTERVIEWED:                     { label: 'Interview',                    cls: 'bg-amber-50 text-amber-700 border-amber-200',    dot: 'bg-amber-500 animate-pulse' },
    INTERVIEW:                       { label: 'Interview',                    cls: 'bg-amber-50 text-amber-700 border-amber-200',    dot: 'bg-amber-500 animate-pulse' },
    SELECTED:                        { label: 'Selected',                     cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',dot: 'bg-emerald-500' },
    REJECTED:                        { label: 'Rejected',                     cls: 'bg-red-50 text-red-700 border-red-200',          dot: 'bg-red-500' },
  };
  const item = map[normalized] || { label: status || 'Applied', cls: 'bg-gray-50 text-gray-700 border-gray-200', dot: 'bg-gray-500' };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold border uppercase tracking-wider ${item.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`} />
      {item.label}
    </span>
  );
};

const fmt = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

/* ── Drive Details View ── */
const DriveDetails = ({ drive, applications, onBack, onStatusChange }) => {
  const driveApps = applications.filter(a => 
    a.placement_drives?.id === drive.id ||
    a.placement_drives?.company_name === (drive.company_name || drive.company)
  );

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 bg-white border border-gray-100 rounded-xl hover:bg-gray-50 transition-all shadow-sm">
          <ArrowLeft size={18} className="text-gray-500" />
        </button>
        <div>
          <h2 className="text-xl font-bold text-gray-900">{drive.company_name || drive.company}</h2>
          <p className="text-xs text-teal-600 font-bold uppercase tracking-widest">{drive.job_role || drive.role || 'Drive Applicants'}</p>
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#f9fafb] text-[#6b7280] font-bold uppercase text-[10px] tracking-widest border-b border-gray-100">
            <tr>
              <th className="px-6 py-4">Candidate</th>
              <th className="px-4 py-4 text-center">CGPA</th>
              <th className="px-4 py-4 text-center">Status</th>
              <th className="px-6 py-4 text-right">Update Phase</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {driveApps.length === 0 ? (
              <tr>
                <td colSpan="4" className="py-12 text-center text-gray-400 font-semibold">
                  No applicants registered for this drive yet.
                </td>
              </tr>
            ) : (
              driveApps.map(a => {
                const s = a.students || {};
                return (
                  <tr key={a.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-gray-800">{s.full_name || 'N/A'}</p>
                      <p className="text-[11px] text-gray-400">{s.personal_email || '—'}</p>
                    </td>
                    <td className="px-4 py-4 text-center font-bold text-teal-600">{s.cgpa !== null && s.cgpa !== undefined ? s.cgpa : '0.00'}</td>
                    <td className="px-4 py-4 text-center"><StatusBadge status={a.status} /></td>
                    <td className="px-6 py-4 text-right">
                      <select
                        value={((a.status || 'APPLIED').toUpperCase() === 'PENDING' ? 'APPLIED' : (a.status || 'APPLIED').toUpperCase())}
                        onChange={e => onStatusChange(a.id, e.target.value)}
                        className="px-3 py-1.5 text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400/30 text-gray-700 transition-all cursor-pointer"
                      >
                        <option value="APPLIED">Applied</option>
                        <option value="SHORTLISTED">Shortlisted</option>
                        <option value="INTERVIEWED">Interview</option>
                        <option value="SELECTED">Selected</option>
                        <option value="REJECTED">Rejected</option>
                      </select>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ── Main Tracker Component ── */
const TrackApplications = ({ selectedDrive, onClear }) => {
  const [applications, setApplications] = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');
  const [search,       setSearch]       = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [activeDrive,  setActiveDrive]  = useState(selectedDrive || null);
  const [updatingId,   setUpdatingId]   = useState(null);

  useEffect(() => { if (selectedDrive) setActiveDrive(selectedDrive); }, [selectedDrive]);

  useEffect(() => {
    fetchLiveApplications();
  }, []);

  const fetchLiveApplications = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getApplications();
      setApplications(res.applications || []);
    } catch (err) {
      console.error('Error loading applications:', err);
      setError('Failed to load applications from database.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (appId, newStatus) => {
    setUpdatingId(appId);
    try {
      await updateApplicationStatus(appId, newStatus);
      setApplications(prev => prev.map(a => a.id === appId ? { ...a, status: newStatus } : a));
    } catch (err) {
      alert('Failed to update status. Please try again.');
    } finally {
      setUpdatingId(null);
    }
  };

  if (activeDrive) {
    return (
      <DriveDetails
        drive={activeDrive}
        applications={applications}
        onBack={() => { setActiveDrive(null); if (onClear) onClear(); }}
        onStatusChange={handleStatusChange}
      />
    );
  }

  const filtered = applications.filter(a => {
    const sName = (a.students?.full_name || '').toLowerCase();
    const sEmail = (a.students?.personal_email || '').toLowerCase();
    const cName = (a.placement_drives?.company_name || '').toLowerCase();
    const rName = (a.placement_drives?.job_role || '').toLowerCase();
    const q = search.toLowerCase();

    const matchesQ = sName.includes(q) || sEmail.includes(q) || cName.includes(q) || rName.includes(q);
    const currStatus = (a.status || 'APPLIED').toUpperCase();

    let matchesStatus = true;
    if (statusFilter === 'Shortlisted') matchesStatus = currStatus === 'SHORTLISTED';
    else if (statusFilter === 'Interview') matchesStatus = currStatus === 'INTERVIEWED' || currStatus === 'INTERVIEW';
    else if (statusFilter === 'Selected') matchesStatus = currStatus === 'SELECTED';
    else if (statusFilter === 'Rejected') matchesStatus = currStatus === 'REJECTED';

    return matchesQ && matchesStatus;
  });

  const countByStatus = (st) => {
    if (st === 'All') return applications.length;
    if (st === 'Shortlisted') return applications.filter(a => (a.status || '').toUpperCase() === 'SHORTLISTED').length;
    if (st === 'Interview') return applications.filter(a => (a.status || '').toUpperCase() === 'INTERVIEWED' || (a.status || '').toUpperCase() === 'INTERVIEW').length;
    if (st === 'Selected') return applications.filter(a => (a.status || '').toUpperCase() === 'SELECTED').length;
    return 0;
  };

  return (
    <div className="space-y-6 pb-10 font-sans tracking-tight">
      <div className="flex justify-between items-end px-2 flex-wrap gap-4">
        <div>
          <p className="text-[11px] font-bold text-teal-500 uppercase tracking-widest mb-1">Placement Cell</p>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Application Tracker</h2>
          <p className="text-sm text-gray-400 mt-0.5">Review and manage live student applications across drives.</p>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search candidate or company..."
            className="pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl w-72 text-sm focus:ring-2 focus:ring-teal-400/30 focus:border-teal-400 outline-none transition-all"
          />
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={fetchLiveApplications} className="underline font-semibold ml-2">Retry</button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-2">
        {[
          { label: 'Shortlisted', key: 'Shortlisted', icon: Eye, color: 'text-violet-600', bg: 'bg-violet-50' },
          { label: 'In Interview', key: 'Interview', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Selected', key: 'Selected', icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Total Apps', key: 'All', icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-50' }
        ].map((item) => (
          <button
            key={item.label} onClick={() => setStatusFilter(item.key)}
            className={`p-4 rounded-2xl border transition-all text-left ${statusFilter === item.key ? 'border-teal-500 bg-teal-50/30' : 'bg-white border-gray-100 hover:shadow-md'}`}
          >
            <div className={`w-9 h-9 ${item.bg} ${item.color} rounded-xl flex items-center justify-center mb-2`}><item.icon size={18}/></div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-0.5">
              {loading ? '…' : countByStatus(item.key)}
            </p>
          </button>
        ))}
      </div>

      {/* Main Table */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden mx-2">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead className="bg-[#f9fafb] text-[#6b7280] font-bold uppercase text-[10px] tracking-widest border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">Applied For</th>
                <th className="px-4 py-4 text-center">CGPA</th>
                <th className="px-4 py-4 text-center">Current Phase</th>
                <th className="px-4 py-4 text-center">Applied Date</th>
                <th className="px-6 py-4 text-right">Update Phase</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan="6" className="py-16 text-center"><Loader2 className="animate-spin mx-auto text-gray-300" /></td></tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-16 text-center text-gray-400 font-semibold">
                    No applications recorded for your college yet.
                  </td>
                </tr>
              ) : (
                filtered.map(a => {
                  const s = a.students || {};
                  const d = a.placement_drives || {};
                  const isUpdating = updatingId === a.id;

                  return (
                    <tr key={a.id} className="hover:bg-gray-50/60 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0">
                            {(s.full_name || 'S').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800">{s.full_name || 'N/A'}</p>
                            <p className="text-[11px] text-gray-400">{s.personal_email || s.enrollment_number || '—'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-semibold text-gray-800">{d.company_name || '—'}</p>
                        <p className="text-[11px] text-teal-600 font-semibold">{d.job_role || '—'}</p>
                      </td>
                      <td className="px-4 py-4 text-center font-bold text-teal-600">
                        {s.cgpa !== null && s.cgpa !== undefined ? s.cgpa : '0.00'}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <StatusBadge status={a.status} />
                      </td>
                      <td className="px-4 py-4 text-center text-xs text-gray-500 font-medium">
                        {fmt(a.applied_at || a.created_at)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {isUpdating ? (
                          <Loader2 size={16} className="animate-spin text-teal-600 ml-auto" />
                        ) : (
                          <select
                            value={((a.status || 'APPLIED').toUpperCase() === 'PENDING' ? 'APPLIED' : (a.status || 'APPLIED').toUpperCase())}
                            onChange={e => handleStatusChange(a.id, e.target.value)}
                            className="px-3 py-1.5 text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400/30 text-gray-700 transition-all cursor-pointer"
                          >
                            <option value="APPLIED">Applied</option>
                            <option value="SHORTLISTED">Shortlisted</option>
                            <option value="INTERVIEWED">Interview</option>
                            <option value="SELECTED">Selected</option>
                            <option value="REJECTED">Rejected</option>
                          </select>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TrackApplications;