import React from 'react';
import { BarChart3, PieChart, TrendingUp, Users, Award, Download, Calendar } from 'lucide-react';

const branchData = [
  { branch: 'CSE',   placed: 85, total: 100, color: 'bg-teal-500'   },
  { branch: 'ECE',   placed: 60, total: 90,  color: 'bg-violet-500' },
  { branch: 'MECH',  placed: 45, total: 80,  color: 'bg-amber-500'  },
  { branch: 'CIVIL', placed: 30, total: 60,  color: 'bg-blue-500'   },
];

const topRecruiters = [
  { name: 'TCS Digital', offers: 120, avgPackage: '7.5 LPA' },
  { name: 'Wipro Turbo', offers: 85,  avgPackage: '6.5 LPA' },
  { name: 'Infosys',     offers: 60,  avgPackage: '5.0 LPA' },
  { name: 'Capgemini',   offers: 45,  avgPackage: '4.5 LPA' },
];

const Reports = () => (
  <div className="space-y-6 pb-10">
    {/* Header */}
    <div className="flex items-end justify-between flex-wrap gap-4">
      <div>
        <p className="text-[11px] font-bold text-teal-500 uppercase tracking-widest mb-1.5">TPO</p>
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Placement Analytics</h2>
        <p className="text-sm text-gray-400 mt-1">Real-time insights on student performance and recruitment.</p>
      </div>
      <div className="flex gap-2">
        <button className="inline-flex items-center gap-2 bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-semibold px-4 py-2.5 rounded-xl transition-all shadow-sm">
          <Calendar size={14} /> Last 6 Months
        </button>
        <button className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all shadow-sm shadow-teal-200">
          <Download size={14} /> Export Report
        </button>
      </div>
    </div>

    {/* Metric cards */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      <div className="bg-gradient-to-br from-teal-500 to-teal-700 rounded-2xl p-6 text-white shadow-lg shadow-teal-500/20">
        <div className="flex items-center justify-between mb-4">
          <div className="p-2 bg-white/20 rounded-xl"><TrendingUp size={20} /></div>
          <span className="text-xs font-semibold bg-white/20 px-2.5 py-1 rounded-lg">+12% vs last year</span>
        </div>
        <h3 className="text-3xl font-bold">4.5 LPA</h3>
        <p className="text-teal-100 text-sm mt-1">Average Package</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
        <div className="w-10 h-10 bg-violet-50 text-violet-600 rounded-xl flex items-center justify-center mb-4"><Award size={18} /></div>
        <h3 className="text-3xl font-bold text-gray-900">18 LPA</h3>
        <p className="text-gray-400 text-sm mt-1">Highest Package · Amazon</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
        <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-4"><Users size={18} /></div>
        <h3 className="text-3xl font-bold text-gray-900">68%</h3>
        <p className="text-gray-400 text-sm mt-1">Overall Placement Ratio</p>
      </div>
    </div>

    <div className="grid lg:grid-cols-3 gap-5">
      {/* Branch bar chart */}
      <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-7 h-7 bg-teal-50 text-teal-600 rounded-lg flex items-center justify-center"><BarChart3 size={14} /></div>
          <h3 className="text-sm font-semibold text-gray-800">Branch-wise Placements</h3>
        </div>
        <div className="space-y-5">
          {branchData.map(item => (
            <div key={item.branch}>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-semibold text-gray-700">{item.branch} Engineering</span>
                <span className="text-gray-400">{item.placed}/{item.total} Placed</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2.5">
                <div className={`h-2.5 rounded-full ${item.color} transition-all duration-500`} style={{ width: `${(item.placed / item.total) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Status donut */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-7 h-7 bg-violet-50 text-violet-600 rounded-lg flex items-center justify-center"><PieChart size={14} /></div>
          <h3 className="text-sm font-semibold text-gray-800">Current Status</h3>
        </div>
        <div className="flex flex-col items-center justify-center py-4">
          <div className="relative w-36 h-36 rounded-full border-[14px] border-gray-100 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-[14px] border-teal-500 border-r-transparent border-b-transparent rotate-45" />
            <div className="text-center z-10">
              <span className="text-2xl font-bold text-gray-900">856</span>
              <p className="text-[10px] text-gray-400 uppercase font-semibold">Placed</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-8 w-full">
            <div className="text-center p-3 bg-gray-50 rounded-xl">
              <p className="text-gray-400 text-xs">Unplaced</p>
              <p className="font-bold text-gray-800 text-lg">384</p>
            </div>
            <div className="text-center p-3 bg-teal-50 rounded-xl">
              <p className="text-teal-500 text-xs">Total</p>
              <p className="font-bold text-teal-800 text-lg">1,240</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* Top recruiters */}
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-50">
        <h3 className="text-sm font-semibold text-gray-800">Top Recruiting Companies</h3>
      </div>
      <table className="w-full text-sm text-left">
        <thead>
          <tr className="bg-gray-50/80 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
            <th className="px-5 py-3">Company</th>
            <th className="px-4 py-3">Offers Made</th>
            <th className="px-4 py-3">Avg Package</th>
            <th className="px-4 py-3">Trend</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {topRecruiters.map((c, i) => (
            <tr key={i} className="hover:bg-gray-50/60 transition-colors">
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 text-white text-xs font-bold flex items-center justify-center">{c.name.charAt(0)}</div>
                  <span className="font-semibold text-gray-800">{c.name}</span>
                </div>
              </td>
              <td className="px-4 py-4 text-gray-500">{c.offers}</td>
              <td className="px-4 py-4 text-gray-500">{c.avgPackage}</td>
              <td className="px-4 py-4">
                <span className="inline-flex items-center gap-1 text-emerald-600 text-xs font-semibold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">▲ High Hiring</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default Reports;