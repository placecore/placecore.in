import React, { useState, useEffect } from 'react';
import {
  CheckCircle2, Clock, Globe, Database, ServerCog,
  AlertTriangle, Zap, RefreshCw, Activity, Shield,
  Mail, Box, ArrowUpRight
} from 'lucide-react';

/* ── Services ── */
const services = [
  { label: 'Backend API',         value: 'Online',      detail: 'All endpoints responding normally',    status: 'good',    icon: CheckCircle2, ic: 'bg-emerald-50 text-emerald-600' },
  { label: 'Database Connection', value: 'Stable',      detail: 'Supabase connected, no query errors',  status: 'good',    icon: Database,     ic: 'bg-emerald-50 text-emerald-600' },
  { label: 'Email Service',       value: 'Online',      detail: 'SendGrid delivering normally',         status: 'good',    icon: Mail,         ic: 'bg-blue-50 text-blue-500'       },
  { label: 'Auth Service',        value: 'Online',      detail: 'Supabase Auth running normally',       status: 'good',    icon: Shield,       ic: 'bg-violet-50 text-violet-500'   },
  { label: 'File Storage',        value: 'Online',      detail: 'Supabase Storage operational',         status: 'good',    icon: Box,          ic: 'bg-teal-50 text-teal-500'       },
  { label: 'Last Deployment',     value: '2 hours ago', detail: 'v1.2.0 — deployed successfully',       status: 'neutral', icon: Clock,        ic: 'bg-gray-50 text-gray-500'       },
  { label: 'Environment',         value: 'Production',  detail: 'Running on v1.2.0',                    status: 'neutral', icon: Globe,        ic: 'bg-orange-50 text-orange-500'   },
];

/* ── Incident log ── */
const incidents = [
  { date: '05 Mar 2026', title: 'Scheduled Maintenance',       desc: 'Database index optimization — no downtime.',   type: 'info'    },
  { date: '01 Mar 2026', title: 'Email Delivery Delay',        desc: 'SendGrid queue delay of ~12 min. Resolved.',   type: 'warning' },
  { date: '22 Feb 2026', title: 'Auth Service Brief Outage',   desc: '4-min disruption. Root cause patched.',        type: 'error'   },
  { date: '14 Feb 2026', title: 'v1.2.0 Deployment',          desc: 'New features deployed. All checks passed.',    type: 'info'    },
];

/* ── Quick metrics ── */
const metrics = [
  { label: 'Uptime',          value: '99.9%',  color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100', icon: Activity },
  { label: 'API Latency',     value: '42ms',   color: 'text-blue-600',    bg: 'bg-blue-50',    border: 'border-blue-100',    icon: Zap      },
  { label: 'Active Sessions', value: '128',    color: 'text-violet-600',  bg: 'bg-violet-50',  border: 'border-violet-100',  icon: ArrowUpRight },
  { label: 'DB Connections',  value: '24/50',  color: 'text-teal-600',    bg: 'bg-teal-50',    border: 'border-teal-100',    icon: Database },
];

const StatusBadge = ({ status, value }) => {
  if (status === 'good') return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />{value}
    </span>
  );
  if (status === 'bad') return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold bg-red-50 text-red-600 border border-red-200">
      <span className="w-1.5 h-1.5 rounded-full bg-red-500" />{value}
    </span>
  );
  return <span className="text-sm font-semibold text-gray-500">{value}</span>;
};

const incidentStyles = {
  info:    { dot: 'bg-blue-400',   line: 'bg-blue-100',   badge: 'bg-blue-50 text-blue-600 border-blue-200',     label: 'Info'        },
  warning: { dot: 'bg-amber-400',  line: 'bg-amber-100',  badge: 'bg-amber-50 text-amber-700 border-amber-200',  label: 'Warning'     },
  error:   { dot: 'bg-red-400',    line: 'bg-red-100',    badge: 'bg-red-50 text-red-600 border-red-200',        label: 'Incident'    },
};

const SASystem = () => {
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [refreshing,  setRefreshing]  = useState(false);

  const allGood = services.every(s => s.status !== 'bad');

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => { setLastRefresh(new Date()); setRefreshing(false); }, 900);
  };

  return (
    <div className="space-y-6 pb-10">

      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <p className="text-[11px] font-bold text-blue-500 uppercase tracking-widest mb-1.5">Super Admin</p>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">System Status</h2>
          <p className="text-sm text-gray-400 mt-1">Real-time infrastructure health and deployment info.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleRefresh}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-gray-500 bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <RefreshCw size={12} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
          <div className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border shadow-sm ${
            allGood ? 'bg-white border-emerald-200 text-emerald-700' : 'bg-white border-red-200 text-red-600'
          }`}>
            <span className={`w-2 h-2 rounded-full animate-pulse ${allGood ? 'bg-emerald-400' : 'bg-red-400'}`} />
            {allGood ? 'All systems operational' : 'Service disruption detected'}
          </div>
        </div>
      </div>

      {/* Quick metrics row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {metrics.map(({ label, value, color, bg, border, icon: Icon }) => (
          <div key={label} className={`${bg} ${border} border rounded-2xl p-4 flex items-center gap-3`}>
            <div className="bg-white/70 rounded-xl p-2 flex-shrink-0">
              <Icon size={15} className={color} />
            </div>
            <div>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">{label}</p>
              <p className={`text-xl font-bold ${color} leading-tight mt-0.5`}>{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Service cards grid */}
      <div>
        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
          <ServerCog size={11} /> Services
        </p>
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {services.map(({ label, value, detail, status, icon: Icon, ic }) => (
            <div key={label} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3.5 hover:shadow-md transition-all duration-200">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${ic}`}>
                <Icon size={18} strokeWidth={1.8} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800">{label}</p>
                <p className="text-[10px] text-gray-400 mt-0.5 truncate">{detail}</p>
              </div>
              <div className="flex-shrink-0">
                <StatusBadge status={status} value={value} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Incident log */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-2.5">
          <div className="w-7 h-7 bg-gray-50 text-gray-500 rounded-lg flex items-center justify-center">
            <AlertTriangle size={13} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-800">Incident History</h3>
            <p className="text-[11px] text-gray-400">Recent events and resolutions</p>
          </div>
        </div>
        <div className="p-5 space-y-0">
          {incidents.map((inc, idx) => {
            const style = incidentStyles[inc.type];
            return (
              <div key={idx} className="flex gap-4 relative">
                {/* Timeline line */}
                {idx < incidents.length - 1 && (
                  <div className="absolute left-[9px] top-5 bottom-0 w-px bg-gray-100" />
                )}
                {/* Dot */}
                <div className={`w-[18px] h-[18px] rounded-full ${style.dot} flex-shrink-0 mt-1 ring-4 ring-white z-10`} />
                {/* Content */}
                <div className="flex-1 pb-5">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{inc.title}</p>
                      <p className="text-[11px] text-gray-400 mt-0.5">{inc.desc}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-lg border ${style.badge}`}>
                        {style.label}
                      </span>
                      <span className="text-[10px] text-gray-400">{inc.date}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center gap-2 text-[11px] text-gray-400">
        <ServerCog size={11} />
        <span>Last refreshed: {lastRefresh.toLocaleTimeString()}</span>
      </div>

    </div>
  );
};

export default SASystem;