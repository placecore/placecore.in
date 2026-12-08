import { useState, useEffect, useMemo, useRef } from 'react';
import { Search, Briefcase, Calendar, GraduationCap, Link, Loader2, ExternalLink, Filter, CheckCircle } from 'lucide-react';
import { getDrives, getMyApplications, applyToDrive, getStudentProfile } from '../../services/studentService';

const fmt = (d) => {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
  catch { return d; }
};

const proficiencyScale = [
  { rating: 1, label: 'No practical experience' },
  { rating: 2, label: 'Basic' },
  { rating: 3, label: 'Intermediate' },
  { rating: 4, label: 'Advanced' },
  { rating: 5, label: 'Expert' },
];

const driveList = response => Array.isArray(response) ? response : (response?.drives ?? []);
const asArray = value => Array.isArray(value) ? value : (value == null ? [] : [value]);

function markJdKeywords(description, keywords) {
  const firstMentions = new Map();
  if (!description || !keywords?.length) return { text: description, firstMentions };

  const byName = new Map(keywords.map(keyword => [keyword.toLowerCase(), keyword]));
  const patterns = [...keywords].sort((a, b) => b.length - a.length)
    .map(keyword => keyword.replace(/[.*+?^$(){}|[\]\\]/g, '\\$&'));
  const word = '[\\p{L}\\p{M}\\p{N}_]';
  const matcher = new RegExp('(?<!' + word + ')(?:' + patterns.join('|') + ')(?!' + word + ')', 'giu');
  const text = [];
  let offset = 0;

  for (const match of description.matchAll(matcher)) {
    const keyword = byName.get(match[0].toLowerCase());
    const id = `jd-mention-${match.index}`;
    const isFirst = keyword !== undefined && !firstMentions.has(keyword);
    if (isFirst) firstMentions.set(keyword, id);

    text.push(description.slice(offset, match.index));
    text.push(
      <mark key={match.index} id={isFirst ? id : undefined} tabIndex={isFirst ? -1 : undefined}
        className="scroll-m-5 rounded bg-violet-100 text-violet-900 focus:outline-2 focus:outline-offset-2 focus:outline-violet-600">
        {match[0]}
      </mark>
    );
    offset = match.index + match[0].length;
  }

  text.push(description.slice(offset));
  return { text, firstMentions };
}

function httpUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function getDeadlineEnd(value) {
  if (!value) return null;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    return new Date(`${value.trim()}T23:59:59.999`);
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function applicationBlock(drive, user) {
  const effectiveStatus = (drive.calculated_status || drive.status || 'Open').toLowerCase();
  const deadline = getDeadlineEnd(drive.registration_deadline || drive.last_date);
  if (effectiveStatus === 'closed' || effectiveStatus === 'completed' || effectiveStatus === 'interviewing' ||
      (deadline && new Date() > deadline)) {
    return 'Registration for this drive is closed.';
  }
  if (user.cgpa != null && Number(drive.min_cgpa) > Number(user.cgpa)) {
    return 'You do not meet the minimum CGPA for this drive.';
  }
  const eligibleCourses = asArray(drive.eligible_courses).filter(Boolean);
  if (eligibleCourses.length > 0 && (user.course || user.branch)) {
    const isCourseEligible = eligibleCourses.some(entry => {
      if (user.course && user.branch && entry === `${user.course} - ${user.branch}`) return true;
      if (user.course && entry === user.course) return true;
      if (user.branch && entry === user.branch) return true;
      return false;
    });
    if (!isCourseEligible) {
      return 'Your course or branch is not eligible for this drive.';
    }
  }

  return '';
}

const StatusBadge = ({ status }) => {
  const normalized = status === 'Active' ? 'Open' : (status || 'Open');
  const map = {
    Open:         'bg-emerald-50 text-emerald-700 border-emerald-200',
    Closed:       'bg-red-50 text-red-600 border-red-200',
    Active:       'bg-emerald-50 text-emerald-700 border-emerald-200',
    Interviewing: 'bg-amber-50 text-amber-700 border-amber-200',
    Completed:    'bg-gray-50 text-gray-500 border-gray-200',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${map[normalized] || map.Open}`}>
      {normalized}
    </span>
  );
};

const ActiveDrives = () => {
  const [drives,     setDrives]     = useState([]);
  const [appliedIds, setAppliedIds] = useState(new Set());
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const [search,     setSearch]     = useState('');
  const [selectedId, setSelectedId] = useState(null);

  const [studentUser, setStudentUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user') || '{}') || {}; } catch { return {}; }
  });

  useEffect(() => {
    Promise.all([
      getDrives().catch(() => []),
      getMyApplications().catch(() => ({ applications: [] })),
      getStudentProfile().catch(() => null),
    ])
    .then(([drivesRes, appsRes, profileRes]) => {
      setDrives(driveList(drivesRes));

      const aList = Array.isArray(appsRes) ? appsRes : (appsRes?.applications ?? []);
      const ids = new Set(aList.map(a => a.drive_id || a.placement_drives?.id).filter(Boolean));
      setAppliedIds(ids);

      const p = profileRes?.profile || profileRes?.data || profileRes;
      if (p && typeof p === 'object' && p.id) {
        setStudentUser(prev => {
          const merged = { ...prev, ...p };
          try { localStorage.setItem('user', JSON.stringify(merged)); } catch {}
          return merged;
        });
      }
    })
    .catch(() => setError('Failed to load drives.'))
    .finally(() => setLoading(false));
  }, []);

  const filtered = drives.filter(d =>
    (d.company_name || d.company || '').toLowerCase().includes(search.toLowerCase()) ||
    (d.job_role || d.role || '').toLowerCase().includes(search.toLowerCase())
  );

  const refreshDrive = async (id) => {
    const latestDrive = driveList(await getDrives()).find(drive => drive.id === id);
    if (latestDrive) {
      setDrives(current => current.map(drive => drive.id === id ? latestDrive : drive));
    } else {
      setDrives(current => current.filter(drive => drive.id !== id));
      setSelectedId(current => current === id ? null : current);
      setError('This drive is no longer available.');
    }
  };

  const selected = drives.find(drive => drive.id === selectedId);
  if (selected) return (
    <DriveDetail
      key={selected.id}
      drive={selected}
      onBack={() => setSelectedId(null)}
      blockReason={applicationBlock(selected, studentUser)}
      isAlreadyApplied={appliedIds.has(selected.id)}
      onApplied={() => setAppliedIds(prev => new Set(prev).add(selected.id))}
      onRefresh={() => refreshDrive(selected.id)}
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
            const belowCgpa = studentUser.cgpa != null && Number(drive.min_cgpa) > Number(studentUser.cgpa);
            const isExternal = Boolean(drive.registration_link && drive.registration_link.trim().length > 0);
            const isApplied = appliedIds.has(drive.id);
            const blockReason = applicationBlock(drive, studentUser);
            const isClosed = blockReason === 'Registration for this drive is closed.';
            const eligibleCourses = asArray(drive.eligible_courses).filter(Boolean);

            return (
              <div key={drive.id}
                onClick={() => setSelectedId(drive.id)}
                className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-all duration-200 group cursor-pointer relative flex flex-col">
                {belowCgpa && (
                  <div className="absolute top-3 left-3 bg-red-50 text-red-500 text-[10px] font-semibold px-2 py-0.5 rounded-lg border border-red-100">
                    Below CGPA
                  </div>
                )}
                <div className="absolute top-4 right-4"><StatusBadge status={drive.calculated_status || drive.status || 'Open'} /></div>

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

                <div className="space-y-2 border-t border-gray-50 pt-4 flex-1">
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
                  {eligibleCourses.length > 0 && (
                    <p className="text-[11px] text-gray-500 truncate" title={eligibleCourses.join(', ')}>
                      <span className="font-semibold text-gray-700">Eligible:</span> {eligibleCourses.join(', ')}
                    </p>
                  )}
                  {drive.job_description && (
                    <div className="mt-2 pt-2 border-t border-gray-50">
                      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">Job Description</p>
                      <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">{drive.job_description}</p>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex gap-2">
                  {isApplied ? (
                    <button
                      onClick={e => { e.stopPropagation(); setSelectedId(drive.id); }}
                      className="w-full py-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-all">
                      <CheckCircle size={14} /> {isExternal ? 'Application recorded' : 'Applied'}
                    </button>
                  ) : blockReason ? (
                    <button
                      type="button"
                      disabled
                      title={blockReason}
                      onClick={e => e.stopPropagation()}
                      className="w-full py-2.5 rounded-xl bg-gray-100 text-gray-400 border border-gray-200 text-xs font-semibold cursor-not-allowed">
                      {isClosed ? 'Registration Closed' : 'Not Eligible to Apply'}
                    </button>
                  ) : (
                    <button
                      onClick={e => { e.stopPropagation(); setSelectedId(drive.id); }}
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
const DriveDetail = ({ drive, onBack, blockReason, isAlreadyApplied, onApplied, onRefresh }) => {
  const [applying, setApplying] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [needsRefresh, setNeedsRefresh] = useState(false);
  const [assessmentError, setAssessmentError] = useState('');
  const [reviewNotice, setReviewNotice] = useState('');
  const [ratings, setRatings] = useState(() => new Map());
  const [jdConfirmed, setJdConfirmed] = useState(false);
  const [confirmedPortalUrl, setConfirmedPortalUrl] = useState(null);
  const reviewDialog = useRef(null);

  const keywords = asArray(drive.jd_keywords);
  const { text: highlightedJd, firstMentions } = useMemo(
    () => markJdKeywords(drive.job_description, asArray(drive.jd_keywords)),
    [drive.job_description, drive.jd_keywords]
  );
  const isExternal = Boolean(drive.registration_link?.trim());
  const website = httpUrl(drive.company_website);
  const portalUrl = isAlreadyApplied ? confirmedPortalUrl || httpUrl(drive.registration_link) : null;
  const ratedCount = keywords.filter(keyword => ratings.has(keyword)).length;
  const assessmentReady = ratedCount === keywords.length && jdConfirmed;
  const effectiveJdVersion = Number.isInteger(drive.jd_version) ? drive.jd_version : 1;
  const blocked = blockReason || '';
  const busy = applying || refreshing;
  const canApply = assessmentReady && !isAlreadyApplied && !blocked && !needsRefresh && !busy;

  const refreshRequirements = async () => {
    setRefreshing(true);
    setAssessmentError('');
    try {
      await onRefresh();
      setNeedsRefresh(false);
      setReviewNotice('The requirements changed. Review the updated job description and complete the assessment again.');
    } catch {
      setAssessmentError('Could not load the updated requirements. Refresh the requirements to continue.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleApply = async () => {
    if (!canApply || !reviewDialog.current?.open) return;
    reviewDialog.current.close();
    setApplying(true);
    setAssessmentError('');
    setReviewNotice('');

    try {
      const res = await applyToDrive(drive.id, {
        jd_version: effectiveJdVersion,
        jd_confirmed: jdConfirmed,
        keyword_proficiencies: keywords.map(keyword => ({ keyword, rating: ratings.get(keyword) })),
      });
      if (res?.success !== true) throw new Error(res?.message || 'Application failed.');
      if (res.is_external) setConfirmedPortalUrl(httpUrl(res.external_url));
      onApplied();
    } catch (err) {
      if (err?.response?.data?.code === 'JD_VERSION_CONFLICT') {
        setNeedsRefresh(true);
        setRatings(new Map());
        setJdConfirmed(false);
        await refreshRequirements();
      } else {
        setAssessmentError(err?.response?.data?.message || err?.message || 'Application failed.');
      }
    } finally {
      setApplying(false);
    }
  };

  const jumpToKeyword = (keyword) => {
    const mention = document.getElementById(firstMentions.get(keyword));
    mention?.scrollIntoView({ block: 'center' });
    mention?.focus({ preventScroll: true });
  };

  return (
    <div className="space-y-5 pb-10">
      <div className="flex items-center gap-3 flex-wrap">
        <button type="button" aria-label="Back to drives" onClick={onBack} className="p-2 rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors">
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

        {isAlreadyApplied && (
          <div role="status" className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 border border-emerald-200 bg-emerald-50 px-4 py-2.5 rounded-xl">
            <CheckCircle size={15} /> {isExternal ? 'Placecore application recorded' : 'Applied'}
          </div>
        )}
      </div>

      {/* Details Grid */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <h3 className="text-sm font-semibold text-gray-800">Job Details</h3>
            <StatusBadge status={drive.calculated_status || drive.status || 'Open'} />
          </div>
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
            { label: 'Eligible Batch', value: asArray(drive.eligible_batch).join(', ') },
            { label: 'Courses',      value: asArray(drive.eligible_courses).join(', ') },
            { label: 'Location',     value: asArray(drive.work_locations).join(', ') },
            { label: 'Working Days', value: drive.working_days },
            { label: 'Deadline',     value: fmt(drive.registration_deadline || drive.last_date) },
            { label: 'Drive Date',   value: fmt(drive.drive_date) },
          ].map(({ label, value }) => (value !== undefined && value !== null && value !== '') ? (
            <div key={label} className="bg-gray-50 rounded-xl p-3 border border-gray-100">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">{label}</p>
              <p className="text-sm font-semibold text-gray-800">{value}</p>
            </div>
          ) : null)}
        </div>
        {(drive.company_overview || website) && (
          <section className="px-5 pb-5 space-y-2">
            <h3 className="text-sm font-semibold text-gray-800">About the Company</h3>
            {drive.company_overview && <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-gray-700">{drive.company_overview}</p>}
            {website && (
              <a href={website} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-violet-700 hover:underline">
                <Link size={14} /> Company website
              </a>
            )}
          </section>
        )}
        {keywords.length > 0 && (
          <section className="px-5 pb-5">
            <h3 className="mb-2 text-sm font-semibold text-gray-800">Key Points</h3>
            <ul className="flex flex-wrap gap-2">
              {keywords.map(keyword => (
                <li key={keyword} className="max-w-full break-words rounded-lg bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-800">{keyword}</li>
              ))}
            </ul>
          </section>
        )}
        {drive.job_description && (
          <section className="px-5 pb-5">
            <h3 className="mb-2 text-sm font-semibold text-gray-800">Job Description</h3>
            <p className="whitespace-pre-wrap break-words text-sm text-gray-700 leading-relaxed bg-gray-50 rounded-xl p-4 border border-gray-100">{highlightedJd}</p>
          </section>
        )}
      </div>

      {isAlreadyApplied ? (
        <>
          {isExternal && (
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-violet-100 bg-violet-50 p-5">
              <p className="flex-1 text-sm text-gray-700">
                {portalUrl ? 'Complete your application on the company portal.' : 'The company portal link is unavailable.'}
              </p>
              {portalUrl && (
                <a href={portalUrl} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700">
                  <ExternalLink size={14} /> Open Company Portal
                </a>
              )}
            </div>
          )}
        </>
      ) : (
        <section aria-labelledby="assessment-heading" className="space-y-4 rounded-2xl border border-gray-100 bg-white p-5">
          <h3 id="assessment-heading" className="text-base font-semibold text-gray-900">
            {keywords.length ? 'Key Requirements from the Job Description' : 'Application Acknowledgement'}
          </h3>
          {reviewNotice && <p role="status" className="rounded-xl bg-violet-50 px-4 py-3 text-sm text-violet-900">{reviewNotice}</p>}
          {assessmentError && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{assessmentError}</p>}

          {keywords.length > 0 && (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">Rate your proficiency for each required skill.</p>
              <p role="status" className="text-sm font-semibold text-violet-800">{ratedCount} of {keywords.length} required skills assessed</p>
              <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-600">
                {proficiencyScale.map(({ rating, label }) => <li key={rating}>{rating} · {label}</li>)}
              </ul>
              {keywords.map((keyword, index) => (
                <fieldset key={keyword} disabled={busy || needsRefresh || Boolean(blocked)}
                  className="min-w-0 rounded-xl border border-gray-200 px-3 pb-3">
                  <legend className="max-w-full break-words px-1 text-sm font-semibold text-gray-800">{keyword}</legend>
                  <div className="grid grid-cols-5 gap-2 sm:max-w-64">
                    {proficiencyScale.map(({ rating, label }) => (
                      <label key={rating} className="relative block text-center">
                        <input
                          type="radio"
                          name={`jd-rating-${index}`}
                          value={rating}
                          checked={ratings.get(keyword) === rating}
                          onChange={() => setRatings(previous => new Map(previous).set(keyword, rating))}
                          className="peer absolute inset-0 m-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                        />
                        <span className="pointer-events-none block rounded-lg border border-gray-200 px-2 py-2 text-sm font-semibold text-gray-700 peer-hover:bg-violet-50 peer-checked:border-violet-600 peer-checked:bg-violet-600 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-violet-500 peer-focus-visible:ring-offset-2 peer-disabled:opacity-50">
                          {rating}<span className="sr-only"> {label}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                  {firstMentions.has(keyword) && (
                    <button type="button" onClick={() => jumpToKeyword(keyword)}
                      aria-label={`Find ${keyword} in the job description`}
                      className="mt-2 text-xs font-semibold text-violet-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500">
                      Find in JD
                    </button>
                  )}
                </fieldset>
              ))}
            </div>
          )}

          <label className="flex items-start gap-3 rounded-xl border border-gray-200 p-4 text-sm leading-relaxed text-gray-700">
            <input type="checkbox" checked={jdConfirmed} onChange={e => setJdConfirmed(e.target.checked)}
              disabled={busy || needsRefresh || Boolean(blocked)} className="mt-1 size-4 shrink-0 accent-violet-600" />
            <span>
              I confirm that I have read the company information and job description
              {keywords.length ? ', reviewed the key requirements, and rated my proficiency as accurately as I can.' : '.'}
            </span>
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {blocked && <p className="text-sm text-gray-700">{blocked}</p>}
            {!blocked && !needsRefresh && !assessmentReady && (
              <p className="text-sm text-gray-600">
                {keywords.length ? 'Complete all ratings and confirm your acknowledgement to apply.' : 'Confirm your acknowledgement to apply.'}
              </p>
            )}
            {needsRefresh ? (
              <button type="button" onClick={refreshRequirements} disabled={busy}
                className="ml-auto rounded-xl border border-violet-200 px-4 py-2.5 text-sm font-semibold text-violet-700 hover:bg-violet-50 disabled:opacity-50">
                {refreshing ? 'Refreshing requirements…' : 'Refresh requirements'}
              </button>
            ) : (
              <button type="button" onClick={() => reviewDialog.current.showModal()} disabled={!canApply}
                className="ml-auto inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50">
                {applying && <Loader2 size={15} className="animate-spin" />}
                {applying ? 'Submitting…' : 'Apply Now'}
              </button>
            )}
          </div>
          <dialog ref={reviewDialog} aria-labelledby="review-application-title"
            className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-2xl border border-gray-100 bg-white p-0 shadow-xl backdrop:bg-gray-900/50">
            <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
              <header className="border-b border-gray-100 px-5 py-4">
                <h3 id="review-application-title" className="text-lg font-bold text-gray-900">Review and Confirm Application</h3>
                <p className="mt-1 break-words text-sm text-gray-700">
                  {[drive.company_name || drive.company, drive.job_role || drive.role].filter(Boolean).join(' · ')}
                </p>
              </header>
              <div className="min-h-0 space-y-4 overflow-y-auto px-5 py-4" tabIndex={0} role="region" aria-label="Job description and key points">
                {keywords.length > 0 && (
                  <section>
                    <h4 className="mb-2 text-sm font-semibold text-gray-900">Key Points and Your Ratings</h4>
                    <dl className="divide-y divide-gray-100 rounded-xl border border-gray-100 bg-gray-50 px-3">
                      {keywords.map(keyword => {
                        const rating = ratings.get(keyword);
                        return (
                          <div key={keyword} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2 text-sm">
                            <dt className="min-w-0 break-words font-medium text-gray-900">{keyword}</dt>
                            {rating && <dd className="text-violet-800">{rating} / 5 · {proficiencyScale[rating - 1].label}</dd>}
                          </div>
                        );
                      })}
                    </dl>
                  </section>
                )}
                <section>
                  <h4 className="mb-2 text-sm font-semibold text-gray-900">Job Description</h4>
                  <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-gray-700">
                    {drive.job_description || 'No job description was provided.'}
                  </p>
                </section>
              </div>
              <footer className="flex flex-wrap justify-end gap-2 border-t border-gray-100 px-5 py-4">
                <button type="button" onClick={() => reviewDialog.current.close()}
                  className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50">
                  Back to Assessment
                </button>
                <button type="button" onClick={handleApply} disabled={!canApply}
                  className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50">
                  Confirm and Apply
                </button>
              </footer>
            </div>
          </dialog>
        </section>
      )}
    </div>
  );
};

export default ActiveDrives;
