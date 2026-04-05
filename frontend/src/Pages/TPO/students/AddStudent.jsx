import React, { useState } from 'react';
import { ArrowLeft, Save, UserPlus, Mail, Hash, BookOpen, GraduationCap, Loader2, Phone } from 'lucide-react';
import { addStudent } from '../../../services/tpoService';
 
const inputCls = "w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400/30 focus:border-teal-400 focus:bg-white placeholder-gray-400 transition-all";
const labelCls = "text-xs font-semibold text-gray-500 uppercase tracking-widest";
 
const AddStudent = ({ onBack }) => {
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    enrollmentNo: '', branch: '', cgpa: '', batch: '2025'
  });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
 
  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await addStudent({
        full_name:         `${formData.firstName} ${formData.lastName}`.trim(),
        personal_email:    formData.email,   // ← backend uses personal_email
        email:             formData.email,   // ← send both just in case
        phone:             formData.phone || null,
        enrollment_number: formData.enrollmentNo,
        branch:            formData.branch,
        graduation_year:   parseInt(formData.batch),
        cgpa:              formData.cgpa ? parseFloat(formData.cgpa) : null,
      });
      onBack();
    } catch (err) {
      setError(err?.response?.data?.message || err?.response?.data?.error || 'Failed to add student. Please try again.');
    } finally {
      setLoading(false);
    }
  };
 
  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-2 rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div>
          <p className="text-[11px] font-bold text-teal-500 uppercase tracking-widest mb-0.5">TPO · Students</p>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Add New Student</h2>
        </div>
      </div>
 
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-2.5">
          <div className="w-7 h-7 bg-teal-50 text-teal-600 rounded-lg flex items-center justify-center"><UserPlus size={14} /></div>
          <h3 className="text-sm font-semibold text-gray-800">Personal &amp; Academic Details</h3>
        </div>
 
        {error && (
          <div className="mx-6 mt-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">{error}</div>
        )}
 
        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className={labelCls}>First Name</label>
              <input type="text" name="firstName" required value={formData.firstName} onChange={handleChange} placeholder="e.g. Rahul" className={inputCls} />
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Last Name</label>
              <input type="text" name="lastName" required value={formData.lastName} onChange={handleChange} placeholder="e.g. Sharma" className={inputCls} />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <label className={labelCls}>Official Email <span className="text-red-400">*</span></label>
              <div className="relative">
                <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="email" name="email" required value={formData.email} onChange={handleChange}
                  placeholder="rahul.2025@college.edu" className={`${inputCls} pl-9`} />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Phone</label>
              <div className="relative">
                <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="tel" name="phone" value={formData.phone} onChange={handleChange}
                  placeholder="9999999999" className={`${inputCls} pl-9`} />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Enrollment No. <span className="text-red-400">*</span></label>
              <div className="relative">
                <Hash size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" name="enrollmentNo" required value={formData.enrollmentNo} onChange={handleChange}
                  placeholder="e.g. 0827CS211001" className={`${inputCls} pl-9`} />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Branch <span className="text-red-400">*</span></label>
              <div className="relative">
                <BookOpen size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <select name="branch" required value={formData.branch} onChange={handleChange} className={`${inputCls} pl-9`}>
                  <option value="">Select Branch</option>
                  <option value="CSE">Computer Science (CSE)</option>
                  <option value="IT">Information Technology (IT)</option>
                  <option value="ECE">Electronics (ECE)</option>
                  <option value="EE">Electrical (EE)</option>
                  <option value="MECH">Mechanical</option>
                  <option value="CIVIL">Civil</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Current CGPA</label>
              <input type="number" step="0.01" min="0" max="10" name="cgpa" value={formData.cgpa}
                onChange={handleChange} placeholder="e.g. 8.5" className={inputCls} />
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Graduation Year</label>
              <div className="relative">
                <GraduationCap size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <select name="batch" value={formData.batch} onChange={handleChange} className={`${inputCls} pl-9`}>
                  <option value="2025">2025</option>
                  <option value="2026">2026</option>
                  <option value="2027">2027</option>
                  <option value="2028">2028</option>
                </select>
              </div>
            </div>
          </div>
 
          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-50">
            <button type="button" onClick={onBack}
              className="px-4 py-2.5 text-sm font-semibold text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow-sm shadow-teal-200">
              {loading ? <><Loader2 size={14} className="animate-spin" /> Saving…</> : <><Save size={14} /> Save Student</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
 
export default AddStudent;