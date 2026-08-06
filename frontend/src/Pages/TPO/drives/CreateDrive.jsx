import React, { useState } from 'react';
import { ArrowLeft, Save, Briefcase, DollarSign, FileText, Link, Loader2, Calendar } from 'lucide-react';
import { addDrive, updateDrive } from '../../../services/tpoService';

const inputCls = "w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400/30 focus:border-teal-400 focus:bg-white placeholder-gray-400 transition-all";
const labelCls = "text-xs font-semibold text-gray-500 uppercase tracking-widest";

const CreateDrive = ({ onBack, drive: initialDrive }) => {
  const isEdit = Boolean(initialDrive && initialDrive.id);
  const arrToStr = (val) => {
    if (!val) return '';
    if (Array.isArray(val)) return val.join(', ');
    return String(val);
  };
  const dateToStr = (val) => {
    if (!val) return '';
    try {
      return new Date(val).toISOString().split('T')[0];
    } catch {
      return val;
    }
  };

  const [formData, setFormData] = useState({
    company_name:          initialDrive?.company_name || initialDrive?.company || '',
    company_website:       initialDrive?.company_website || '',
    job_role:              initialDrive?.job_role || initialDrive?.role || '',
    job_description:       initialDrive?.job_description || '',
    department:            initialDrive?.department || '',
    min_cgpa:              initialDrive?.min_cgpa ?? '',
    registration_deadline: dateToStr(initialDrive?.registration_deadline),
    drive_date:            dateToStr(initialDrive?.drive_date),
    registration_link:     initialDrive?.registration_link || '',
    work_locations:        arrToStr(initialDrive?.work_locations),
    working_days:          initialDrive?.working_days || '',
    eligible_batch:        arrToStr(initialDrive?.eligible_batch),
    eligible_courses:      arrToStr(initialDrive?.eligible_courses),
  });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const payload = {
        ...formData,
        min_cgpa:         parseFloat(formData.min_cgpa) || 0,
        eligible_batch:   formData.eligible_batch   ? formData.eligible_batch.split(',').map(s => s.trim()).filter(Boolean)   : [],
        eligible_courses: formData.eligible_courses ? formData.eligible_courses.split(',').map(s => s.trim()).filter(Boolean) : [],
        work_locations:   formData.work_locations   ? formData.work_locations.split(',').map(s => s.trim()).filter(Boolean)   : [],
      };

      if (isEdit) {
        await updateDrive(initialDrive.id, payload);
      } else {
        await addDrive(payload);
      }
      onBack();
    } catch (err) {
      setError(err?.response?.data?.message || `Failed to ${isEdit ? 'update' : 'post'} drive. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-2 rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div>
          <p className="text-[11px] font-bold text-teal-500 uppercase tracking-widest mb-0.5">TPO · Drives</p>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">{isEdit ? 'Edit Drive' : 'Post New Drive'}</h2>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Section 1: Company & Job */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-2.5">
            <div className="w-7 h-7 bg-teal-50 text-teal-600 rounded-lg flex items-center justify-center"><Briefcase size={14} /></div>
            <h3 className="text-sm font-semibold text-gray-800">Company &amp; Job Details</h3>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className={labelCls}>Company Name <span className="text-red-400">*</span></label>
              <input type="text" name="company_name" required value={formData.company_name} onChange={handleChange} placeholder="e.g. Google" className={inputCls} />
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Company Website</label>
              <div className="relative">
                <Link size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="url" name="company_website" value={formData.company_website} onChange={handleChange} placeholder="https://google.com" className={`${inputCls} pl-9`} />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Job Role / Title <span className="text-red-400">*</span></label>
              <input type="text" name="job_role" required value={formData.job_role} onChange={handleChange} placeholder="e.g. Software Engineer" className={inputCls} />
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Department</label>
              <input type="text" name="department" value={formData.department} onChange={handleChange} placeholder="e.g. Engineering" className={inputCls} />
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Registration Deadline <span className="text-red-400">*</span></label>
              <div className="relative">
                <Calendar size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="date" name="registration_deadline" required value={formData.registration_deadline} onChange={handleChange} className={`${inputCls} pl-9`} />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Drive Date</label>
              <div className="relative">
                <Calendar size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="date" name="drive_date" value={formData.drive_date} onChange={handleChange} className={`${inputCls} pl-9`} />
              </div>
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <div className="flex items-center justify-between flex-wrap gap-1">
                <label className={labelCls}>External Company Registration Link</label>
                <span className="text-[11px] text-gray-400 font-medium">Optional — Leave blank to use Internal Registration Form</span>
              </div>
              <div className="relative">
                <Link size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="url" name="registration_link" value={formData.registration_link} onChange={handleChange} placeholder="https://careers.google.com/jobs/apply/... (Optional)" className={`${inputCls} pl-9`} />
              </div>
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <label className={labelCls}>Job Description</label>
              <textarea name="job_description" rows={3} value={formData.job_description} onChange={handleChange}
                placeholder="Key skills, interview rounds, responsibilities..."
                className={`${inputCls} resize-none`} />
            </div>
          </div>
        </div>

        {/* Section 2: Eligibility */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-2.5">
            <div className="w-7 h-7 bg-violet-50 text-violet-600 rounded-lg flex items-center justify-center"><FileText size={14} /></div>
            <h3 className="text-sm font-semibold text-gray-800">Eligibility &amp; Location</h3>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className={labelCls}>Minimum CGPA</label>
              <input type="number" step="0.1" min="0" max="10" name="min_cgpa" value={formData.min_cgpa} onChange={handleChange} placeholder="e.g. 7.0" className={inputCls} />
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Eligible Batch</label>
              <input type="text" name="eligible_batch" value={formData.eligible_batch} onChange={handleChange} placeholder="e.g. 2025" className={inputCls} />
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Eligible Courses</label>
              <input type="text" name="eligible_courses" value={formData.eligible_courses} onChange={handleChange} placeholder="e.g. B.Tech CSE" className={inputCls} />
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Work Location</label>
              <input type="text" name="work_locations" value={formData.work_locations} onChange={handleChange} placeholder="e.g. Bangalore, Remote" className={inputCls} />
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Working Days</label>
              <input type="text" name="working_days" value={formData.working_days} onChange={handleChange} placeholder="e.g. 5 days/week" className={inputCls} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3">
          <button type="button" onClick={onBack} className="px-4 py-2.5 text-sm font-semibold text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={loading}
            className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow-sm shadow-teal-200">
            {loading ? <><Loader2 size={14} className="animate-spin" /> Posting…</> : <><Save size={14} /> Publish Drive</>}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateDrive;