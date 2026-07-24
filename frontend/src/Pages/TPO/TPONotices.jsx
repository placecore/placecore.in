import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Bell, Send, Trash2, Pin, Loader2, Megaphone } from 'lucide-react';

const TPONotices = () => {
  const [notices, setNotices] = useState([]);
  const [newNotice, setNewNotice] = useState({ title: '', content: '' });
  const [posting, setPosting] = useState(false);
  const [loading, setLoading] = useState(true);

  // 1. Fetch Notices from Database on Load
  const fetchNotices = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:5000/api/tpo/notices', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setNotices(res.data);
    } catch (err) {
      console.error("Failed to fetch notices:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNotices(); }, []);

  // 2. Post Notice to Backend
  const handlePost = async (e) => {
    e.preventDefault();
    if (!newNotice.title.trim() || !newNotice.content.trim()) return;

    setPosting(true);
    try {
      const res = await axios.post('http://localhost:5000/api/tpo/add-notice', newNotice, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      
      // Update UI with the newly created notice from DB
      setNotices(prev => [res.data, ...prev]);
      setNewNotice({ title: '', content: '' });
    } catch (err) {
      alert("Failed to post notice. Check your backend.");
    } finally {
      setPosting(false);
    }
  };

  // 3. Toggle Pin Status in DB
  const togglePin = async (id, currentStatus) => {
    try {
      await axios.patch(`http://localhost:5000/api/tpo/notice/${id}/pin`, { isPinned: !currentStatus }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setNotices(n => n.map(x => x.id === id ? { ...x, isPinned: !currentStatus } : x));
    } catch (err) {
      console.error("Pin toggle failed");
    }
  };

  // 4. Delete from DB
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this notice permanently?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/tpo/notice/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setNotices(n => n.filter(x => x.id !== id));
    } catch (err) {
      alert("Delete failed");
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
          <input
            type="text" placeholder="Subject / Title"
            value={newNotice.title} onChange={e => setNewNotice({ ...newNotice, title: e.target.value })}
            className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400/30 outline-none transition-all"
          />
          <textarea
            rows={3} placeholder="Type your message here…"
            value={newNotice.content} onChange={e => setNewNotice({ ...newNotice, content: e.target.value })}
            className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400/30 outline-none transition-all resize-none"
          />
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
          <div className="py-20 text-center text-gray-400"><Loader2 className="animate-spin mx-auto mb-2" /> Loading Notices...</div>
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
                <h4 className={`font-bold text-sm ${notice.isPinned ? 'text-teal-900' : 'text-gray-800'}`}>{notice.title}</h4>
                <span className="text-[10px] font-bold text-gray-400 bg-white px-2 py-0.5 rounded-lg border border-gray-100 uppercase">
                  {new Date(notice.created_at || Date.now()).toLocaleDateString()}
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-1 leading-relaxed">{notice.content}</p>
            </div>
            <div className="flex items-center gap-1.5 ml-4">
              <button onClick={() => togglePin(notice.id, notice.isPinned)}
                className={`p-2 rounded-lg transition-colors ${notice.isPinned ? 'text-teal-600 bg-teal-100' : 'text-gray-300 hover:text-gray-600 hover:bg-gray-100'}`}>
                <Pin size={15} />
              </button>
              <button onClick={() => handleDelete(notice.id)}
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