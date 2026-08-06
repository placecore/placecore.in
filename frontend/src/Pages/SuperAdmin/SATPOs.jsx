import React, { useState, useEffect } from 'react';
import { getTPOs, addTPO, deleteTPO, toggleTPOStatus, getColleges } from '../../services/adminService';
import { Trash2, UserPlus, Mail, Building2, Search, Loader2, UserCog, X, ChevronLeft, ChevronRight, Eye, Phone, Calendar, ShieldCheck, Ban } from 'lucide-react';

/* ── Badge ── */
const Badge = ({ status }) => {
  const s = {
    Active:   'bg-emerald-50 text-emerald-700 border border-emerald-200',
    Invited:  'bg-amber-50 text-amber-700 border border-amber-200',
    Inactive: 'bg-red-50 text-red-600 border border-red-200',
  };
  const dot = { Active: 'bg-emerald-500 animate-pulse', Invited: 'bg-amber-500', Inactive: 'bg-red-500' };
  const st = status || 'Active';
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${s[st] || s.Inactive}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot[st] || 'bg-red-500'}`} />
      {st}
    </span>
  );
};

/* ── View TPO Details Modal ── */
const ViewTPOModal = ({ tpo, colleges, onClose }) => {
  if (!tpo) return null;
  const colName = tpo.colleges?.college_name || tpo.college_name || (colleges.find(c => c.id === tpo.college_id)?.college_name) || '—';
  const colCode = tpo.colleges?.college_code || (colleges.find(c => c.id === tpo.college_id)?.college_code) || '';

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 font-sans">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 border border-teal-100 flex items-center justify-center font-bold text-lg flex-shrink-0">
              {(tpo.full_name || tpo.name || 'T').charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">{tpo.full_name || tpo.name || 'TPO Profile'}</h3>
              <p className="text-xs text-teal-600 font-semibold">{tpo.designation || 'Placement Officer'} · {tpo.department || 'Training & Placement'}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Details Grid */}
        <div className="p-6 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Official Email</p>
              <p className="font-bold text-gray-800 truncate mt-0.5">{tpo.email || '—'}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Phone Number</p>
              <p className="font-bold text-gray-800 truncate mt-0.5">{tpo.phone || '—'}</p>
            </div>
          </div>

          <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100 space-y-1">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Assigned Institution</p>
            <p className="font-bold text-gray-800 text-sm">{colName}</p>
            {colCode && <p className="text-[10px] font-mono text-gray-400">Code: {colCode}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Account Status</p>
              <div className="mt-1"><Badge status={tpo.status} /></div>
            </div>
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Onboarded Date</p>
              <p className="font-bold text-gray-800 truncate mt-1">
                {tpo.created_at ? new Date(tpo.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-gray-100 bg-gray-50/50">
          <button onClick={onClose} className="w-full py-2 text-xs font-semibold text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl transition-colors">
            Close View
          </button>
        </div>
      </div>
    </div>
  );
};

const SATPOs = () => {
  const [tpos,         setTpos]         = useState([]);
  const [colleges,     setColleges]     = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [showModal,    setShowModal]    = useState(false);
  const [searchTerm,   setSearchTerm]   = useState('');
  const [currentPage,  setCurrentPage]  = useState(1);
  const [selectedTPO,  setSelectedTPO]  = useState(null);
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

  const handleToggleStatus = async (tpo) => {
    const nextStatus = tpo.status === 'Inactive' ? 'Active' : 'Inactive';
    try {
      await toggleTPOStatus(tpo.id, nextStatus);
      setTpos(prev => prev.map(t => t.id === tpo.id ? { ...t, status: nextStatus } : t));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update TPO status.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to disable (deactivate) this TPO account?')) {
      try {
        const res = await deleteTPO(id);
        setTpos(prev => prev.map(tpo => tpo.id === id ? { ...tpo, status: 'Inactive' } : tpo));
        alert(res.message || 'TPO account disabled successfully.');
      } catch (error) { 
        console.error('Disable TPO Error:', error);
        alert(error.response?.data?.message || 'Failed to disable TPO.'); 
      }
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
          <UserPlus size={15} /> Add New TPO
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <div className="relative max-w-sm">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by TPO name or email…"
            value={searchTerm}
            onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 placeholder-gray-400 transition-all"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-teal-50 text-teal-600 rounded-lg flex items-center justify-center">
              <UserCog size={14} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-800">Placement Officers</h3>
              <p className="text-[11px] text-gray-400">Showing {filteredTPOs.length} of {tpos.length} TPOs</p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {filteredTPOs.length === 0 ? (
            <div className="py-16 flex flex-col items-center gap-3 text-center">
              <div className="w-12 h-12 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-center">
                <UserCog size={22} className="text-gray-300" />
              </div>
              <p className="text-sm font-semibold text-gray-400">No TPOs found</p>
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-gray-50/80 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                  <th className="px-5 py-3">TPO Details</th>
                  <th className="px-4 py-3">Assigned College</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {currentItems.map((tpo, idx) => {
                  const name    = tpo.full_name || tpo.name || 'TPO User';
                  const email   = tpo.email || '—';
                  const colName = tpo.colleges?.college_name || tpo.college_name || (colleges.find(c => c.id === tpo.college_id)?.college_name) || 'N/A';
                  return (
                    <tr key={tpo.id || idx} className="hover:bg-gray-50/60 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                            {name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800">{name}</p>
                            <p className="text-xs text-gray-400">{email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs font-semibold text-gray-700">
                        {colName}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <Badge status={tpo.status} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedTPO(tpo)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                            title="View TPO Details"
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            onClick={() => handleToggleStatus(tpo)}
                            className={`p-1.5 rounded-lg transition-colors ${
                              tpo.status !== 'Inactive'
                                ? 'text-amber-500 hover:text-amber-700 hover:bg-amber-50'
                                : 'text-emerald-500 hover:text-emerald-700 hover:bg-emerald-50'
                            }`}
                            title={tpo.status !== 'Inactive' ? 'Disable TPO' : 'Enable TPO'}
                          >
                            <Ban size={15} />
                          </button>
                          <button
                            onClick={() => handleDelete(tpo.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Deactivate TPO"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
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

      {/* View TPO Details Modal */}
      {selectedTPO && (
        <ViewTPOModal
          tpo={selectedTPO}
          colleges={colleges}
          onClose={() => setSelectedTPO(null)}
        />
      )}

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