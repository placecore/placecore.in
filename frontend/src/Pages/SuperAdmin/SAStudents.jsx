import React, { useState, useEffect } from 'react';
import { getColleges } from '../../services/adminService';
import {
  GraduationCap, Info, CheckCircle2, Clock,
  Users, TrendingUp, ShieldCheck, Loader2
} from 'lucide-react';

/* ── Skeleton ── */
const Skeleton = ({ className = '' }) => (
  <div className={`bg-gray-100 rounded-lg animate-pulse ${className}`} />
);

/* ── Stat Card ── */
const StatCard = ({ title, value, sub, icon: Icon, iconBg, iconTxt, border, loading }) => {
  if (loading) return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
      <div className="flex justify-between items-start">
        <Skeleton className="w-10 h-10 rounded-xl" />
        <Skeleton className="w-16 h-4 rounded-lg" />
      </div>
      <Skeleton className="w-14 h-8 rounded-lg" />
      <Skeleton className="w-28 h-3 rounded" />
    </div>
  );
  return (
    <div className={`bg-white rounded-2xl border ${border} p-5 flex flex-col gap-3 hover:shadow-lg transition-all duration-300`}>
      <div className={`${iconBg} ${iconTxt} p-2.5 rounded-xl w-fit`}>
        <Icon size={18} strokeWidth={2} />
      </div>
      <div>
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-gray-900 leading-none tracking-tight">{value}</h3>
      </div>
      <p className="text-[11px] text-gray-400 leading-relaxed">{sub}</p>
    </div>
  );
};

const SAStudents = () => {
  const [colleges, setColleges] = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getColleges();
        setColleges(Array.isArray(data) ? data : []);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  // Placeholder per-college student data until a students endpoint exists
  const PLACEHOLDER = { total: 1024, active: 980, pending: 44 };

  const totalStudents  = colleges.length * PLACEHOLDER.total;
  const totalActive    = colleges.length * PLACEHOLDER.active;
  const totalPending   = colleges.length * PLACEHOLDER.pending;
  const placementRate  = '68%';

  return (
    <div className="space-y-6 pb-10">

      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-[11px] font-bold text-blue-500 uppercase tracking-widest mb-1.5">Super Admin</p>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Students</h2>
          <p className="text-sm text-gray-400 mt-1">View student distribution across all institutions.</p>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          loading={loading}
          title="Total Students"
          value={loading ? '—' : totalStudents.toLocaleString()}
          sub="Across all institutions"
          icon={Users}
          iconBg="bg-violet-50" iconTxt="text-violet-600" border="border-violet-100"
        />
        <StatCard
          loading={loading}
          title="Verified Students"
          value={loading ? '—' : totalActive.toLocaleString()}
          sub="Active & verified accounts"
          icon={ShieldCheck}
          iconBg="bg-emerald-50" iconTxt="text-emerald-600" border="border-emerald-100"
        />
        <StatCard
          loading={loading}
          title="Pending Verification"
          value={loading ? '—' : totalPending.toLocaleString()}
          sub="Awaiting TPO approval"
          icon={Clock}
          iconBg="bg-amber-50" iconTxt="text-amber-600" border="border-amber-100"
        />
        <StatCard
          loading={loading}
          title="Placement Rate"
          value={placementRate}
          sub="Students placed this year"
          icon={TrendingUp}
          iconBg="bg-blue-50" iconTxt="text-blue-600" border="border-blue-100"
        />
      </div>

      {/* College-wise breakdown table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-2.5">
          <div className="w-7 h-7 bg-violet-50 text-violet-600 rounded-lg flex items-center justify-center">
            <GraduationCap size={14} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-800">Student Distribution</h3>
            <p className="text-[11px] text-gray-400">College-wise breakdown</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1,2,3].map(i => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : colleges.length === 0 ? (
            <div className="py-16 flex flex-col items-center gap-3 text-center">
              <div className="w-12 h-12 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-center">
                <GraduationCap size={22} className="text-gray-300" />
              </div>
              <p className="text-sm font-semibold text-gray-400">No colleges found</p>
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-gray-50/80 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                  <th className="px-5 py-3">College</th>
                  <th className="px-4 py-3 text-center">Total Students</th>
                  <th className="px-4 py-3 text-center">Verified</th>
                  <th className="px-4 py-3 text-center">Pending Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {colleges.map((col, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-violet-50 text-violet-600 border border-violet-100 flex items-center justify-center font-bold text-sm flex-shrink-0">
                          {(col.college_name || col.name || '?').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800 text-sm">{col.college_name || col.name}</p>
                          <span className="text-[10px] font-mono text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-md">
                            {col.college_code || col.code}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="text-sm font-semibold text-gray-700 bg-gray-50 border border-gray-100 px-2.5 py-1 rounded-lg">
                        {PLACEHOLDER.total.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 size={11} /> {PLACEHOLDER.active.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                        <Clock size={11} /> {PLACEHOLDER.pending}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer note */}
        {!loading && colleges.length > 0 && (
          <div className="px-5 py-3 border-t border-gray-50 bg-gray-50/40">
            <p className="text-[11px] text-gray-400">
              Student counts are placeholder values — connect a students API endpoint to show live data.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SAStudents;