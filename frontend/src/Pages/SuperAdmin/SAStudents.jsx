import React, { useState, useEffect } from 'react';
import { getStudents, getColleges } from '../../services/adminService';
import { GraduationCap, CheckCircle2, Clock, Building2, Search, Loader2, Eye, X, ChevronLeft, ChevronRight, Mail, Phone, Calendar, BookOpen } from 'lucide-react';

/* ── Status Badges ── */
const StatusBadge = ({ status }) => {
  const isAct = (status || '').toLowerCase() === 'active' || (status || '').toLowerCase() === 'approved';
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${isAct ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${isAct ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
      {isAct ? 'Verified' : 'Pending'}
    </span>
  );
};

const PlacementBadge = ({ status }) => {
  const isPlaced = (status || '').toLowerCase() === 'placed';
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${isPlaced ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-gray-100 text-gray-600 border-gray-200'}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${isPlaced ? 'bg-emerald-500' : 'bg-gray-400'}`} />
      {isPlaced ? 'Placed' : 'Unplaced'}
    </span>
  );
};

/* ── View Student Detail Modal ── */
const ViewStudentModal = ({ student, colleges, onClose }) => {
  if (!student) return null;
  const colName = student.colleges?.college_name || (colleges.find(c => c.id === student.college_id)?.college_name) || '—';
  const colCode = student.colleges?.college_code || (colleges.find(c => c.id === student.college_id)?.college_code) || '';

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 font-sans">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-violet-50 text-violet-600 border border-violet-100 flex items-center justify-center font-bold text-lg flex-shrink-0">
              {(student.full_name || 'S').charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">{student.full_name || 'Student Details'}</h3>
              <p className="text-xs text-violet-600 font-semibold">{student.branch || 'General'} · Batch {student.graduation_year || '—'}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Info Grid */}
        <div className="p-6 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Personal Email</p>
              <p className="font-bold text-gray-800 truncate mt-0.5">{student.personal_email || student.email || '—'}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Phone Number</p>
              <p className="font-bold text-gray-800 truncate mt-0.5">{student.phone || '—'}</p>
            </div>
          </div>

          <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100 space-y-1">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Institution</p>
            <p className="font-bold text-gray-800 text-sm">{colName}</p>
            {colCode && <p className="text-[10px] font-mono text-gray-400">Code: {colCode}</p>}
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 text-center">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Enrollment</p>
              <p className="font-bold text-gray-800 truncate mt-0.5">{student.enrollment_number || '—'}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 text-center">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">CGPA</p>
              <p className="font-bold text-violet-600 truncate mt-0.5">{student.cgpa !== null && student.cgpa !== undefined ? student.cgpa : '0.00'}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 text-center">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Year</p>
              <p className="font-bold text-gray-800 truncate mt-0.5">{student.graduation_year || '—'}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 flex items-center justify-between">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Placement</p>
              <PlacementBadge status={student.placement_status} />
            </div>
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 flex items-center justify-between">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Account Status</p>
              <StatusBadge status={student.status} />
            </div>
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

/* ── Main Component ── */
const SAStudents = () => {
  const [colleges,        setColleges]        = useState([]);
  const [students,        setStudents]        = useState([]);
  const [loading,         setLoading]         = useState(true);
  const [searchQ,         setSearchQ]         = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [colRes, stuRes] = await Promise.all([
        getColleges().catch(() => []),
        getStudents().catch(() => [])
      ]);
      setColleges(Array.isArray(colRes) ? colRes : (colRes?.colleges || colRes?.data || []));
      setStudents(Array.isArray(stuRes) ? stuRes : (stuRes?.students || stuRes?.data || []));
    } catch (err) {
      console.error("Error loading students data:", err);
    } finally {
      setLoading(false);
    }
  };

  const verifiedTotal = students.filter(s => (s.status || '').toLowerCase() === 'active' || (s.approval_status || '').toLowerCase() === 'approved').length;
  const pendingTotal  = students.length - verifiedTotal;
  const placedTotal   = students.filter(s => (s.placement_status || '').toLowerCase() === 'placed').length;

  const filteredStudents = students.filter(s => {
    const name  = (s.full_name || '').toLowerCase();
    const email = (s.personal_email || s.email || '').toLowerCase();
    const enr   = (s.enrollment_number || '').toLowerCase();
    const col   = (s.colleges?.college_name || '').toLowerCase();
    const q     = searchQ.toLowerCase();
    return name.includes(q) || email.includes(q) || enr.includes(q) || col.includes(q);
  });

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-[11px] font-bold text-blue-500 uppercase tracking-widest mb-1.5">Super Admin</p>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Student Directory</h2>
          <p className="text-sm text-gray-400 mt-1">Cross-institutional student rosters and verification status.</p>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-violet-100 p-5 flex flex-col gap-2 hover:shadow-md transition-all">
          <div className="p-2 rounded-xl bg-violet-50 text-violet-600 w-fit"><GraduationCap size={18} /></div>
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">Total Registered</p>
          <h3 className="text-3xl font-bold text-gray-900">{loading ? '…' : students.length}</h3>
          <p className="text-[11px] text-gray-400">Across all onboarded colleges</p>
        </div>
        <div className="bg-white rounded-2xl border border-emerald-100 p-5 flex flex-col gap-2 hover:shadow-md transition-all">
          <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 w-fit"><CheckCircle2 size={18} /></div>
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">Verified Profiles</p>
          <h3 className="text-3xl font-bold text-gray-900">{loading ? '…' : verifiedTotal}</h3>
          <p className="text-[11px] text-gray-400">Active institutional logins</p>
        </div>
        <div className="bg-white rounded-2xl border border-amber-100 p-5 flex flex-col gap-2 hover:shadow-md transition-all">
          <div className="p-2 rounded-xl bg-amber-50 text-amber-600 w-fit"><Clock size={18} /></div>
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">Pending Setup</p>
          <h3 className="text-3xl font-bold text-gray-900">{loading ? '…' : pendingTotal}</h3>
          <p className="text-[11px] text-gray-400">Invited or pending review</p>
        </div>
        <div className="bg-white rounded-2xl border border-blue-100 p-5 flex flex-col gap-2 hover:shadow-md transition-all">
          <div className="p-2 rounded-xl bg-blue-50 text-blue-600 w-fit"><Building2 size={18} /></div>
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">Placed Students</p>
          <h3 className="text-3xl font-bold text-gray-900">{loading ? '…' : placedTotal}</h3>
          <p className="text-[11px] text-gray-400">Secured offers via PlaceCore</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <div className="relative max-w-md">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search student by name, email, enrollment, or college…"
            value={searchQ}
            onChange={e => setSearchQ(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 placeholder-gray-400 transition-all"
          />
        </div>
      </div>

      {/* Student Registry Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-violet-50 text-violet-600 rounded-lg flex items-center justify-center">
              <GraduationCap size={14} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-800">Global Student Roster</h3>
              <p className="text-[11px] text-gray-400">Showing {filteredStudents.length} of {students.length} students</p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1,2,3].map(i => <div key={i} className="h-12 bg-gray-100 rounded-lg animate-pulse" />)}
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="py-16 flex flex-col items-center gap-3 text-center">
              <div className="w-12 h-12 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-center">
                <GraduationCap size={22} className="text-gray-300" />
              </div>
              <p className="text-sm font-semibold text-gray-400">No student records found</p>
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-gray-50/80 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                  <th className="px-5 py-3">Student Details</th>
                  <th className="px-4 py-3">College</th>
                  <th className="px-4 py-3 text-center">Branch &amp; Year</th>
                  <th className="px-4 py-3 text-center">CGPA</th>
                  <th className="px-4 py-3 text-center">Placement</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredStudents.map((s, idx) => {
                  const name    = s.full_name || 'Student';
                  const email   = s.personal_email || s.email || '—';
                  const colName = s.colleges?.college_name || (colleges.find(c => c.id === s.college_id)?.college_name) || '—';
                  return (
                    <tr key={s.id || idx} className="hover:bg-gray-50/60 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-400 to-violet-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                            {name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800 text-sm">{name}</p>
                            <p className="text-xs text-gray-400">{email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs font-semibold text-gray-700">
                        {colName}
                      </td>
                      <td className="px-4 py-4 text-center text-xs text-gray-600 font-medium">
                        {s.branch || 'General'} · {s.graduation_year || '—'}
                      </td>
                      <td className="px-4 py-4 text-center text-xs font-bold text-violet-600">
                        {s.cgpa !== null && s.cgpa !== undefined ? s.cgpa : '0.00'}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <PlacementBadge status={s.placement_status} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => setSelectedStudent(s)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors"
                        >
                          <Eye size={13} /> View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* View Student Modal */}
      {selectedStudent && (
        <ViewStudentModal
          student={selectedStudent}
          colleges={colleges}
          onClose={() => setSelectedStudent(null)}
        />
      )}
    </div>
  );
};

export default SAStudents;