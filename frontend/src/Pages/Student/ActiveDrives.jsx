import React, { useState, useEffect } from 'react';
import { Search, Briefcase, Calendar, GraduationCap, Link, Loader2, ExternalLink, Filter, CheckCircle } from 'lucide-react';
import { getDrives, getMyApplications, applyToDrive } from '../../services/studentService';

const fmt = (d) => {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
  catch { return d; }
};

const StatusBadge = ({ status }) => {
  const map = {
    Open:   'bg-emerald-50 text-emerald-700 border-emerald-200',
    Closed: 'bg-red-50 text-red-600 border-red-200',
    Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${map[status] || map.Open}`}>
      {status}
    </span>
  );
};

const ActiveDrives = () => {
  const [drives,     setDrives]     = useState([]);
  const [appliedIds, setAppliedIds] = useState(new Set());
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const [search,     setSearch]     = useState('');
  const [selected,   setSelected]   = useState(null);

  let user = {};
  try { user = JSON.parse(localStorage.getItem('user') || '{}'); } catch { user = {}; }

  useEffect(() => {
    Promise.all([
      getDrives().catch(() => []),
      getMyApplications().catch(() => ({ applications: [] }))
    ])
    .then(([drivesRes, appsRes]) => {
      const dList = Array.isArray(drivesRes) ? drivesRes : (drivesRes?.drives ?? []);
      setDrives(dList);

      const aList = Array.isArray(appsRes) ? appsRes : (appsRes?.applications ?? []);
      const ids = new Set(aList.map(a => a.drive_id || a.placement_drives?.id).filter(Boolean));
      setAppliedIds(ids);
    })
    .catch(() => setError('Failed to load drives.'))
    .finally(() => setLoading(false));
  }, []);

  const filtered = drives.filter(d =>
    (d.company_name || d.company || '').toLowerCase().includes(search.toLowerCase()) ||
    (d.job_role || d.role || '').toLowerCase().includes(search.toLowerCase())
  );

  const isEligible = (drive) => {
    if (!drive.min_cgpa) return true;
    const cgpa = parseFloat(user.cgpa || 0);
    return cgpa >= parseFloat(drive.min_cgpa);
  };

  if (selected) return (
    <DriveDetail
      drive={selected}
      onBack={() => setSelected(null)}
      user={user}
      isAlreadyApplied={appliedIds.has(selected.id)}
      onApplied={() => setAppliedIds(prev => new Set(prev).add(selected.id))}
    />
  );

  return (
    <div className="space-y-6 pb-10">
      <div>
        <p className="text-[11px] font-bold text-violet-500 uppercase tracking-widest mb-1.5">Student</p>
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Browse Drives</h2>
        <p className="text-sm text-gray-400 mt-1">Explore all available placement opportunities.</p>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by company or role…"
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-400/30 focus:border-violet-400 placeholder-gray-400" />
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <Filter size={13} />
          <span>{filtered.length} drives</span>
        </div>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">{error}</div>}

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 size={20} className="animate-spin text-gray-300" /></div>
      ) : filtered.length === 0 ? (
        <div className="py-20 flex flex-col items-center gap-3">
          <Briefcase size={28} className="text-gray-200" />
          <p className="text-sm text-gray-400 font-medium">No drives found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(drive => {
            const eligible = isEligible(drive);
            const isExternal = Boolean(drive.registration_link && drive.registration_link.trim().length > 0);
            const isApplied = appliedIds.has(drive.id);

            return (
              <div key={drive.id}
                onClick={() => setSelected(drive)}
                className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-all duration-200 group cursor-pointer relative">
                {!eligible && (
                  <div className="absolute top-3 left-3 bg-red-50 text-red-500 text-[10px] font-semibold px-2 py-0.5 rounded-lg border border-red-100">
                    Below CGPA
                  </div>
                )}
                <div className="absolute top-4 right-4"><StatusBadge status={drive.status || 'Open'} /></div>

                <div className="flex items-center gap-3 mb-4 pr-20">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-400 to-violet-600 text-white text-base font-bold flex items-center justify-center flex-shrink-0">
                    {(drive.company_name || drive.company || '?').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-gray-900 text-sm truncate group-hover:text-violet-600 transition-colors">
                      {drive.company_name || drive.company}
                    </h3>
                    <p className="text-xs text-gray-400 truncate">{drive.job_role || drive.role}</p>
                  </div>
                </div>

                <div className="space-y-2 border-t border-gray-50 pt-4">
                  <div className="flex items-center text-xs text-gray-500 justify-between">
                    <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Type</span>
                    {isExternal ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-violet-700 bg-violet-50 border border-violet-200 px-2 py-0.5 rounded-md">
                        <ExternalLink size={10} /> Company Portal
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-700 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-md">
                        Internal Form
                      </span>
                    )}
                  </div>
                  <div className="flex items-center text-xs text-gray-500 gap-2">
                    <GraduationCap size={13} className="text-gray-300 flex-shrink-0" />
                    <span className="font-semibold text-gray-800">Min CGPA: {drive.min_cgpa ?? '—'}</span>
                  </div>
                  <div className="flex items-center text-xs text-gray-500 gap-2">
                    <Calendar size={13} className="text-gray-300 flex-shrink-0" />
                    <span>Deadline: {fmt(drive.registration_deadline)}</span>
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  {isApplied ? (
                    <button
                      onClick={e => { e.stopPropagation(); setSelected(drive); }}
                      className="w-full py-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-all">
                      <CheckCircle size={14} /> Applied
                    </button>
                  ) : (
                    <button
                      onClick={e => { e.stopPropagation(); setSelected(drive); }}
                      className="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold transition-all">
                      View Details &amp; Apply
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// Drive Detail View
const DriveDetail = ({ drive, onBack, user, isAlreadyApplied, onApplied }) => {
  const [applying, setApplying] = useState(false);
  const [applied,  setApplied]  = useState(isAlreadyApplied);
  const isExternal = Boolean(drive.registration_link && drive.registration_link.trim().length > 0);

  const arr = (v) => { if (!v) return []; if (Array.isArray(v)) return v; return [v]; };
  const fmt2 = (d) => { if (!d) return '—'; try { return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); } catch { return d; } };

  const handleApply = async () => {
    try {
      setApplying(true);
      const res = await applyToDrive(drive.id);
      setApplied(true);
      if (onApplied) onApplied();

      if (res?.is_external && res?.external_url) {
        window.open(res.external_url, '_blank');
        alert(`Application initiated! Please complete registration on the ${drive.company_name || 'company'} portal.`);
      } else {
        alert(res?.message || 'Successfully applied!');
      }
    } catch (err) {
      alert(err?.response?.data?.message || err?.message || 'Application failed.');
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="space-y-5 pb-10">
      <div className="flex items-center gap-3 flex-wrap">
        <button onClick={onBack} className="p-2 rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
        </button>
        <div className="flex items-center gap-3 flex-1 min-w-[200px]">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-400 to-violet-600 text-white font-bold text-base flex items-center justify-center">
            {(drive.company_name || drive.company || '?').charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-[11px] font-bold text-violet-500 uppercase tracking-widest">Student · Drives</p>
            <h2 className="text-xl font-bold text-gray-900">{drive.company_name || drive.company}</h2>
            <p className="text-sm text-gray-400">{drive.job_role || drive.role}</p>
          </div>
        </div>

        {applied ? (
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 border border-emerald-200 bg-emerald-50 px-4 py-2.5 rounded-xl">
            <CheckCircle size={15} /> Applied
          </div>
        ) : (
          <button
            onClick={handleApply}
            disabled={applying}
            className="inline-flex items-center gap-2 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 disabled:opacity-50 px-5 py-2.5 rounded-xl transition-all shadow-sm shadow-violet-200"
          >
            {applying ? (
              <Loader2 size={15} className="animate-spin" />
            ) : isExternal ? (
              <>
                <ExternalLink size={14} /> Apply on Company Portal
              </>
            ) : (
              'Apply Now'
            )}
          </button>
        )}
      </div>

      {/* Details Grid */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-800">Job Details</h3>
          <span className="text-xs text-gray-400 font-medium">
            Registration: {isExternal ? 'External Company Portal' : 'Internal Registration Form'}
          </span>
        </div>
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { label: 'Company',      value: drive.company_name },
            { label: 'Role',         value: drive.job_role },
            { label: 'Department',   value: drive.department },
            { label: 'Min CGPA',     value: drive.min_cgpa },
            { label: 'Eligible Batch', value: arr(drive.eligible_batch).join(', ') },
            { label: 'Courses',      value: arr(drive.eligible_courses).join(', ') },
            { label: 'Location',     value: arr(drive.work_locations).join(', ') },
            { label: 'Working Days', value: drive.working_days },
            { label: 'Deadline',     value: fmt2(drive.registration_deadline) },
            { label: 'Drive Date',   value: fmt2(drive.drive_date) },
          ].map(({ label, value }) => value ? (
            <div key={label} className="bg-gray-50 rounded-xl p-3 border border-gray-100">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">{label}</p>
              <p className="text-sm font-semibold text-gray-800">{value}</p>
            </div>
          ) : null)}
        </div>
        {drive.job_description && (
          <div className="px-5 pb-5">
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-2">Job Description</p>
            <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 rounded-xl p-4 border border-gray-100">{drive.job_description}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActiveDrives;