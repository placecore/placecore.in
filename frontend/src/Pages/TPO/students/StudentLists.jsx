import React, { useState, useEffect } from 'react';
import { Search, Plus, Trash2, Upload, Loader2, GraduationCap, Edit } from 'lucide-react';
import { getStudents, deleteStudent } from '../../../services/tpoService';
import AddStudent from './AddStudent';
import BulkUpload from './BulkUpload';

const StatusBadge = ({ status }) => {
  const normalizedStatus = status?.toLowerCase() === 'placed' ? 'Placed' : 'Unplaced';
  const s = normalizedStatus === 'Placed'
    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
    : 'bg-amber-50 text-amber-700 border border-amber-200';
  const dot = normalizedStatus === 'Placed' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500';
  
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${s}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {normalizedStatus}
    </span>
  );
};

const StudentLists = () => {
  const [view, setView] = useState('list');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchStudents = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getStudents();
      // Handle different possible response structures
      setStudents(Array.isArray(data) ? data : data.students || []);
    } catch (err) {
      setError('Failed to load students. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this student? This will also revoke their login access.')) return;
    setDeleting(id);
    try {
      await deleteStudent(id);
      setStudents(prev => prev.filter(student => (student.id || student._id) !== id));
    } catch (err) {
      alert('Failed to delete student. Please try again.');
    } finally {
      setDeleting(null);
    }
  };

  if (view === 'add') return <AddStudent onBack={() => { setView('list'); fetchStudents(); }} />;
  if (view === 'bulk') return <BulkUpload onBack={() => { setView('list'); fetchStudents(); }} />;

  const filtered = students.filter(s => {
    const name = s.full_name || '';
    const email = s.personal_email || s.email || '';
    const enrollment = s.enrollment_number || '';
    return (
      name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enrollment.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="space-y-6 pb-10">
      {/* Header Section */}
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-[11px] font-bold text-teal-500 uppercase tracking-widest mb-1.5">Placement Cell</p>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Student Directory</h2>
          <p className="text-sm text-gray-400 mt-1">Manage institutional records and monitor placement status.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setView('bulk')}
            className="inline-flex items-center gap-2 bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-semibold px-4 py-2.5 rounded-xl transition-all shadow-sm">
            <Upload size={14} /> Import CSV
          </button>
          <button onClick={() => setView('add')}
            className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow-sm shadow-teal-200 hover:-translate-y-px">
            <Plus size={14} /> Add Student
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <div className="relative max-w-sm">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search by name, email or enrollment..."
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400/30 focus:border-teal-400 placeholder-gray-400 transition-all"
          />
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={fetchStudents} className="underline font-semibold ml-2">Retry</button>
        </div>
      )}

      {/* Table Section */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-2.5">
          <div className="w-7 h-7 bg-violet-50 text-violet-600 rounded-lg flex items-center justify-center">
            <GraduationCap size={14} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-800">Enrolled Students</h3>
            <p className="text-[11px] text-gray-400">{filtered.length} total records found</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-16 gap-2 text-gray-400">
              <Loader2 size={20} className="animate-spin" />
              <span className="text-sm">Fetching records...</span>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 flex flex-col items-center gap-3">
              <div className="w-12 h-12 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-center">
                <GraduationCap size={22} className="text-gray-300" />
              </div>
              <p className="text-sm font-semibold text-gray-400">No records found</p>
              <button onClick={() => setView('add')} className="text-xs text-teal-600 font-semibold hover:underline">Add manually</button>
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-gray-50/80 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                  <th className="px-5 py-3">Student Details</th>
                  <th className="px-4 py-3">Branch & Batch</th>
                  <th className="px-4 py-3">CGPA</th>
                  <th className="px-4 py-3">Placement</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(s => {
                  const id = s.id || s._id;
                  const name = s.full_name || 'N/A';
                  // ✅ FIX: Using graduation_year for subtitle, not CGPA column
                  const batchInfo = `${s.branch || 'General'} • ${s.graduation_year || '—'}`;
                  
                  return (
                    <tr key={id} className="hover:bg-gray-50/60 transition-colors group">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                            {name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800">{name}</p>
                            <p className="text-[11px] text-gray-400">{s.personal_email || s.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-gray-50 text-gray-700 border border-gray-100">
                          {batchInfo}
                        </span>
                      </td>
                      {/* ✅ FIX: Strict check for CGPA to avoid Graduation Year fallback */}
                      <td className="px-4 py-4 font-semibold text-gray-800">
                        {s.cgpa !== null && s.cgpa !== undefined ? s.cgpa : '0.00'}
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={s.placement_status || 'Unplaced'} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button className="p-1.5 rounded-lg text-gray-300 hover:text-blue-500 hover:bg-blue-50 transition-colors" title="Edit Profile">
                            <Edit size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(id)}
                            disabled={deleting === id}
                            className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
                            title="Delete Student"
                          >
                            {deleting === id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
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

        {/* Footer / Pagination Placeholder */}
        <div className="px-5 py-3 border-t border-gray-50 bg-gray-50/40 flex items-center justify-between">
          <p className="text-[11px] text-gray-400">Showing {filtered.length} of {students.length} students</p>
          <div className="flex gap-2">
            <button disabled className="px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg text-gray-300 disabled:opacity-50">Previous</button>
            <button className="px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentLists;