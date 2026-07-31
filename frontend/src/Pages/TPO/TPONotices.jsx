import React, { useState, useEffect } from 'react';
import { Bell, Send, Trash2, Pin, Loader2, Megaphone, CheckCircle2 } from 'lucide-react';
import { getNotices, createNotice, deleteNotice } from '../../services/tpoService';

const TPONotices = () => {
  const [notices,   setNotices]   = useState([]);
  const [newNotice, setNewNotice] = useState({ title: '', content: '' });
  const [posting,   setPosting]   = useState(false);
  const [loading,   setLoading]   = useState(true);
  const [feedback,  setFeedback]  = useState('');

  // 1. Fetch Notices from Database on Load
  const fetchNotices = async () => {
    try {
      setLoading(true);
      const data = await getNotices();
      setNotices(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch notices:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  // 2. Post / Edit Notice to Backend
  const handlePost = async (e) => {
    e.preventDefault();
    if (!newNotice.title.trim() || !newNotice.content.trim()) return;

    setPosting(true);
    setFeedback('');
    try {
      const res = await createNotice(newNotice);
      if (res.data) {
        setNotices(prev => [res.data, ...prev.filter(n => n.id !== res.data.id)]);
      } else {
        await fetchNotices();
      }
      setNewNotice({ title: '', content: '' });
      setFeedback('Notice posted and stored in database successfully.');
      setTimeout(() => setFeedback(''), 4000);
    } catch (err) {
      alert("Failed to post notice. Please check your network or token.");
    } finally {
      setPosting(false);
    }
  };

  // 3. Toggle Pin Status in DB
  const togglePin = async (notice) => {
    try {
      const updated = {
        id: notice.id,
        title: notice.title,
        content: notice.content,
        is_pinned: !notice.is_pinned
      };
      await createNotice(updated);
      setNotices(n => n.map(x => x.id === notice.id ? { ...x, is_pinned: !notice.is_pinned } : x));
    } catch (err) {
      console.error("Pin toggle failed:", err);
    }
  };

  // 4. Delete from DB
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this notice permanently?")) return;
    try {
      await deleteNotice(id);
      setNotices(n => n.filter(x => x.id !== id));
    } catch (err) {
      alert("Delete failed. Please try again.");
    }
  };

  const sorted = [...notices].sort((a, b) => Number(b.is_pinned || false) - Number(a.is_pinned || false));

  return (
    <div className="space-y-6 pb-10 font-sans tracking-tight">
      <div className="flex justify-between items-end flex-wrap gap-4">
        <div>
          <p className="text-[11px] font-bold text-teal-500 uppercase tracking-widest mb-1.5">Communications</p>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Notice Board</h2>
          <p className="text-sm text-gray-400 mt-1">Broadcast announcements to students and review historical posts.</p>
        </div>
      </div>

      {feedback && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
          <CheckCircle2 size={16} className="text-emerald-600 flex-shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Post form */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-2.5">
          <div className="w-7 h-7 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center"><Bell size={14} /></div>
          <h3 className="text-sm font-semibold text-gray-800">Post New Announcement</h3>
        </div>
        <form onSubmit={handlePost} className="p-5 space-y-4">
          <input
            type="text" placeholder="Subject / Title"
            value={newNotice.title} onChange={e => setNewNotice({ ...newNotice, title: e.target.value })}
            className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400/30 outline-none transition-all"
          />
          <textarea
            rows={3} placeholder="Type your announcement content here…"
            value={newNotice.content} onChange={e => setNewNotice({ ...newNotice, content: e.target.value })}
            className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400/30 outline-none transition-all resize-none"
          />
          <div className="flex justify-end">
            <button type="submit" disabled={posting}
              className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition-all shadow-sm">
              {posting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
              {posting ? 'Publishing...' : 'Send Notice'}
            </button>
          </div>
        </form>
      </div>

      {/* Posted Notices list */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Posted Notices ({sorted.length})</h3>
        </div>

        {loading ? (
          <div className="py-16 text-center text-gray-400 flex items-center justify-center gap-2">
            <Loader2 size={18} className="animate-spin text-teal-600" />
            <span className="text-sm">Fetching Notice Board...</span>
          </div>
        ) : sorted.length === 0 ? (
          <div className="py-16 text-center bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
             <Megaphone className="mx-auto text-gray-300 mb-3" size={32} />
             <p className="text-sm font-medium text-gray-400">No announcements posted yet.</p>
          </div>
        ) : sorted.map(notice => (
          <div key={notice.id}
            className={`rounded-2xl border p-5 flex justify-between items-start transition-all ${
              notice.is_pinned ? 'bg-teal-50/70 border-teal-200' : 'bg-white border-gray-100 shadow-sm'
            }`}>
            <div className="flex-1 min-w-0 pr-4">
              <div className="flex items-center gap-2.5 mb-1 flex-wrap">
                {notice.is_pinned && <Pin size={12} className="text-teal-600 fill-teal-600" />}
                <h4 className={`font-bold text-sm ${notice.is_pinned ? 'text-teal-900' : 'text-gray-800'}`}>{notice.title}</h4>
                <span className="text-[10px] font-bold text-gray-400 bg-white px-2 py-0.5 rounded-lg border border-gray-100 uppercase">
                  {new Date(notice.created_at || Date.now()).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              </div>
              <p className="text-sm text-gray-600 mt-1 leading-relaxed whitespace-pre-line">{notice.content}</p>
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button onClick={() => togglePin(notice)}
                title={notice.is_pinned ? 'Unpin Notice' : 'Pin Notice'}
                className={`p-2 rounded-xl transition-colors ${notice.is_pinned ? 'text-teal-600 bg-teal-100/80' : 'text-gray-300 hover:text-gray-600 hover:bg-gray-100'}`}>
                <Pin size={15} />
              </button>
              <button onClick={() => handleDelete(notice.id)}
                title="Delete Notice"
                className="p-2 rounded-xl text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors">
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TPONotices;