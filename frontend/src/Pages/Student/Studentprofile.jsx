import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, GraduationCap, BookOpen, Calendar, Lock, Save, Loader2 } from 'lucide-react';
import { getStudentProfile, updateStudentProfile } from '../../services/studentService';
 
const inputCls = "w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-400/30 focus:border-violet-400 focus:bg-white placeholder-gray-400 transition-all";
const labelCls = "text-xs font-semibold text-gray-500 uppercase tracking-widest";
 
const StudentProfile = () => {
  let savedUser = {};
  try { savedUser = JSON.parse(localStorage.getItem('user') || '{}'); } catch { savedUser = {}; }
 
  const [profile, setProfile] = useState({
    full_name:         savedUser.full_name || '',
    email:             savedUser.personal_email || savedUser.email || '',
    phone:             savedUser.phone || '',
    branch:            savedUser.branch || '',
    enrollment_number: savedUser.enrollment_number || '',
    graduation_year:   savedUser.graduation_year || '',
    cgpa:              savedUser.cgpa || '',
    approval_status:   null,
    rejection_reason:  null,
  });
  const [newPassword, setNewPassword] = useState('');
  const [saving,      setSaving]      = useState(false);
  const [loading,     setLoading]     = useState(true);
  const [success,     setSuccess]     = useState('');
  const [errorMsg,    setErrorMsg]    = useState('');

  useEffect(() => {
    getStudentProfile()
      .then(res => {
        const p = res?.profile || res?.data || res || {};
        setProfile(prev => ({
          ...prev,
          full_name:         p.full_name || prev.full_name,
          email:             p.personal_email || p.email || prev.email,
          phone:             p.phone || prev.phone,
          branch:            p.branch || prev.branch,
          enrollment_number: p.enrollment_number || prev.enrollment_number,
          graduation_year:   p.graduation_year || prev.graduation_year,
          cgpa:              p.cgpa !== undefined && p.cgpa !== null ? p.cgpa : prev.cgpa,
          approval_status:   p.approval_status || null,
          rejection_reason:  p.rejection_reason || null,
        }));
        // Optional: Update local storage with latest status
        localStorage.setItem('user', JSON.stringify({ ...savedUser, ...p }));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);
 
  const handleSave = async () => {
    setSaving(true);
    setSuccess('');
    setErrorMsg('');
    try {
      await updateStudentProfile({
        phone: profile.phone,
        personal_email: profile.email,
        cgpa: profile.cgpa ? parseFloat(profile.cgpa) : undefined,
        graduation_year: profile.graduation_year ? parseInt(profile.graduation_year) : undefined,
        branch: profile.branch
      });
      localStorage.setItem('user', JSON.stringify({ ...savedUser, ...profile, approval_status: 'pending' }));
      setProfile(prev => ({ ...prev, approval_status: 'pending', rejection_reason: null }));
      setSuccess('Profile updated and submitted for review!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };
 
  const isPending = profile.approval_status === 'pending';

  return (
    <div className="space-y-5 pb-10">
      <div>
        <p className="text-[11px] font-bold text-violet-500 uppercase tracking-widest mb-1.5">Student</p>
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">My Profile</h2>
        <p className="text-sm text-gray-400 mt-1">Manage your account details and academic information.</p>
      </div>

      {profile.approval_status === 'pending' && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-xl px-4 py-3 flex items-start gap-3">
          <Loader2 className="w-5 h-5 text-amber-500 animate-spin mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Under Review</p>
            <p className="text-amber-700/80 mt-0.5">Your profile is currently under review by the TPO. You cannot make changes or apply for drives until it is approved.</p>
          </div>
        </div>
      )}

      {profile.approval_status === 'rejected' && (
        <div className="bg-red-50 border border-red-200 text-red-800 text-sm rounded-xl px-4 py-3 flex items-start gap-3">
          <div className="w-5 h-5 rounded-full bg-red-100 text-red-500 flex items-center justify-center shrink-0 mt-0.5">!</div>
          <div>
            <p className="font-semibold">Profile Rejected</p>
            <p className="text-red-700/80 mt-0.5">{profile.rejection_reason || "Your profile was rejected. Please update your details and resubmit."}</p>
          </div>
        </div>
      )}
 
      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-xl px-4 py-3">{success}</div>
      )}

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">{errorMsg}</div>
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
              <input className={`${inputCls} pl-9 disabled:opacity-50 disabled:bg-gray-100`} value={profile.full_name} disabled={isPending}
                onChange={e => setProfile(p => ({ ...p, full_name: e.target.value }))} placeholder="Your full name" />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className={labelCls}>Email</label>
            <div className="relative">
              <Mail size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className={`${inputCls} pl-9 opacity-60 bg-gray-100`} value={profile.email} disabled placeholder="your@email.com" />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className={labelCls}>Phone</label>
            <div className="relative">
              <Phone size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className={`${inputCls} pl-9 font-mono disabled:opacity-50 disabled:bg-gray-100`} value={profile.phone} maxLength={10} disabled={isPending}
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
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="space-y-1.5 lg:col-span-2">
            <label className={labelCls}>Branch</label>
            <div className="relative">
              <BookOpen size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className={`${inputCls} pl-9 disabled:opacity-50 disabled:bg-gray-100`} value={profile.branch} disabled={isPending}
                onChange={e => setProfile(p => ({ ...p, branch: e.target.value }))} placeholder="e.g. Computer Science" />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className={labelCls}>Enrollment No.</label>
            <div className="relative">
              <Lock size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className={`${inputCls} pl-9 opacity-60 bg-gray-100`} value={profile.enrollment_number} disabled placeholder="Auto-generated" />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className={labelCls}>Batch Year</label>
            <div className="relative">
              <Calendar size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className={`${inputCls} pl-9 font-mono disabled:opacity-50 disabled:bg-gray-100`} value={profile.graduation_year} disabled={isPending}
                onChange={e => setProfile(p => ({ ...p, graduation_year: e.target.value.replace(/\D/g, '').slice(0, 4) }))} placeholder="YYYY" />
            </div>
          </div>
          <div className="space-y-1.5 lg:col-span-4">
            <label className={labelCls}>Current CGPA</label>
            <div className="relative w-full md:w-1/2 lg:w-1/4">
              <input type="number" step="0.01" className={`${inputCls} font-mono disabled:opacity-50 disabled:bg-gray-100`} disabled={isPending}
                value={profile.cgpa} onChange={e => setProfile(p => ({ ...p, cgpa: e.target.value }))} placeholder="0.00" />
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