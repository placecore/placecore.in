import React, { useState, useEffect } from 'react';
import { Search, Plus, Trash2, Upload, Loader2, GraduationCap, Edit, Eye, X, CheckCircle2, FileText, Link } from 'lucide-react';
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
  const [activeTab, setActiveTab] = useState('Overview');
  if (!student) return null;

  const tabs = ['Overview', 'Academics', 'Career', 'Family & Address'];

  const renderOverview = () => (
    <div className="space-y-4">
      <div className="flex items-center gap-5 bg-gray-50 p-4 rounded-xl border border-gray-100">
        {student.photo_url ? (
          <img src={student.photo_url} alt="Profile" className="w-16 h-16 rounded-xl object-cover border border-gray-200 shrink-0 animate-fade-in" />
        ) : (
          <div className="w-16 h-16 rounded-xl bg-teal-50 text-teal-600 border border-teal-100 flex items-center justify-center font-bold text-lg shrink-0">
            {(student.full_name || 'S').charAt(0).toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <h4 className="text-sm font-bold text-gray-800 truncate">{student.full_name || 'N/A'}</h4>
          <p className="text-xs text-gray-400 truncate">{student.personal_email || student.email || '—'}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[10px] bg-teal-50 text-teal-700 px-2 py-0.5 rounded font-semibold border border-teal-100">
              {student.branch === 'Other' && student.branch_other ? `Other (${student.branch_other})` : (student.branch || 'General')}
            </span>
            <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-semibold border border-gray-200">
              Batch {student.graduation_year || 'N/A'}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3.5 text-xs">
        <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Enrollment No.</p>
          <p className="font-bold text-gray-800 mt-0.5">{student.enrollment_number || '—'}</p>
        </div>
        <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Phone</p>
          <p className="font-bold text-gray-800 mt-0.5">{student.phone || '—'}</p>
        </div>
        <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Date of Birth</p>
          <p className="font-bold text-gray-800 mt-0.5">{student.dob ? student.dob.substring(0, 10) : '—'}</p>
        </div>
        <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Gender</p>
          <p className="font-bold text-gray-800 mt-0.5">{student.gender || '—'}</p>
        </div>
        <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Nationality</p>
          <p className="font-bold text-gray-800 mt-0.5">{student.nationality || '—'}</p>
        </div>
        <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Alternate Phone</p>
          <p className="font-bold text-gray-800 mt-0.5">{student.alternate_phone || '—'}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3.5 bg-gray-50/40 p-3.5 rounded-xl border border-gray-100 text-xs">
        <div className="flex items-center justify-between col-span-2">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Approval Status</span>
          <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase ${
            student.approval_status === 'approved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
            student.approval_status === 'rejected' ? 'bg-red-50 text-red-700 border border-red-200' :
            'bg-amber-50 text-amber-700 border border-amber-200'
          }`}>{student.approval_status || 'Pending'}</span>
        </div>
        {student.approval_status === 'rejected' && student.rejection_reason && (
          <div className="col-span-2 mt-2 p-2.5 bg-red-50 border border-red-100 rounded-xl text-red-700 text-[11px]">
            <span className="font-bold">Rejection Reason:</span> {student.rejection_reason}
          </div>
        )}
      </div>

      {student.resume_url && (
        <div className="flex items-center justify-between p-3 bg-emerald-50/40 border border-emerald-100 rounded-xl">
          <div className="flex items-center gap-2 text-emerald-750">
            <FileText size={16} />
            <span className="font-semibold text-xs truncate max-w-[200px]">Student Resume PDF</span>
          </div>
          <a href={student.resume_url} target="_blank" rel="noreferrer" className="text-xs font-bold text-teal-600 hover:underline">
            Open Resume
          </a>
        </div>
      )}
    </div>
  );

  const renderAcademics = () => (
    <div className="space-y-4 text-xs">
      <div className="grid grid-cols-3 gap-3 bg-gray-50 p-3 rounded-xl border border-gray-100">
        <div className="text-center border-r border-gray-200 last:border-0">
          <p className="text-[9px] font-bold text-gray-400 uppercase">10th Class</p>
          <p className="text-sm font-bold text-gray-800 mt-0.5">{student.tenth_percentage || '0'}%</p>
        </div>
        <div className="text-center border-r border-gray-200 last:border-0">
          <p className="text-[9px] font-bold text-gray-400 uppercase">12th Class</p>
          <p className="text-sm font-bold text-gray-800 mt-0.5">{student.twelfth_percentage || '0'}%</p>
        </div>
        <div className="text-center">
          <p className="text-[9px] font-bold text-gray-400 uppercase">Diploma</p>
          <p className="text-sm font-bold text-gray-800 mt-0.5">{student.diploma_percentage || '0'}%</p>
        </div>
      </div>

      <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100 space-y-2">
        <div className="flex items-center justify-between border-b border-gray-150 pb-1.5 text-[11px] font-semibold text-gray-400">
          <span>Current CGPA</span>
          <span className="text-teal-600 font-bold">{student.cgpa !== null && student.cgpa !== undefined ? student.cgpa : '0.00'}</span>
        </div>
        <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
            <div key={s} className="bg-white p-1.5 rounded border border-gray-100">
              <p className="text-[9px] text-gray-400">Sem {s}</p>
              <p className="font-bold text-gray-700">{student[`sem${s}`] !== null && student[`sem${s}`] !== undefined ? student[`sem${s}`] : '—'}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3.5">
        <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
          <p className="text-[10px] font-bold text-gray-400 uppercase">Active Backlogs</p>
          <p className="font-bold text-gray-800 mt-0.5">{student.active_backlogs !== null && student.active_backlogs !== undefined ? student.active_backlogs : '0'}</p>
        </div>
        <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
          <p className="text-[10px] font-bold text-gray-400 uppercase">Total Backlogs</p>
          <p className="font-bold text-gray-800 mt-0.5">{student.total_backlogs !== null && student.total_backlogs !== undefined ? student.total_backlogs : '0'}</p>
        </div>
      </div>

      <div className="space-y-2">
        <div>
          <p className="text-[10px] font-bold text-gray-400 uppercase">Skills</p>
          <p className="text-xs text-gray-700 bg-gray-50 p-2.5 rounded-xl border border-gray-100 whitespace-pre-wrap mt-1">{student.skills || '—'}</p>
        </div>
        <div>
          <p className="text-[10px] font-bold text-gray-400 uppercase">Certifications</p>
          <p className="text-xs text-gray-700 bg-gray-50 p-2.5 rounded-xl border border-gray-100 whitespace-pre-wrap mt-1">{student.certifications || '—'}</p>
        </div>
      </div>
    </div>
  );

  const renderCareer = () => {
    const goal = student.career_goal || '—';
    return (
      <div className="space-y-4 text-xs">
        <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
          <p className="text-[10px] font-bold text-gray-400 uppercase">Career Goal</p>
          <p className="font-bold text-gray-800 mt-0.5">{goal}</p>
        </div>

        {goal === 'Placement' && (
          <>
            <div className="grid grid-cols-2 gap-3.5">
              <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Preferred Job Type</p>
                <p className="font-bold text-gray-800 mt-0.5">{student.preferred_job_type || '—'}</p>
              </div>
              <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Expected Salary</p>
                <p className="font-bold text-gray-800 mt-0.5">{student.expected_salary || '—'}</p>
              </div>
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">Preferred Locations</p>
              <p className="text-xs text-gray-700 mt-1">{Array.isArray(student.preferred_locations) ? student.preferred_locations.join(', ') : (student.preferred_locations || '—')}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase">Interested Domains</p>
              <p className="text-xs text-gray-700 mt-1">{Array.isArray(student.interested_domains) ? student.interested_domains.join(', ') : (student.interested_domains || '—')}</p>
            </div>
          </>
        )}

        {goal === 'Higher Studies (PG)' && (
          <>
            <div className="grid grid-cols-2 gap-3.5">
              <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Preferred Degree</p>
                <p className="font-bold text-gray-800 mt-0.5">
                  {student.preferred_degree === 'Other' && student.preferred_degree_other
                    ? `Other (${student.preferred_degree_other})`
                    : (student.preferred_degree || '—')}
                </p>
              </div>
              <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Study Location</p>
                <p className="font-bold text-gray-800 mt-0.5">{student.study_location || '—'}</p>
              </div>
              <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Preferred Specialization</p>
                <p className="font-bold text-gray-800 mt-0.5">{student.preferred_specialization || '—'}</p>
              </div>
              <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Expected Admission Year</p>
                <p className="font-bold text-gray-800 mt-0.5">{student.expected_admission_year || '—'}</p>
              </div>
            </div>
            {student.preferred_countries && (
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase">Preferred Countries</p>
                <p className="text-xs text-gray-700 mt-1">{Array.isArray(student.preferred_countries) ? student.preferred_countries.join(', ') : (student.preferred_countries || '—')}</p>
              </div>
            )}
            {student.preparation_status && (
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase">Preparation Status</p>
                <p className="text-xs text-gray-700 mt-1">{Array.isArray(student.preparation_status) ? student.preparation_status.join(', ') : (student.preparation_status || '—')}</p>
              </div>
            )}
            {student.preferred_universities && (
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase">Preferred Universities</p>
                <p className="text-xs text-gray-700 mt-1">{student.preferred_universities}</p>
              </div>
            )}
          </>
        )}

        {goal === 'Entrepreneurship' && (
          <>
            <div className="grid grid-cols-2 gap-3.5">
              <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Startup Stage</p>
                <p className="font-bold text-gray-800 mt-0.5">{student.startup_stage || '—'}</p>
              </div>
              <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Interested Industry</p>
                <p className="font-bold text-gray-800 mt-0.5">{student.interested_industry || '—'}</p>
              </div>
              <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100 col-span-2">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Startup Role</p>
                <p className="font-bold text-gray-800 mt-0.5">
                  {student.startup_role === 'Other' && student.startup_role_other
                    ? `Other (${student.startup_role_other})`
                    : (student.startup_role || '—')}
                </p>
              </div>
            </div>
            {student.looking_for && (
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase">Looking For</p>
                <p className="text-xs text-gray-700 mt-1">{Array.isArray(student.looking_for) ? student.looking_for.join(', ') : (student.looking_for || '—')}</p>
              </div>
            )}
            {student.startup_description && (
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase">Startup Description</p>
                <p className="text-xs text-gray-700 bg-gray-50 p-2.5 rounded-xl border border-gray-100 whitespace-pre-wrap mt-1">{student.startup_description || '—'}</p>
              </div>
            )}
          </>
        )}

        {goal === 'Not Decided' && (
          <>
            <div className="grid grid-cols-2 gap-3.5">
              <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Current Interest</p>
                <p className="font-bold text-gray-800 mt-0.5">{student.current_interest || '—'}</p>
              </div>
              <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Interested Domains</p>
                <p className="font-bold text-gray-800 mt-0.5">{Array.isArray(student.interested_domains) ? student.interested_domains.join(', ') : (student.interested_domains || '—')}</p>
              </div>
            </div>
            {student.preferred_locations && (
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase">Preferred Locations</p>
                <p className="text-xs text-gray-700 mt-1">{Array.isArray(student.preferred_locations) ? student.preferred_locations.join(', ') : (student.preferred_locations || '—')}</p>
              </div>
            )}
            {student.additional_notes && (
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase">Additional Notes</p>
                <p className="text-xs text-gray-700 bg-gray-50 p-2.5 rounded-xl border border-gray-100 whitespace-pre-wrap mt-1">{student.additional_notes}</p>
              </div>
            )}
          </>
        )}

        <div className="space-y-2 bg-gray-50 p-3.5 rounded-xl border border-gray-100">
          <p className="text-[10px] font-bold text-gray-400 uppercase">Online Presence</p>
          <div className="space-y-1.5 mt-2 flex flex-col">
            {student.linkedin_url && (
              <a href={student.linkedin_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:underline">
                <Link size={12} /> LinkedIn Profile
              </a>
            )}
            {goal === 'Placement' && student.github_url && (
              <a href={student.github_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs text-gray-800 hover:underline">
                <Link size={12} /> GitHub Profile
              </a>
            )}
            {goal === 'Placement' && student.portfolio_url && (
              <a href={student.portfolio_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs text-violet-600 hover:underline">
                <Link size={12} /> Portfolio Website
              </a>
            )}
            {goal === 'Higher Studies (PG)' && student.personal_website && (
              <a href={student.personal_website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs text-teal-600 hover:underline">
                <Link size={12} /> Personal Website
              </a>
            )}
            {goal === 'Entrepreneurship' && student.startup_website && (
              <a href={student.startup_website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs text-indigo-600 hover:underline">
                <Link size={12} /> Startup Website
              </a>
            )}
            {goal === 'Entrepreneurship' && student.github_url && (
              <a href={student.github_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs text-gray-800 hover:underline">
                <Link size={12} /> GitHub Profile
              </a>
            )}
            {!student.linkedin_url && !student.github_url && !student.portfolio_url && !student.personal_website && !student.startup_website && (
              <p className="text-xs text-gray-400">No profile links provided.</p>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderFamily = () => (
    <div className="space-y-4 text-xs">
      <div className="grid grid-cols-2 gap-3 bg-gray-50/50 p-3 rounded-xl border border-gray-100">
        <div className="col-span-2 pb-1 border-b border-gray-200">
          <p className="text-xs font-bold text-gray-700">Father's Information</p>
        </div>
        <div>
          <p className="text-[9px] font-bold text-gray-400 uppercase">Name</p>
          <p className="text-xs font-bold text-gray-800 mt-0.5">{student.father_name || '—'}</p>
        </div>
        <div>
          <p className="text-[9px] font-bold text-gray-400 uppercase">Occupation</p>
          <p className="text-xs font-bold text-gray-800 mt-0.5">{student.father_occupation || '—'}</p>
        </div>
        <div className="col-span-2">
          <p className="text-[9px] font-bold text-gray-400 uppercase">Phone</p>
          <p className="text-xs font-bold text-gray-800 mt-0.5">{student.father_phone || '—'}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 bg-gray-50/50 p-3 rounded-xl border border-gray-100">
        <div className="col-span-2 pb-1 border-b border-gray-200">
          <p className="text-xs font-bold text-gray-700">Mother's Information</p>
        </div>
        <div>
          <p className="text-[9px] font-bold text-gray-400 uppercase">Name</p>
          <p className="text-xs font-bold text-gray-800 mt-0.5">{student.mother_name || '—'}</p>
        </div>
        <div>
          <p className="text-[9px] font-bold text-gray-400 uppercase">Occupation</p>
          <p className="text-xs font-bold text-gray-800 mt-0.5">{student.mother_occupation || '—'}</p>
        </div>
        <div className="col-span-2">
          <p className="text-[9px] font-bold text-gray-400 uppercase">Phone</p>
          <p className="text-xs font-bold text-gray-800 mt-0.5">{student.mother_phone || '—'}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
          <p className="text-[10px] font-bold text-gray-400 uppercase">Annual Income</p>
          <p className="font-bold text-gray-800 mt-0.5">{student.annual_family_income || '—'}</p>
        </div>
        <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100">
          <p className="text-[10px] font-bold text-gray-400 uppercase">Siblings</p>
          <p className="font-bold text-gray-800 mt-0.5">{student.siblings !== null && student.siblings !== undefined ? student.siblings : '0'}</p>
        </div>
        <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100 col-span-2">
          <p className="text-[10px] font-bold text-gray-400 uppercase">Gap Year</p>
          <p className="font-bold text-gray-800 mt-0.5">{student.gap_year === 1 ? `Yes (Reason: ${student.gap_reason || 'N/A'})` : 'No'}</p>
        </div>
        <div className="bg-gray-50/50 p-3 rounded-xl border border-gray-100 col-span-2">
          <p className="text-[10px] font-bold text-gray-400 uppercase">Permanent Address</p>
          <p className="text-xs text-gray-800 mt-0.5 whitespace-pre-line">{`${student.address || ''}\n${student.city || ''}, ${student.state || ''} - ${student.pincode || ''}`}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 font-sans overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl border border-gray-100 overflow-hidden my-8 animate-scale-up">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-teal-600 text-white">
          <div className="flex items-center gap-3">
            {student.photo_url ? (
              <img src={student.photo_url} alt="Profile" className="w-10 h-10 rounded-xl object-cover border border-white/25 shrink-0" />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-teal-700 flex items-center justify-center font-bold text-base shrink-0">
                {(student.full_name || 'S').charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h3 className="text-base font-bold truncate max-w-[300px]">{student.full_name || 'Student Record'}</h3>
              <p className="text-xs text-teal-100 truncate max-w-[300px]">{student.personal_email || student.email || '—'}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-teal-100 hover:text-white hover:bg-teal-700/50 rounded-xl transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Tab Buttons */}
        <div className="flex border-b border-gray-100 bg-gray-50/50 px-4">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-3 px-4 text-xs font-bold border-b-2 transition-all ${
                activeTab === tab ? 'border-teal-600 text-teal-600 font-extrabold' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {activeTab === 'Overview' && renderOverview()}
          {activeTab === 'Academics' && renderAcademics()}
          {activeTab === 'Career' && renderCareer()}
          {activeTab === 'Family & Address' && renderFamily()}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-gray-100 bg-gray-50/50 flex justify-end">
          <button onClick={onClose} className="py-2 px-6 text-xs font-semibold text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl transition-colors">
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
};

const StudentLists = () => {
  const [view, setView] = useState('list');
  const [filterStatus, setFilterStatus] = useState('all');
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
  if (filterStatus === 'pending') {
    filtered = filtered.filter(s => s.approval_status === 'pending');
  } else if (filterStatus === 'approved') {
    filtered = filtered.filter(s => s.approval_status === 'approved');
  } else if (filterStatus === 'rejected') {
    filtered = filtered.filter(s => s.approval_status === 'rejected');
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
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-semibold px-4 py-2.5 rounded-xl transition-all shadow-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          >
            <option value="all">All Students</option>
            <option value="pending">Pending Approvals</option>
            <option value="approved">Approved Students</option>
            <option value="rejected">Rejected Students</option>
          </select>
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