import React, { useState, useEffect } from 'react';
import { getColleges, addCollege, deleteCollege, toggleCollegeStatus, getTPOs, getStudents } from '../../services/adminService';
import {
  Search, Plus, Building2, Globe, LayoutGrid, X,
  ChevronLeft, ChevronRight, Trash2, Loader2, AlertTriangle,
  Eye, MapPin, Hash, UserCog, Ban
} from 'lucide-react';

/* ── Badge ── */
const Badge = ({ status }) => {
  const s = status === 'Inactive'
    ? 'bg-red-50 text-red-600 border border-red-200'
    : 'bg-emerald-50 text-emerald-700 border border-emerald-200';
  const dot = status === 'Inactive' ? 'bg-red-500' : 'bg-emerald-500 animate-pulse';
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${s}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {status || 'Active'}
    </span>
  );
};

/* ── Delete Confirm Modal ── */
const DeleteModal = ({ college, onConfirm, onCancel, loading }) => (
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm border border-gray-100 overflow-hidden">
      <div className="p-6 text-center">
        <div className="w-12 h-12 rounded-2xl bg-red-50 mx-auto mb-4 flex items-center justify-center">
          <AlertTriangle size={22} className="text-red-500" />
        </div>
        <h3 className="text-base font-bold text-gray-900 mb-1">Delete College?</h3>
        <p className="text-sm text-gray-400 leading-relaxed">
          Are you sure you want to delete{' '}
          <span className="font-semibold text-gray-700">{college.college_name || college.name}</span>?
          This action cannot be undone.
        </p>
      </div>
      <div className="px-6 pb-6 flex gap-3">
        <button
          onClick={onCancel}
          className="flex-1 px-4 py-2.5 text-sm font-semibold text-gray-500 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          disabled={loading}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-red-500 hover:bg-red-600 rounded-xl transition-all disabled:opacity-60"
        >
          {loading && <Loader2 size={14} className="animate-spin" />}
          Yes, Delete
        </button>
      </div>
    </div>
  </div>
);

