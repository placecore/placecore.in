import React, { useState, useEffect } from 'react';
import { Bell, Pin, Loader2, Megaphone, Calendar } from 'lucide-react';
import { getNotices } from '../../services/studentService';

const fmt = (d) => {
  if (!d) return '';
  try { return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
  catch { return d; }
};

const StudentNotices = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const data = await getNotices();
      setNotices(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch student notices:", err);
      setNotices([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const FILTERS = ['All', 'Pinned'];

  const filteredNotices = notices.filter(notice => {
    if (filter === 'Pinned') return notice.is_pinned;
    return true;
  });

  const sortedNotices = [...filteredNotices].sort((a, b) => Number(b.is_pinned || false) - Number(a.is_pinned || false));

  return (
    <div className="space-y-6 pb-10 font-sans tracking-tight">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-[11px] font-bold text-violet-500 uppercase tracking-widest mb-1.5">Student</p>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Notice Board</h2>
          <p className="text-sm text-gray-400 mt-1">Important announcements and updates from your placement office.</p>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize transition-all ${
                filter === f ? 'bg-violet-600 text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-500 hover:bg-gray-50'
              }`}>
              {f === 'All' ? 'All Notices' : 'Pinned Only'}
            </button>
          ))}
        </div>
        <span className="text-xs font-medium text-gray-400">
          Showing {sortedNotices.length} announcement{sortedNotices.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="py-16 text-center text-gray-400 flex flex-col items-center justify-center gap-3 bg-white rounded-2xl border border-gray-100">
            <Loader2 size={24} className="animate-spin text-violet-600" />
            <span className="text-sm font-medium">Fetching announcements...</span>
          </div>
        ) : sortedNotices.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-2xl border border-gray-100 p-8">
            <div className="w-12 h-12 bg-violet-50 text-violet-500 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <Megaphone size={24} />
            </div>
            <h3 className="text-base font-bold text-gray-800 mb-1">No Notices Found</h3>
            <p className="text-sm text-gray-400 max-w-sm mx-auto">
              {filter === 'Pinned' 
                ? 'There are currently no pinned notices from your placement office.' 
                : 'No announcements have been published by your college placement office yet.'}
            </p>
          </div>
        ) : (
          sortedNotices.map(notice => (
            <div key={notice.id} 
              className={`bg-white rounded-2xl border transition-all p-5 hover:shadow-md ${
                notice.is_pinned ? 'border-violet-200 bg-violet-50/30' : 'border-gray-100'
              }`}>
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${
                  notice.is_pinned ? 'bg-violet-100 text-violet-700' : 'bg-gray-100 text-gray-600'
                }`}>
                  {notice.is_pinned ? <Pin size={18} className="fill-violet-700" /> : <Bell size={18} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 flex-wrap mb-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      {notice.is_pinned && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-violet-700 bg-violet-100 px-2 py-0.5 rounded-md">
                          <Pin size={10} className="fill-violet-700" /> Pinned
                        </span>
                      )}
                      <h3 className="text-base font-bold text-gray-900 leading-snug">{notice.title}</h3>
                    </div>
                    <span className="text-[11px] font-semibold text-gray-400 bg-gray-50 border border-gray-100 px-2.5 py-1 rounded-lg flex items-center gap-1 flex-shrink-0">
                      <Calendar size={12} />
                      {fmt(notice.created_at)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line mt-2">
                    {notice.content || notice.body}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default StudentNotices;