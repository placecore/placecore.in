import React, { useState, useEffect } from 'react';
import { User, Mail, Building, Phone, Loader2, ShieldCheck, MapPin, Save } from 'lucide-react';
 
const TPOProfile = () => {
  let savedUser = {};
  try { savedUser = JSON.parse(localStorage.getItem('user') || '{}'); } catch { savedUser = {}; }
 
  const [tpoData, setTpoData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
 
  const fetchTPOProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      if (!token) { setError('Please log in to view your profile.'); return; }
 
      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'}/api/tpo/profile`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
 
      if (res.ok) {
        const data = await res.json();
        setTpoData(data.profile || data.tpo || data);
      } else {
        // Fallback to localStorage user if API not ready
        setTpoData(savedUser);
      }
    } catch {
      // Fallback to localStorage user
      setTpoData(savedUser);
    } finally {
      setLoading(false);
    }
  };
 
  useEffect(() => { fetchTPOProfile(); }, []);
 
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <Loader2 className="animate-spin text-teal-600" size={40} />
        <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">Loading Profile...</p>
      </div>
    );
  }
 
  if (error) {
    return (
      <div className="p-10 text-center bg-red-50 rounded-3xl border border-red-100 mx-4 mt-10">
        <p className="text-red-600 font-bold">{error}</p>
        <button onClick={fetchTPOProfile} className="mt-4 text-sm text-red-700 underline font-bold">Retry</button>
      </div>
    );
  }
 
  const name      = tpoData?.full_name  || savedUser?.full_name  || 'Placement Officer';
  const email     = tpoData?.email      || savedUser?.email      || '—';
  const college   = tpoData?.colleges?.college_name || tpoData?.college_name || tpoData?.college || savedUser?.college_name || savedUser?.college || '—';
  const phone     = tpoData?.phone      || savedUser?.phone      || '—';
  const status    = tpoData?.status     || savedUser?.status     || 'Active';
 
  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div>
        <p className="text-[11px] font-bold text-teal-500 uppercase tracking-widest mb-1.5">TPO</p>
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">My Profile</h2>
        <p className="text-sm text-gray-400 mt-1">Your institutional account details.</p>
      </div>
 
      {/* Profile Card */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {/* Banner */}
        <div className="px-6 py-6 border-b border-gray-50 flex items-center gap-4">
          <div className="w-14 h-14 bg-teal-600 text-white rounded-2xl flex items-center justify-center text-xl font-black shadow-sm shadow-teal-100 flex-shrink-0">
            {name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">{name}</h3>
            <div className="flex items-center gap-2 mt-0.5">
              <ShieldCheck size={13} className="text-teal-600" />
              <span className="text-xs font-bold text-teal-600 uppercase tracking-wider">
                {status === 'Active' ? 'Verified TPO' : status}
              </span>
            </div>
          </div>
        </div>
 
        {/* Info Grid */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            { label: 'Full Name',       value: name,    icon: User     },
            { label: 'Official Email',  value: email,   icon: Mail     },
            { label: 'College',         value: college, icon: Building },
            { label: 'Phone Number',    value: phone,   icon: Phone    },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</label>
              <div className="relative">
                <Icon size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={value}
                  readOnly
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-semibold text-gray-700 outline-none cursor-default"
                />
              </div>
            </div>
          ))}
        </div>
 
        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between">
          <p className="text-[11px] text-gray-400">Account managed by your institution's admin.</p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Active</span>
          </div>
        </div>
      </div>
    </div>
  );
};
 
export default TPOProfile;