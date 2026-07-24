import React, { useState } from 'react';
import { Bell, Info, AlertTriangle, CheckCircle } from 'lucide-react';
 
// Mock notices — replace with API when endpoint ready
const MOCK_NOTICES = [
  { id: 1, type: 'info',    title: 'Campus Placement Drive - TCS',        body: 'TCS will be conducting a placement drive on 15th April 2026. Eligible students with CGPA ≥ 7.0 can register.', date: '2026-03-20' },
  { id: 2, type: 'warning', title: 'Resume Submission Deadline',           body: 'Please submit your updated resume to the TPO office by 25th March 2026 for upcoming drives.', date: '2026-03-18' },
  { id: 3, type: 'success', title: 'Infosys Results Announced',            body: 'Congratulations to all selected students. Offer letters will be sent to your registered email within 7 working days.', date: '2026-03-15' },
  { id: 4, type: 'info',    title: 'Pre-Placement Talk - Google',          body: 'Google will be hosting a pre-placement talk on 28th March 2026 at Seminar Hall. Attendance is mandatory for interested students.', date: '2026-03-12' },
];
 
const ICON_MAP = {
  info:    { icon: Info,          bg: 'bg-blue-50',    text: 'text-blue-600',    border: 'border-blue-100'    },
  warning: { icon: AlertTriangle, bg: 'bg-amber-50',   text: 'text-amber-600',   border: 'border-amber-100'   },
  success: { icon: CheckCircle,   bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100' },
};
 
const fmt = (d) => {
  if (!d) return '';
  try { return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
  catch { return d; }
};
 
const StudentNotices = () => {
  const [filter, setFilter] = useState('All');
  const FILTERS = ['All', 'info', 'warning', 'success'];
 
  const filtered = MOCK_NOTICES.filter(n => filter === 'All' || n.type === filter);
 
  return (
    <div className="space-y-6 pb-10">
      <div>
        <p className="text-[11px] font-bold text-violet-500 uppercase tracking-widest mb-1.5">Student</p>
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Notice Board</h2>
        <p className="text-sm text-gray-400 mt-1">Important announcements from your placement office.</p>
      </div>
 
      <div className="flex gap-2 flex-wrap">
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize transition-all ${
              filter === f ? 'bg-violet-600 text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-500 hover:bg-gray-50'
            }`}>{f === 'All' ? 'All Notices' : f === 'info' ? 'General' : f === 'warning' ? 'Urgent' : 'Results'}</button>
        ))}
      </div>
 
      <div className="space-y-4">
        {filtered.map(notice => {
          const { icon: Icon, bg, text, border } = ICON_MAP[notice.type] || ICON_MAP.info;
          return (
            <div key={notice.id} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-all">
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 ${bg} ${border} border rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5`}>
                  <Icon size={18} className={text} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <h3 className="text-sm font-bold text-gray-900">{notice.title}</h3>
                    <span className="text-[11px] text-gray-400 flex-shrink-0">{fmt(notice.date)}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1.5 leading-relaxed">{notice.body}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
 
export default StudentNotices;