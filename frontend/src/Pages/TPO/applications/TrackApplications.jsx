import React, { useState, useEffect } from 'react';
import {
  Search, FileSearch, Loader2, Eye, CheckCircle, XCircle, Clock,
  ArrowLeft, Globe, Briefcase, GraduationCap, Calendar, MapPin,
  BookOpen, Users, Link, Building2, Clock3, Download, FileText,
  ChevronRight
} from 'lucide-react';

// ─── Status Badge (Centered Dot Logic) ────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const map = {
    Applied:     { cls: 'bg-blue-50 text-blue-700 border-blue-200',      dot: 'bg-blue-500'               },
    Shortlisted: { cls: 'bg-violet-50 text-violet-700 border-violet-200',   dot: 'bg-violet-500'             },
    Interview:   { cls: 'bg-amber-50 text-amber-700 border-amber-200',      dot: 'bg-amber-500 animate-pulse'},
    Selected:    { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',dot: 'bg-emerald-500'            },
    Rejected:    { cls: 'bg-red-50 text-red-700 border-red-200',            dot: 'bg-red-500'                },
  };
  const { cls, dot } = map[status] || map.Applied;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold border uppercase tracking-wider ${cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {status}
    </span>
  );
};

const MOCK = [
  { id: 1, student: 'Rahul Sharma',    email: 'rahul.2025@college.edu',  company: 'Google',    role: 'SDE-1', branch: 'CSE',  cgpa: '8.5', appliedOn: '2024-09-10', status: 'Interview'   },
  { id: 2, student: 'Priya Patel',     email: 'priya.2025@college.edu',  company: 'Microsoft', role: 'Analyst', branch: 'ECE',  cgpa: '9.1', appliedOn: '2024-09-08', status: 'Selected'    },
  { id: 3, student: 'Amit Singh',      email: 'amit.2025@college.edu',   company: 'TCS',       role: 'Ninja', branch: 'MECH', cgpa: '7.8', appliedOn: '2024-09-12', status: 'Applied'     },
  { id: 4, student: 'Sneha Gupta',     email: 'sneha.2025@college.edu',  company: 'Google',    role: 'SDE-1', branch: 'CSE',  cgpa: '8.2', appliedOn: '2024-09-05', status: 'Shortlisted' },
  { id: 5, student: 'Vikram Malhotra', email: 'vikram.2025@college.edu', company: 'Amazon',    role: 'Cloud Op', branch: 'CIVIL',cgpa: '6.9', appliedOn: '2024-09-11', status: 'Rejected'    },
];

const fmt = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

