import React, { useState, useEffect } from 'react';
import { Bell, Send, Trash2, Pin, Loader2, Megaphone } from 'lucide-react';
 
const BASE = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
 
const TPONotices = () => {
  const [notices,    setNotices]    = useState([]);
  const [newNotice,  setNewNotice]  = useState({ title: '', content: '' });
  const [posting,    setPosting]    = useState(false);
  const [loading,    setLoading]    = useState(true);
 
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
 
  // Fetch notices
  const fetchNotices = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/tpo/get-notices`, { headers });
      if (!res.ok) throw new Error('API not available');
      const data = await res.json();
      // Normalize is_pinned → isPinned
      const normalized = (Array.isArray(data) ? data : data.notices || []).map(n => ({
        ...n,
        isPinned: n.isPinned ?? n.is_pinned ?? false,
      }));
      setNotices(normalized);
    } catch {
      // API not ready — use empty list, notices can still be posted locally
      setNotices([]);
    } finally {
      setLoading(false);
    }
  };
 
  useEffect(() => { fetchNotices(); }, []);

  // Post notice
  const handlePost = async (e) => {
    e.preventDefault();
    if (!newNotice.title.trim() || !newNotice.content.trim()) return;
    setPosting(true);
    try {
      const res = await fetch(`${BASE}/api/tpo/create-notice`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ title: newNotice.title, content: newNotice.content }),
      });
      if (res.ok) {
        const data = await res.json();
        const notice = data.notice || data;
        setNotices(prev => [{ ...notice, isPinned: notice.is_pinned ?? false }, ...prev]);
      } else {
        // Fallback: add locally
        setNotices(prev => [{
          id: Date.now().toString(),
          title: newNotice.title,
          content: newNotice.content,
          isPinned: false,
          created_at: new Date().toISOString(),
          _local: true,
        }, ...prev]);
      }
      setNewNotice({ title: '', content: '' });
    } catch {
      // Add locally if backend not available
      setNotices(prev => [{
        id: Date.now().toString(),
        title: newNotice.title,
        content: newNotice.content,
        isPinned: false,
        created_at: new Date().toISOString(),
        _local: true,
      }, ...prev]);
      setNewNotice({ title: '', content: '' });
    } finally {
      setPosting(false);
    }
  };
 
  // Toggle pin
  const togglePin = async (id, currentStatus) => {
    setNotices(n => n.map(x => x.id === id ? { ...x, isPinned: !currentStatus } : x));
    try {
      await fetch(`${BASE}/api/tpo/notice/${id}/pin`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ isPinned: !currentStatus, is_pinned: !currentStatus }),
      });
    } catch { /* keep local state change */ }
  };
 
  // Delete notice
  const handleDelete = async (id, isLocal) => {
    if (!window.confirm('Delete this notice permanently?')) return;
    setNotices(n => n.filter(x => x.id !== id));
    if (!isLocal) {
      try {
        fetch(`${BASE}/api/tpo/delete-notice/${id}`, { method: 'DELETE', headers });
      } catch { /* already removed from UI */ }
    }
  };
 
  const sorted = [...notices].sort((a, b) => Number(b.isPinned) - Number(a.isPinned));
 
  return (
    <div className="space-y-6 pb-10">
      <div className="flex justify-between items-end">
        <div>
          <p className="text-[11px] font-bold text-teal-500 uppercase tracking-widest mb-1.5">Communications</p>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Notice Board</h2>
          <p className="text-sm text-gray-400 mt-1">Broadcast updates to all students instantly.</p>
        </div>
      </div>
 
      {/* Post form */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-2.5">
          <div className="w-7 h-7 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center"><Bell size={14} /></div>
          <h3 className="text-sm font-semibold text-gray-800">Post New Announcement</h3>
        </div>
        <form onSubmit={handlePost} className="p-5 space-y-4">
          <input type="text" placeholder="Subject / Title"
            value={newNotice.title} onChange={e => setNewNotice({ ...newNotice, title: e.target.value })}
            className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400/30 transition-all" />
          <textarea rows={3} placeholder="Type your message here…"
            value={newNotice.content} onChange={e => setNewNotice({ ...newNotice, content: e.target.value })}
            className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400/30 transition-all resize-none" />
          <div className="flex justify-end">
            <button type="submit" disabled={posting}
              className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition-all shadow-sm">
              {posting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
              {posting ? 'Posting...' : 'Send Notice'}
            </button>
          </div>
        </form>
      </div>
 
      {/* Notices list */}
      <div className="space-y-3">
        {loading ? (
          <div className="py-20 text-center text-gray-400">
            <Loader2 className="animate-spin mx-auto mb-2" size={24} />
            <p className="text-sm">Loading notices...</p>
          </div>
        ) : sorted.length === 0 ? (
          <div className="py-20 text-center bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
            <Megaphone className="mx-auto text-gray-300 mb-3" size={32} />
            <p className="text-sm font-medium text-gray-400">No announcements posted yet.</p>
          </div>
        ) : sorted.map(notice => (
          <div key={notice.id}
            className={`rounded-2xl border p-5 flex justify-between items-start transition-all ${
              notice.isPinned ? 'bg-teal-50 border-teal-200' : 'bg-white border-gray-100 shadow-sm'
            }`}>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2.5 mb-1 flex-wrap">
                {notice.isPinned && <Pin size={12} className="text-teal-600 fill-teal-600" />}
                <h4 className={`font-bold text-sm ${notice.isPinned ? 'text-teal-900' : 'text-gray-800'}`}>
                  {notice.title}
                </h4>
                {notice._local && (
                  <span className="text-[10px] font-bold text-amber-500 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-100">Local</span>
                )}
                <span className="text-[10px] font-bold text-gray-400 bg-white px-2 py-0.5 rounded-lg border border-gray-100 uppercase">
                  {new Date(notice.created_at || Date.now()).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-1 leading-relaxed">{notice.content}</p>
            </div>
            <div className="flex items-center gap-1.5 ml-4">
              <button onClick={() => togglePin(notice.id, notice.isPinned)}
                className={`p-2 rounded-lg transition-colors ${notice.isPinned ? 'text-teal-600 bg-teal-100' : 'text-gray-300 hover:text-gray-600 hover:bg-gray-100'}`}>
                <Pin size={15} />
              </button>
              <button onClick={() => handleDelete(notice.id, notice._local)}
                className="p-2 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors">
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