/* ── View College Modal ── */
const ViewCollegeModal = ({ college, onClose }) => (
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-gray-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center font-bold text-base flex-shrink-0">
            {(college.college_name || college.name || '?').charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-900">{college.college_name || college.name}</h3>
            <span className="text-[10px] font-mono font-bold text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-md">
              {college.college_code || college.code}
            </span>
          </div>
        </div>
        <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
          <X size={16} />
        </button>
      </div>
      <div className="p-6 grid grid-cols-2 gap-4">
        {[
          { label: 'College Name', value: college.college_name || college.name || '—', icon: Building2, ic: 'bg-blue-50 text-blue-600'    },
          { label: 'College Code', value: college.college_code || college.code || '—', icon: Hash,      ic: 'bg-gray-50 text-gray-500'    },
          { label: 'City',         value: college.city  || '—',                        icon: MapPin,    ic: 'bg-violet-50 text-violet-600' },
          { label: 'State',        value: college.state || '—',                        icon: Globe,     ic: 'bg-teal-50 text-teal-600'    },
        ].map(({ label, value, icon: Icon, ic }) => (
          <div key={label} className="bg-gray-50 rounded-xl p-3.5 flex items-center gap-3 border border-gray-100">
            <div className={`p-2 rounded-lg ${ic} flex-shrink-0`}><Icon size={14} /></div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</p>
              <p className="text-sm font-semibold text-gray-800 truncate mt-0.5">{value}</p>
            </div>
          </div>
        ))}
        <div className="col-span-2 bg-gray-50 rounded-xl p-3.5 flex items-center gap-3 border border-gray-100">
          <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 flex-shrink-0"><UserCog size={14} /></div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Status</p>
            <div className="mt-1">
              {college.status === 'Inactive'
                ? <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-red-50 text-red-600 border border-red-200"><span className="w-1.5 h-1.5 rounded-full bg-red-500" />Inactive</span>
                : <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />Active</span>
              }
            </div>
          </div>
        </div>
      </div>
      <div className="px-6 pb-6">
        <button onClick={onClose} className="w-full py-2.5 text-sm font-semibold text-gray-500 bg-gray-50 hover:bg-gray-100 rounded-xl border border-gray-100 transition-colors">
          Close
        </button>
      </div>
    </div>
  </div>
);

/* ── Add College Modal ── */
const AddCollegeModal = ({ onClose, onSuccess }) => {
  const [form, setForm]       = useState({ collegeName: '', collegeCode: '', city: '', state: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await addCollege(form);
      onSuccess();
      onClose();
    } catch (error) { console.error(error); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-900">Onboard Institution</h3>
            <p className="text-[11px] text-blue-500 font-semibold uppercase tracking-widest mt-0.5">PlaceCore Registry</p>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={16} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Official Name</label>
            <div className="relative">
              <Building2 size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="text" required placeholder="Enter college name"
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 focus:bg-white placeholder-gray-400 transition-all"
                value={form.collegeName}
                onChange={e => setForm({ ...form, collegeName: e.target.value })} />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Institutional Code</label>
            <div className="relative">
              <LayoutGrid size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="text" required placeholder="e.g. ICE-HQ-01"
                className="w-full pl-9 pr-4 py-2.5 text-sm font-mono bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 focus:bg-white placeholder-gray-400 uppercase transition-all"
                value={form.collegeCode}
                onChange={e => setForm({ ...form, collegeCode: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest">City</label>
              <input type="text" placeholder="City"
                className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 focus:bg-white placeholder-gray-400 transition-all"
                value={form.city}
                onChange={e => setForm({ ...form, city: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest">State</label>
              <input type="text" placeholder="State"
                className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 focus:bg-white placeholder-gray-400 transition-all"
                value={form.state}
                onChange={e => setForm({ ...form, state: e.target.value })} />
            </div>
          </div>
          <div className="pt-2 flex justify-end gap-3">
            <button type="button" onClick={onClose}
              className="px-4 py-2.5 text-sm font-semibold text-gray-500 hover:bg-gray-100 rounded-xl transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow-sm shadow-blue-200">
              {loading && <Loader2 size={14} className="animate-spin" />}
              <Plus size={14} /> Confirm Onboarding
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════ */
const SAColleges = () => {
  const [colleges,      setColleges]      = useState([]);
  const [tpos,          setTpos]          = useState([]);
  const [students,      setStudents]      = useState([]);
  const [loading,       setLoading]       = useState(false);
  const [searchTerm,    setSearchTerm]    = useState('');
  const [statusFilter,  setStatusFilter]  = useState('All');
  const [currentPage,   setCurrentPage]   = useState(1);
  const [showAddModal,  setShowAddModal]  = useState(false);
  const [deleteTarget,  setDeleteTarget]  = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [viewTarget,    setViewTarget]    = useState(null);
  const itemsPerPage = 6;

  useEffect(() => { fetchColleges(); }, []);

  const fetchColleges = async () => {
    setLoading(true);
    try {
      const [colData, tpoData, studData] = await Promise.all([
        getColleges().catch(() => []),
        getTPOs().catch(() => []),
        getStudents().catch(() => [])
      ]);
      setColleges(Array.isArray(colData) ? colData : (colData?.colleges || colData?.data || []));
      setTpos(Array.isArray(tpoData) ? tpoData : (tpoData?.tpos || tpoData?.data || []));
      setStudents(Array.isArray(studData) ? studData : (studData?.students || studData?.data || []));
    } catch (error) { console.error(error); }
    finally { setLoading(false); }
  };

  const handleToggleStatus = async (col) => {
    const currentStatus = col.status === 'Inactive' ? 'Inactive' : 'Active';
    const nextStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
    try {
      await toggleCollegeStatus(col.id, nextStatus);
      setColleges(prev => prev.map(c => c.id === col.id ? { ...c, status: nextStatus } : c));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleteLoading(true);
      const res = await deleteCollege(deleteTarget.id);
      setColleges(prev => prev.map(c => c.id === deleteTarget.id ? { ...c, status: 'Inactive' } : c));
      setDeleteTarget(null);
      alert(res.message || 'College and associated accounts disabled successfully.');
    } catch (error) {
      console.error('Disable College Error:', error);
      alert(error.response?.data?.message || 'Failed to disable college.');
    } finally {
      setDeleteLoading(false);
    }
  };

  const filteredColleges = colleges.filter(col => {
    const name = (col.college_name || col.name || '').toLowerCase();
    const code = (col.college_code || col.code || '').toLowerCase();
    return (
      (name.includes(searchTerm.toLowerCase()) || code.includes(searchTerm.toLowerCase())) &&
      (statusFilter === 'All' || (col.status || 'Active') === statusFilter)
    );
  });

  const totalPages   = Math.ceil(filteredColleges.length / itemsPerPage);
  const currentItems = filteredColleges.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="space-y-6 pb-10">

      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-[11px] font-bold text-blue-500 uppercase tracking-widest mb-1.5">Super Admin</p>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">College Management</h2>
          <p className="text-sm text-gray-400 mt-1">Manage institution records, students, and TPO access.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow-sm shadow-blue-200 hover:-translate-y-px"
        >
          <Plus size={15} /> Add New College
        </button>
      </div>

      {/* Search & Filter */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            type="text" placeholder="Search institution…"
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 placeholder-gray-400 transition-all"
            onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }}
          className="px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 text-gray-700 transition-all"
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center">
              <Building2 size={14} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-800">Institutions</h3>
              <p className="text-[11px] text-gray-400">Showing {currentItems.length} of {filteredColleges.length}</p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1,2,3,4].map(i => (
                <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : currentItems.length === 0 ? (
            <div className="py-16 flex flex-col items-center gap-3 text-center">
              <div className="w-12 h-12 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-center">
                <Building2 size={22} className="text-gray-300" />
              </div>
              <p className="text-sm font-semibold text-gray-400">No colleges found</p>
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-gray-50/80 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                  <th className="px-5 py-3">Institution</th>
                  <th className="px-4 py-3 text-center">Students</th>
                  <th className="px-4 py-3 text-center">TPOs</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {currentItems.map((col, idx) => {
                  const collegeTpoCount = tpos.filter(t => String(t.college_id || '') === String(col.id || '') || String(t.colleges?.id || '') === String(col.id || '')).length;
                  const collegeStudentCount = students.filter(s => String(s.college_id || '') === String(col.id || '') || String(s.colleges?.id || '') === String(col.id || '')).length;
                  const colStatus = col.status === 'Inactive' ? 'Inactive' : 'Active';
                  return (
                    <tr key={col.id || idx} className="hover:bg-gray-50/60 transition-colors group">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center font-bold text-sm flex-shrink-0">
                            {(col.college_name || col.name || '?').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800 text-sm">{col.college_name || col.name}</p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="text-[10px] font-mono font-bold text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-md">
                                {col.college_code || col.code}
                              </span>
                              {(col.city || col.state) && (
                                <span className="text-[10px] text-gray-400 flex items-center gap-0.5">
                                  <Globe size={9} /> {[col.city, col.state].filter(Boolean).join(', ')}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className="text-sm font-semibold text-gray-700 bg-gray-50 border border-gray-100 px-2.5 py-1 rounded-lg">
                          {collegeStudentCount}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-center font-bold text-blue-600 text-sm">
                        {collegeTpoCount}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <Badge status={colStatus} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setViewTarget(col)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                            title="View details"
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            onClick={() => handleToggleStatus(col)}
                            className={`p-1.5 rounded-lg transition-colors ${
                              colStatus === 'Active' 
                                ? 'text-amber-500 hover:text-amber-700 hover:bg-amber-50' 
                                : 'text-emerald-500 hover:text-emerald-700 hover:bg-emerald-50'
                            }`}
                            title={colStatus === 'Active' ? 'Disable College' : 'Enable College'}
                          >
                            <Ban size={15} />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(col)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Deactivate college"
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
            <p className="text-[11px] text-gray-400">{filteredColleges.length} institutions</p>
            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => p - 1)}
                className="p-1.5 rounded-lg border border-gray-200 text-gray-400 hover:bg-gray-100 disabled:opacity-40 transition-colors"
              >
                <ChevronLeft size={14} />
              </button>
              <span className="text-xs font-semibold text-gray-600 px-1">{currentPage} / {totalPages}</span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => p + 1)}
                className="p-1.5 rounded-lg border border-gray-200 text-gray-400 hover:bg-gray-100 disabled:opacity-40 transition-colors"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {showAddModal && (
        <AddCollegeModal
          onClose={() => setShowAddModal(false)}
          onSuccess={fetchColleges}
        />
      )}

      {deleteTarget && (
        <DeleteModal
          college={deleteTarget}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleteLoading}
        />
      )}

      {viewTarget && (
        <ViewCollegeModal
          college={viewTarget}
          onClose={() => setViewTarget(null)}
        />
      )}
    </div>
  );
};

export default SAColleges;