// ─── Drive Details View ───────────────────────────────────────────────────────
const DriveDetails = ({ drive, onBack }) => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => { 
      setApplications(MOCK.filter(m => m.company === (drive.company_name || drive.company))); 
      setLoading(false); 
    }, 500);
  }, [drive.id]);

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 bg-white border border-gray-100 rounded-xl hover:bg-gray-50 transition-all shadow-sm">
          <ArrowLeft size={18} className="text-gray-500" />
        </button>
        <div>
          <h2 className="text-xl font-bold text-gray-900">{drive.company_name || drive.company}</h2>
          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">{drive.job_role || drive.role}</p>
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-[2rem] shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm table-fixed">
          <thead className="bg-[#f9fafb] text-[#6b7280] font-bold uppercase text-[10px] tracking-widest border-b border-gray-100">
            <tr>
              <th className="px-8 py-5 w-[40%]">Candidate</th>
              <th className="px-6 py-5 w-[20%] text-center">CGPA</th>
              <th className="px-6 py-5 w-[25%] text-center">Status</th>
              <th className="px-8 py-5 w-[15%] text-right">Resume</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {applications.map(a => (
              <tr key={a.id} className="hover:bg-blue-50/10 transition-colors">
                <td className="px-8 py-4">
                  <p className="font-bold text-gray-800">{a.student}</p>
                  <p className="text-[11px] text-gray-400">{a.email}</p>
                </td>
                <td className="px-6 py-4 text-center font-bold text-teal-600">{a.cgpa}</td>
                <td className="px-6 py-4 text-center"><StatusBadge status={a.status} /></td>
                <td className="px-8 py-4 text-right">
                  <button className="p-2 text-gray-400 hover:text-blue-600"><FileText size={16}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ─── Main Tracker Component ───────────────────────────────────────────────────
const TrackApplications = ({ selectedDrive, onClear }) => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [activeDrive, setActiveDrive] = useState(selectedDrive || null);

  useEffect(() => { if (selectedDrive) setActiveDrive(selectedDrive); }, [selectedDrive]);

  useEffect(() => {
    if (!activeDrive) {
      setLoading(true);
      setTimeout(() => { setApplications(MOCK); setLoading(false); }, 600);
    }
  }, [activeDrive]);

  if (activeDrive) return <DriveDetails drive={activeDrive} onBack={() => { setActiveDrive(null); if (onClear) onClear(); }} />;

  const filtered = applications.filter(a => {
    const q = search.toLowerCase();
    const match = a.student.toLowerCase().includes(q) || a.company.toLowerCase().includes(q);
    return match && (statusFilter === 'All' || a.status === statusFilter);
  });

  return (
    <div className="space-y-6 pb-10 font-sans tracking-tight">
      <div className="flex justify-between items-end px-2">
        <div>
          <h2 className="text-3xl font-extrabold text-[#111827]">Application Tracker</h2>
          <p className="text-sm text-gray-500 font-medium mt-1">Review student status across all institutional drives.</p>
        </div>
        <div className="relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            value={search} onChange={e => setSearch(e.target.value)} 
            placeholder="Search student or company..."
            className="pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-2xl w-72 text-sm font-bold focus:ring-4 focus:ring-teal-500/10 outline-none transition-all" 
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-2">
        {[
          { label: 'Shortlisted', key: 'Shortlisted', icon: Eye, color: 'text-violet-600', bg: 'bg-violet-50' },
          { label: 'In Interview', key: 'Interview', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Selected', key: 'Selected', icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Total Apps', key: 'All', icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-50' }
        ].map((item) => (
          <button 
            key={item.label} onClick={() => setStatusFilter(item.key)}
            className={`p-5 rounded-[2rem] border transition-all text-left ${statusFilter === item.key ? 'border-teal-500 bg-teal-50/30' : 'bg-white border-gray-100 hover:shadow-md'}`}
          >
            <div className={`w-10 h-10 ${item.bg} ${item.color} rounded-xl flex items-center justify-center mb-3`}><item.icon size={20}/></div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.label}</p>
            <p className="text-2xl font-black text-gray-900 mt-1">
              {loading ? '—' : (item.key === 'All' ? applications.length : applications.filter(a => a.status === item.key).length)}
            </p>
          </button>
        ))}
      </div>

      {/* Main Table - PERFECT ALIGNMENT FIX */}
      <div className="bg-white border border-gray-100 rounded-[2.5rem] shadow-sm overflow-hidden mx-2">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm table-fixed border-collapse">
            <thead className="bg-[#f9fafb] text-[#6b7280] font-bold uppercase text-[10px] tracking-widest border-b border-gray-100">
              <tr>
                <th className="px-8 py-6 w-[30%]">Student</th>
                <th className="px-6 py-6 w-[25%]">Applied For</th>
                <th className="px-6 py-6 w-[20%] text-center">Current Phase</th>
                <th className="px-6 py-6 w-[15%] text-center">Applied Date</th>
                <th className="px-8 py-6 w-[10%] text-right pr-10">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan="5" className="py-20 text-center"><Loader2 className="animate-spin mx-auto text-gray-300" /></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan="5" className="py-20 text-center text-gray-400 font-bold">No Applications Found</td></tr>
              ) : (
                filtered.map(a => (
                  <tr key={a.id} className="hover:bg-blue-50/10 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-50 to-teal-100 text-teal-700 font-bold flex items-center justify-center border border-teal-200/50">
                          {a.student.charAt(0)}
                        </div>
                        <div className="truncate">
                          <p className="font-bold text-gray-900 leading-none">{a.student}</p>
                          <p className="text-[11px] text-gray-400 mt-1 font-medium">{a.branch}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <p className="font-bold text-gray-800 leading-none">{a.company}</p>
                      <p className="text-[11px] text-teal-600 font-bold mt-1 uppercase tracking-tighter">{a.role}</p>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="px-6 py-5 text-center text-xs text-gray-500 font-bold">
                      {fmt(a.appliedOn)}
                    </td>
                    <td className="px-8 py-5 text-right pr-10">
                      <button className="p-2.5 rounded-xl bg-gray-50 text-gray-400 hover:bg-teal-50 hover:text-teal-600 transition-all active:scale-95 border border-transparent hover:border-teal-100">
                        <ChevronRight size={18} strokeWidth={2.5} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TrackApplications;