import React, { useState } from 'react';
import { User, Mail, Phone, GraduationCap, BookOpen, Calendar, Lock, Save, Loader2 } from 'lucide-react';
 
const inputCls = "w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-400/30 focus:border-violet-400 focus:bg-white placeholder-gray-400 transition-all";
const labelCls = "text-xs font-semibold text-gray-500 uppercase tracking-widest";
 
const StudentProfile = () => {
  let savedUser = {};
  try { savedUser = JSON.parse(localStorage.getItem('user') || '{}'); } catch { savedUser = {}; }
 
  const [profile, setProfile] = useState({
    full_name:         savedUser.full_name || '',
    email:             savedUser.email || '',
    phone:             savedUser.phone || '',
    branch:            savedUser.branch || '',
    enrollment_number: savedUser.enrollment_number || '',
    graduation_year:   savedUser.graduation_year || '',
    cgpa:              savedUser.cgpa || '',
  });
  const [newPassword, setNewPassword] = useState('');
  const [saving,      setSaving]      = useState(false);
  const [success,     setSuccess]     = useState('');
 
  const handleSave = async () => {
    setSaving(true);
    // TODO: connect to API when student update endpoint is ready
    setTimeout(() => {
      localStorage.setItem('user', JSON.stringify({ ...savedUser, ...profile }));
      setSuccess('Profile updated successfully!');
      setSaving(false);
      setTimeout(() => setSuccess(''), 3000);
    }, 800);
  };
 
  return (
    <div className="space-y-5 pb-10">
      <div>
        <p className="text-[11px] font-bold text-violet-500 uppercase tracking-widest mb-1.5">Student</p>
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">My Profile</h2>
        <p className="text-sm text-gray-400 mt-1">Manage your account details and academic information.</p>
      </div>
 
      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-xl px-4 py-3">{success}</div>
      )}
 
      {/* Avatar */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-400 to-violet-600 text-white text-2xl font-bold flex items-center justify-center flex-shrink-0">
          {(profile.full_name || profile.email || 'S').charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="text-base font-bold text-gray-900">{profile.full_name || 'Student'}</p>
          <p className="text-sm text-gray-400">{profile.email}</p>
          <p className="text-xs text-violet-500 font-semibold mt-0.5">Student · {profile.branch || 'N/A'} · Batch {profile.graduation_year || 'N/A'}</p>
        </div>
      </div>
 
      {/* Personal Info */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-2.5">
          <div className="w-7 h-7 bg-violet-50 text-violet-600 rounded-lg flex items-center justify-center"><User size={14} /></div>
          <h3 className="text-sm font-semibold text-gray-800">Personal Information</h3>
        </div>
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className={labelCls}>Full Name</label>
            <div className="relative">
              <User size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className={`${inputCls} pl-9`} value={profile.full_name}
                onChange={e => setProfile(p => ({ ...p, full_name: e.target.value }))} placeholder="Your full name" />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className={labelCls}>Email</label>
            <div className="relative">
              <Mail size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className={`${inputCls} pl-9 opacity-60`} value={profile.email} disabled placeholder="your@email.com" />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className={labelCls}>Phone</label>
            <div className="relative">
              <Phone size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className={`${inputCls} pl-9 font-mono`} value={profile.phone} maxLength={10}
                onChange={e => setProfile(p => ({ ...p, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))} placeholder="10-digit mobile number" />
            </div>
          </div>
        </div>
      </div>
 
      {/* Academic Info */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-2.5">
          <div className="w-7 h-7 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center"><GraduationCap size={14} /></div>
          <h3 className="text-sm font-semibold text-gray-800">Academic Information</h3>
        </div>
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className={labelCls}>Branch</label>
            <div className="relative">
              <BookOpen size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className={`${inputCls} pl-9`} value={profile.branch}
                onChange={e => setProfile(p => ({ ...p, branch: e.target.value }))} placeholder="Computer Science" />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className={labelCls}>Enrollment Number</label>
            <div className="relative">
              <User size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className={`${inputCls} pl-9`} value={profile.enrollment_number}
                onChange={e => setProfile(p => ({ ...p, enrollment_number: e.target.value }))} placeholder="0832CS211234" />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className={labelCls}>Graduation Year</label>
            <div className="relative">
              <Calendar size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className={`${inputCls} pl-9`} value={profile.graduation_year}
                onChange={e => setProfile(p => ({ ...p, graduation_year: e.target.value }))} placeholder="2025" />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className={labelCls}>Current CGPA</label>
            <div className="relative">
              <GraduationCap size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className={`${inputCls} pl-9`} type="number" step="0.01" min="0" max="10"
                value={profile.cgpa}
                onChange={e => setProfile(p => ({ ...p, cgpa: e.target.value }))} placeholder="8.5" />
            </div>
          </div>
        </div>
      </div>
 
      {/* Security */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-2.5">
          <div className="w-7 h-7 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center"><Lock size={14} /></div>
          <h3 className="text-sm font-semibold text-gray-800">Security</h3>
        </div>
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className={labelCls}>New Password</label>
            <div className="relative">
              <Lock size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="password" className={`${inputCls} pl-9`} value={newPassword}
                onChange={e => setNewPassword(e.target.value)} placeholder="Leave blank to keep same" />
            </div>
          </div>
        </div>
      </div>
 
      {/* Save */}
      <div className="flex justify-end">
        <button onClick={handleSave} disabled={saving}
          className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow-sm shadow-violet-200">
          {saving ? <><Loader2 size={14} className="animate-spin" /> Saving…</> : <><Save size={14} /> Save Changes</>}
        </button>
      </div>
    </div>
  );
};
 
export default StudentProfile;