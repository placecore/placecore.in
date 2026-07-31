import React, { useState, useEffect } from 'react';
import { Search, Plus, Trash2, Upload, Loader2, GraduationCap, Edit, Eye, X, CheckCircle2 } from 'lucide-react';
import { getStudents, deleteStudent, approveStudent, rejectStudent } from '../../../services/tpoService';
import AddStudent from './AddStudent';
import BulkUpload from './BulkUpload';

const StatusBadge = ({ status }) => {
  const normalizedStatus = (status || '').toUpperCase() === 'PLACED' ? 'Placed' : 'Unplaced';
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

/* ── View/Edit Student Modal ── */
const ViewStudentModal = ({ student, onClose }) => {
  if (!student) return null;
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 font-sans">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 border border-teal-100 flex items-center justify-center font-bold text-base flex-shrink-0">
              {(student.full_name || 'S').charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">{student.full_name || 'Student Record'}</h3>
              <p className="text-xs text-gray-400 font-medium">{student.personal_email || student.email || '—'}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Enrollment No.</p>
              <p className="font-bold text-gray-800 mt-0.5">{student.enrollment_number || '—'}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Branch</p>
              <p className="font-bold text-gray-800 mt-0.5">{student.branch || 'General'}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Graduation Year</p>
              <p className="font-bold text-gray-800 mt-0.5">{student.graduation_year || '—'}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Current CGPA</p>
              <p className="font-bold text-teal-600 mt-0.5">{student.cgpa !== null && student.cgpa !== undefined ? student.cgpa : '0.00'}</p>
            </div>
          </div>

          <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 flex items-center justify-between">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Placement Status</p>
            <StatusBadge status={student.placement_status} />
          </div>
          
          <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 flex items-center justify-between">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Approval Status</p>
            <span className="font-bold capitalize">{student.approval_status || 'Pending'}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-gray-100 bg-gray-50/50">
          <button onClick={onClose} className="w-full py-2 text-xs font-semibold text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl transition-colors">
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
};

const StudentLists = () => {
  const [view, setView] = useState('list');
  const [filterPending, setFilterPending] = useState(false);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [rejectingStudent, setRejectingStudent] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const fetchStudents = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getStudents();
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

  const handleApprove = async (id) => {
    if (!window.confirm('Approve this student profile?')) return;
    try {
      await approveStudent(id);
      setStudents(prev => prev.map(s => (s.id || s._id) === id ? { ...s, approval_status: 'approved' } : s));
    } catch (err) {
      alert('Failed to approve student. Please try again.');
    }
  };

  const handleReject = async (id) => {
    if (!rejectReason.trim()) {
      alert('Please enter a rejection reason.');
      return;
    }
    try {
      await rejectStudent(id, rejectReason);
      setStudents(prev => prev.map(s => (s.id || s._id) === id ? { ...s, approval_status: 'rejected', rejection_reason: rejectReason } : s));
      setRejectingStudent(null);
      setRejectReason('');
    } catch (err) {
      alert('Failed to reject student. Please try again.');
    }
  };

  if (view === 'add') return <AddStudent onBack={() => { setView('list'); fetchStudents(); }} />;
  if (view === 'bulk') return <BulkUpload onBack={() => { setView('list'); fetchStudents(); }} />;

  let filtered = students;
  if (filterPending) {
    filtered = filtered.filter(s => s.approval_status === 'pending');
  }

  filtered = filtered.filter(s => {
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
          <button onClick={() => setFilterPending(!filterPending)}
            className={`inline-flex items-center gap-2 border text-sm font-semibold px-4 py-2.5 rounded-xl transition-all shadow-sm ${filterPending ? 'bg-amber-100 border-amber-200 text-amber-700' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {filterPending ? <CheckCircle2 size={14} /> : <Loader2 size={14} className="animate-spin text-amber-500" />} 
            {filterPending ? 'Show All' : 'Pending Approvals'}
          </button>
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
                      <td className="px-4 py-4 font-semibold text-gray-800">
                        {s.cgpa !== null && s.cgpa !== undefined ? s.cgpa : '0.00'}
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={s.placement_status || 'Unplaced'} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => setSelectedStudent(s)}
                            className="p-1.5 rounded-lg text-gray-300 hover:text-blue-500 hover:bg-blue-50 transition-colors"
                            title="View / Edit Details"
                          >
                            <Eye size={14} />
                          </button>
                          
                          {/* Approval Actions */}
                          {s.approval_status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleApprove(id)}
                                className="p-1.5 rounded-lg text-emerald-500 hover:bg-emerald-50 transition-colors"
                                title="Approve Student"
                              >
                                <CheckCircle2 size={14} />
                              </button>
                              <button
                                onClick={() => setRejectingStudent(id)}
                                className="p-1.5 rounded-lg text-amber-500 hover:bg-amber-50 transition-colors"
                                title="Reject Student"
                              >
                                <X size={14} />
                              </button>
                            </>
                          )}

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

        {/* Footer */}
        <div className="px-5 py-3 border-t border-gray-50 bg-gray-50/40 flex items-center justify-between">
          <p className="text-[11px] text-gray-400">Showing {filtered.length} of {students.length} students</p>
        </div>
      </div>

      {/* Student View Modal */}
      {selectedStudent && (
        <ViewStudentModal
          student={selectedStudent}
          onClose={() => setSelectedStudent(null)}
        />
      )}

      {/* Reject Reason Modal */}
      {rejectingStudent && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 font-sans">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Reject Profile</h3>
            <p className="text-sm text-gray-500 mb-4">Please provide a reason for rejecting this profile. The student will need to fix this and resubmit.</p>
            <textarea
              className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 min-h-[100px]"
              placeholder="e.g. Invalid enrollment number, incorrect branch..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
            <div className="mt-5 flex items-center justify-end gap-3">
              <button onClick={() => { setRejectingStudent(null); setRejectReason(''); }} className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50 rounded-xl">Cancel</button>
              <button onClick={() => handleReject(rejectingStudent)} className="px-4 py-2 text-sm font-semibold bg-red-600 text-white rounded-xl hover:bg-red-700">Reject Profile</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentLists;