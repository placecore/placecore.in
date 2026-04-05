import React, { useState, useEffect } from 'react';
import { Search, Plus, Trash2, Upload, Loader2, GraduationCap, Edit, Mail, Hash } from 'lucide-react';
import { getStudents, deleteStudent } from '../../../services/tpoService';
import AddStudent from './AddStudent';
import BulkUpload from './BulkUpload';

const StatusBadge = ({ status }) => {
  const normalizedStatus = status?.toUpperCase() === 'PLACED' ? 'Placed' : 'Unplaced';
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
      // Backend returns data directly: res.json(data)
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError('Failed to load students. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStudents(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this student? This will permanently delete their profile and revoke login access.')) return;
    
    setDeleting(id);
    try {
      await deleteStudent(id);
      setStudents(prev => prev.filter(s => s.id !== id));
    } catch (err) {
      alert('Failed to delete student. Please try again.');
    } finally {
      setDeleting(null);
    }
  };

  if (view === 'add') return <AddStudent onBack={() => { setView('list'); fetchStudents(); }} />;
  if (view === 'bulk') return <BulkUpload onBack={() => { setView('list'); fetchStudents(); }} />;

  const filtered = students.filter(s => {
    const name = (s.full_name || '').toLowerCase();
    const email = (s.personal_email || '').toLowerCase();
    const enrollment = (s.enrollment_number || '').toLowerCase();
    const q = searchTerm.toLowerCase();
    return name.includes(q) || email.includes(q) || enrollment.includes(q);
  });

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-[11px] font-bold text-teal-500 uppercase tracking-widest mb-1.5">Placement Cell</p>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Student Directory</h2>
          <p className="text-sm text-gray-400 mt-1">Manage institutional records and access control.</p>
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

      {/* Search */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
        <div className="relative max-w-sm">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input 
            type="text" 
            value={searchTerm} 
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search by name, email or enrollment..."
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400/30 focus:border-teal-400 placeholder-gray-400 transition-all" 
          />
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-teal-50 text-teal-600 rounded-lg flex items-center justify-center">
              <GraduationCap size={14} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-800">Enrolled Students</h3>
              <p className="text-[11px] text-gray-400">{filtered.length} records found</p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-20 gap-2 text-gray-400">
              <Loader2 size={20} className="animate-spin" />
              <span className="text-sm font-medium tracking-tight">Syncing with database...</span>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-20 flex flex-col items-center gap-3">
              <div className="w-12 h-12 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-center">
                <Search size={22} className="text-gray-200" />
              </div>
              <p className="text-sm font-semibold text-gray-400">No students found matching your criteria</p>
            </div>
          ) : (
            <table className="w-full text-sm text-left border-collapse table-fixed">
              <thead>
                <tr className="bg-gray-50/80 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100">
                  <th className="px-6 py-4 w-[35%]">Student Details</th>
                  <th className="px-4 py-4 w-[25%]">Academic Info</th>
                  <th className="px-4 py-4 w-[15%] text-center">CGPA</th>
                  <th className="px-4 py-4 w-[15%] text-center">Status</th>
                  <th className="px-6 py-4 w-[10%] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(s => (
                  <tr key={s.id} className="hover:bg-gray-50/60 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-teal-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0 shadow-sm">
                          {(s.full_name || 'S').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-gray-800 truncate leading-tight">{s.full_name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] text-gray-400 font-medium flex items-center gap-1 uppercase tracking-tighter">
                              <Hash size={10} /> {s.enrollment_number}
                            </span>
                          </div>
                          <p className="text-[10px] text-teal-600 font-medium truncate mt-0.5">{s.personal_email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="space-y-1">
                        <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-gray-100 text-gray-600 uppercase">
                          {s.branch}
                        </span>
                        <p className="text-[11px] text-gray-400 font-semibold tracking-tight">Batch of {s.graduation_year}</p>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="text-sm font-bold text-gray-700">{s.cgpa || '0.00'}</span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <StatusBadge status={s.placement_status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleDelete(s.id)} 
                          disabled={deleting === s.id}
                          className="p-2 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
                          title="Delete Student"
                        >
                          {deleting === s.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentLists;