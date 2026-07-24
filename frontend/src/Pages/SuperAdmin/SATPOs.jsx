import React, { useState, useEffect } from 'react';
import { getTPOs, addTPO, deleteTPO, getColleges } from '../../services/adminService';
import { Trash2, UserPlus, Mail, Building2, Search, Loader2, UserCog, X, ChevronLeft, ChevronRight } from 'lucide-react';

/* ── Badge ── */
const Badge = ({ status }) => {
  const s = {
    Active:  'bg-emerald-50 text-emerald-700 border border-emerald-200',
    Invited: 'bg-amber-50 text-amber-700 border border-amber-200',
  };
  const dot = { Active: 'bg-emerald-500 animate-pulse', Invited: 'bg-amber-500' };
  const st = status || 'Invited';
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${s[st] || s.Invited}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot[st] || 'bg-amber-500'}`} />
      {st}
    </span>
  );
};

const SATPOs = () => {
  const [tpos,         setTpos]         = useState([]);
  const [colleges,     setColleges]     = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [showModal,    setShowModal]    = useState(false);
  const [searchTerm,   setSearchTerm]   = useState('');
  const [currentPage,  setCurrentPage]  = useState(1);
  const itemsPerPage = 6;

  const [newTPO, setNewTPO] = useState({ full_name: '', email: '', college_id: '' });

  useEffect(() => { fetchInitialData(); }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [tpoData, collegeData] = await Promise.all([getTPOs(), getColleges()]);
      setTpos(tpoData || []);
      setColleges(collegeData || []);
    } catch (error) { console.error('Error loading data:', error); }
    finally { setLoading(false); }
  };

  const handleAddTPO = async (e) => {
    e.preventDefault();
    if (!newTPO.full_name || !newTPO.email || !newTPO.college_id) {
      alert('Please fill in Full Name, Email, and select a College.');
      return;
    }
    try {
      const response = await addTPO(newTPO);
      const insertedData = Array.isArray(response.data) ? response.data[0] : response.data;
      const addedTPO = {
        ...insertedData,
        colleges: { college_name: colleges.find(c => c.id === newTPO.college_id)?.college_name }
      };
      setTpos([addedTPO, ...tpos]);
      setShowModal(false);
      setNewTPO({ full_name: '', email: '', college_id: '' });
      alert(response.message || 'TPO Account Created Successfully!');
    } catch (error) { 
      console.error('Add TPO Error:', error); 
      alert(error.response?.data?.message || 'Failed to create TPO.'); 
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this TPO account?')) {
      try {
        await deleteTPO(id);
        setTpos(prev => prev.filter(tpo => tpo.id !== id));
      } catch (error) { alert('Failed to delete TPO.'); }
    }
  };

  const filteredTPOs = tpos.filter(tpo =>
    tpo.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tpo.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages     = Math.ceil(filteredTPOs.length / itemsPerPage);
  const currentItems   = filteredTPOs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <Loader2 className="animate-spin text-blue-600" size={28} />
    </div>
  );

  return (
    <div className="space-y-6 pb-10">

      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-[11px] font-bold text-blue-500 uppercase tracking-widest mb-1.5">Super Admin</p>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">TPO Management</h2>
          <p className="text-sm text-gray-400 mt-1">Manage Training &amp; Placement Officers across colleges.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow-sm shadow-blue-200 hover:-translate-y-px"
        >
          <UserPlus size={15} /> Create TPO Account
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <div className="relative max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search by name or email…"
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 placeholder-gray-400 transition-all"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-2.5">
          <div className="w-7 h-7 bg-teal-50 text-teal-600 rounded-lg flex items-center justify-center"><UserCog size={14} /></div>
          <div>
            <h3 className="text-sm font-semibold text-gray-800">Placement Officers</h3>
            <p className="text-[11px] text-gray-400">{filteredTPOs.length} officer{filteredTPOs.length !== 1 ? 's' : ''} found</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          {currentItems.length === 0 ? (
            <div className="py-16 flex flex-col items-center gap-3 text-center">
              <div className="w-12 h-12 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-center">
                <UserCog size={22} className="text-gray-300" />
              </div>
              <p className="text-sm font-semibold text-gray-400">No TPOs found</p>
              <p className="text-xs text-gray-400">Try creating one or adjusting your search.</p>
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-gray-50/80 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                  <th className="px-5 py-3">Officer</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">College</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {currentItems.map(tpo => (
                  <tr key={tpo.id} className="hover:bg-gray-50/60 transition-colors group">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                          {(tpo.full_name || 'T').charAt(0).toUpperCase()}
                        </div>
                        <span className="font-semibold text-gray-800 text-sm">{tpo.full_name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2 text-gray-500 text-sm">
                        <Mail size={13} className="text-gray-400 flex-shrink-0" />
                        {tpo.email}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-gray-50 text-gray-700 border border-gray-100">
                        <Building2 size={11} /> {tpo.colleges?.college_name || 'Unknown'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => handleDelete(tpo.id)}
                        className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
                        title="Delete TPO"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-5 py-3 border-t border-gray-50 bg-gray-50/40 flex items-center justify-between">
            <p className="text-[11px] text-gray-400">Page {currentPage} of {totalPages}</p>
            <div className="flex items-center gap-2">
              <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}
                className="p-1.5 rounded-lg border border-gray-200 text-gray-400 hover:bg-gray-100 disabled:opacity-40 transition-colors">
                <ChevronLeft size={14} />
              </button>
              <span className="text-xs font-semibold text-gray-600 px-1">{currentPage} / {totalPages}</span>
              <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}
                className="p-1.5 rounded-lg border border-gray-200 text-gray-400 hover:bg-gray-100 disabled:opacity-40 transition-colors">
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create TPO Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-gray-100">

            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-gray-900">Create TPO Account</h3>
                <p className="text-[11px] text-teal-500 font-semibold uppercase tracking-widest mt-0.5">Invite Placement Officer</p>
              </div>
              <button onClick={() => setShowModal(false)} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddTPO} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Full Name</label>
                <div className="relative">
                  <UserCog size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="text" placeholder="e.g. John Doe" required
                    className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 focus:bg-white placeholder-gray-400 transition-all"
                    value={newTPO.full_name}
                    onChange={e => setNewTPO({ ...newTPO, full_name: e.target.value })} />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Official Email</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="email" placeholder="tpo@college.edu" required
                    className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 focus:bg-white placeholder-gray-400 transition-all"
                    value={newTPO.email}
                    onChange={e => setNewTPO({ ...newTPO, email: e.target.value })} />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Assign College</label>
                <div className="relative">
                  <Building2 size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <select required
                    className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 text-gray-700 transition-all"
                    value={newTPO.college_id}
                    onChange={e => setNewTPO({ ...newTPO, college_id: e.target.value })}>
                    <option value="">Select a college…</option>
                    {colleges.map(col => (
                      <option key={col.id} value={col.id}>{col.college_name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2.5 text-sm font-semibold text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors">
                  Cancel
                </button>
                <button type="submit" className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow-sm shadow-blue-200">
                  <UserPlus size={14} /> Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SATPOs;