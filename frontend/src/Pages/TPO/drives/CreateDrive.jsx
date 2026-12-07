import { useRef, useState } from 'react';
import { ArrowLeft, Save, Briefcase, FileText, Link, Loader2, Calendar, Pencil, X } from 'lucide-react';
import { addDrive, updateDrive } from '../../../services/tpoService';

const inputCls = "w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400/30 focus:border-teal-400 focus:bg-white placeholder-gray-400 transition-all";
const labelCls = "text-xs font-semibold text-gray-500 uppercase tracking-widest";

const maxKeywords = 15;
const maxKeywordLength = 80;
const jdTemplateHeadings = ['Responsibilities', 'Required Skills', 'Preferred Skills', 'Commitments'];

function missingJdHeadings(description) {
  const headings = new Set(description.split(/\r?\n/)
    .map(line => line.trim().replace(/^#+\s*/, '').replace(/:$/, '').trim().toLowerCase()));
  return jdTemplateHeadings.filter(heading => !headings.has(heading.toLowerCase()));
}

function mergeKeywords(keywords, draft, editingKeyword) {
  const entries = draft.split(',').map(keyword => keyword.trim()).filter(Boolean);
  if (!entries.length) return { keywords };
  if (entries.some(keyword => keyword.length > maxKeywordLength)) {
    return { error: `Each keyword can be up to ${maxKeywordLength} characters.` };
  }

  const nextKeywords = [...keywords];
  const editIndex = nextKeywords.indexOf(editingKeyword);
  if (editIndex === -1) {
    nextKeywords.push(...entries);
  } else {
    nextKeywords.splice(editIndex, 1, ...entries);
  }

  const seen = new Set();
  const unique = nextKeywords.filter(keyword => {
    const key = keyword.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  if (unique.length > maxKeywords) return { error: `Add up to ${maxKeywords} keywords.` };
  return { keywords: unique };
}

const CreateDrive = ({ drive, onBack }) => (
  <DriveForm key={drive?.id ?? 'new'} drive={drive} onBack={onBack} />
);

function DriveForm({ onBack, drive: initialDrive }) {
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
    company_overview:      initialDrive?.company_overview || '',
    job_role:              initialDrive?.job_role || initialDrive?.role || '',
    job_description:       initialDrive?.job_description || '',
    jd_keywords:           initialDrive?.jd_keywords ?? [],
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
  const [keywordDraft, setKeywordDraft] = useState('');
  const [editingKeyword, setEditingKeyword] = useState(null);
  const [keywordError, setKeywordError] = useState('');
  const keywordInput = useRef(null);
  const jobDescriptionInput = useRef(null);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const addJdTemplate = () => {
    setFormData(prev => ({
      ...prev,
      job_description: [
        prev.job_description.trimEnd(),
        ...missingJdHeadings(prev.job_description).map(heading => heading + ':\n'),
      ].filter(Boolean).join('\n\n'),
    }));
    jobDescriptionInput.current?.focus();
  };

  const resetKeywordInput = () => {
    setKeywordDraft('');
    setEditingKeyword(null);
    setKeywordError('');
  };

  const addKeywords = (draft) => {
    const { keywords, error } = mergeKeywords(formData.jd_keywords, draft, editingKeyword);
    if (error) {
      setKeywordDraft(draft);
      setKeywordError(error);
      return;
    }

    setFormData(prev => ({ ...prev, jd_keywords: keywords }));
    resetKeywordInput();
  };

  const editKeyword = (keyword) => {
    setEditingKeyword(keyword);
    setKeywordDraft(keyword);
    setKeywordError('');
    keywordInput.current?.focus();
  };

  const removeKeyword = (keyword) => {
    setFormData(prev => ({ ...prev, jd_keywords: prev.jd_keywords.filter(item => item !== keyword) }));
    if (editingKeyword === keyword) resetKeywordInput();
    setKeywordError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { keywords, error: pendingKeywordError } = mergeKeywords(formData.jd_keywords, keywordDraft, editingKeyword);
    if (pendingKeywordError) {
      setKeywordError(pendingKeywordError);
      keywordInput.current?.focus();
      return;
    }
    setKeywordError('');
    setLoading(true); setError('');
    try {
      const payload = {
        ...formData,
        company_overview: formData.company_overview.trim() || null,
        jd_keywords:      keywords,
        drive_date:       formData.drive_date || null,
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
              <label htmlFor="company-overview" className={labelCls}>Company Overview <span className="font-normal normal-case">(optional)</span></label>
              <textarea id="company-overview" name="company_overview" rows={3} value={formData.company_overview} onChange={handleChange}
                className={`${inputCls} resize-none`} />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="job-description" className={labelCls}>Job Description</label>
                <button type="button" onClick={addJdTemplate} disabled={!missingJdHeadings(formData.job_description).length}
                  className="rounded-lg px-2 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-50 disabled:opacity-50">
                  Add JD Template Headings
                </button>
              </div>
              <textarea ref={jobDescriptionInput} id="job-description" name="job_description" rows={5}
                value={formData.job_description} onChange={handleChange}
                placeholder="Key skills, interview rounds, responsibilities..."
                className={`${inputCls} resize-none`} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label htmlFor="jd-keyword" className={labelCls}>JD Keywords / Key Requirements</label>
              <p id="jd-keyword-help" className="text-xs text-gray-500">
                Add up to {maxKeywords} skills students can rate. Use Enter or a comma to add a skill, or paste a comma-separated list.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={keywordInput}
                  id="jd-keyword"
                  value={keywordDraft}
                  aria-describedby={keywordError ? 'jd-keyword-help jd-keyword-error' : 'jd-keyword-help'}
                  aria-invalid={Boolean(keywordError)}
                  onChange={(e) => {
                    const draft = e.target.value;
                    if (draft.includes(',')) {
                      addKeywords(draft);
                    } else {
                      setKeywordDraft(draft);
                      setKeywordError('');
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.nativeEvent.isComposing || (e.key !== 'Enter' && e.key !== ',')) return;
                    e.preventDefault();
                    addKeywords(keywordDraft);
                  }}
                  className={`${inputCls} min-w-40 flex-1`}
                />
                <button type="button" onClick={() => addKeywords(keywordDraft)}
                  disabled={!keywordDraft.trim()}
                  className="px-4 py-2.5 text-sm font-semibold text-teal-700 bg-teal-50 border border-teal-100 rounded-xl hover:bg-teal-100 disabled:opacity-50">
                  {editingKeyword ? 'Save keyword' : 'Add'}
                </button>
                {editingKeyword && (
                  <button type="button" onClick={resetKeywordInput} className="px-2 py-2 text-sm font-medium text-gray-600 hover:text-gray-900">
                    Cancel edit
                  </button>
                )}
              </div>
              {keywordError && <p id="jd-keyword-error" role="alert" className="text-xs text-red-600">{keywordError}</p>}
              {formData.jd_keywords.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {formData.jd_keywords.map(keyword => (
                    <li key={keyword} className="inline-flex min-w-0 max-w-full items-center gap-1 rounded-lg bg-teal-50 px-2 py-1 text-xs font-semibold text-teal-800">
                      <span className="break-all">{keyword}</span>
                      <button type="button" aria-label={`Edit ${keyword}`} onClick={() => editKeyword(keyword)}
                        className="shrink-0 rounded-md p-1 hover:bg-teal-100"><Pencil size={12} /></button>
                      <button type="button" aria-label={`Remove ${keyword}`} onClick={() => removeKeyword(keyword)}
                        className="shrink-0 rounded-md p-1 hover:bg-teal-100"><X size={14} /></button>
                    </li>
                  ))}
                </ul>
              )}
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
}

export default CreateDrive;
