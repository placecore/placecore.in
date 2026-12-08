import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  User, Mail, Phone, MapPin, GraduationCap, Briefcase, Link,
  Upload, ChevronRight, ChevronLeft, Check, BookOpen,
  Target, Award, Users, FileText, Camera, Shield,
  Loader2, X
} from 'lucide-react';
import { getStudentProfile, updateStudentProfile } from '../../services/studentService';
import courseConfig from '../../config/courseConfig';

const inputCls = "w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-400/30 focus:border-violet-400 focus:bg-white placeholder-gray-400 transition-all";
const labelCls = "text-xs font-semibold text-gray-500 uppercase tracking-widest";
const selectCls = `${inputCls} cursor-pointer`;

const STEPS = [
  { id: 1, label: 'Personal', icon: User },
  { id: 2, label: 'Academic', icon: GraduationCap },
  { id: 3, label: 'Career', icon: Target },
  { id: 4, label: 'Documents', icon: FileText },
  { id: 5, label: 'Family', icon: Users },
];

const Section = ({ title, icon: Icon, color = 'bg-violet-50 text-violet-600', children }) => (
  <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
    <div className="px-5 py-4 border-b border-gray-50 flex items-center gap-2.5">
      <div className={`w-7 h-7 ${color} rounded-lg flex items-center justify-center`}><Icon size={14} /></div>
      <h3 className="text-sm font-semibold text-gray-800">{title}</h3>
    </div>
    <div className="p-5">{children}</div>
  </div>
);

const Field = ({ label, children, span = 1, error }) => (
  <div className={`space-y-1.5 flex flex-col ${span === 2 ? 'md:col-span-2' : ''}`}>
    <label className={labelCls}>{label}</label>
    {children}
    {error && <span className="text-[11px] text-red-500 font-semibold">{error}</span>}
  </div>
);

const StudentProfile = ({ mode }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const isEditRoute = mode === 'edit' || location.pathname.endsWith('/edit');

  const [step, setStep] = useState(1);
  const [isEditing, setIsEditing] = useState(isEditRoute);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [uploadingResume, setUploadingResume] = useState(false);
  const [resumeError, setResumeError] = useState('');
  const [resumeFilename, setResumeFilename] = useState('');

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState('');

  const [errors, setErrors] = useState({});
  const [initialForm, setInitialForm] = useState(null);
  const [resultAwaited, setResultAwaited] = useState(false);
  const [approvalStatus, setApprovalStatus] = useState(null);
  const [rejectionReason, setRejectionReason] = useState(null);

  const [form, setForm] = useState({
    // Personal
    full_name: '', dob: '', gender: '', phone: '', alternate_phone: '',
    address: '', city: '', state: '', pincode: '', nationality: 'Indian',
    differently_abled: 'No', nss_ncc: 'No', gap_year: 'No', gap_reason: '',

    // Academic
    enrollment_number: '', course: '', branch: '', branch_other: '', specialization: '', semester: '', graduation_year: '',
    cgpa: '', sem1: '', sem2: '', sem3: '', sem4: '', sem5: '', sem6: '', sem7: '', sem8: '',
    tenth_percentage: '', twelfth_percentage: '', diploma_percentage: '0',
    active_backlogs: '0', total_backlogs: '0',
    skills: '', certifications: '',

    // Career - General & Placement
    career_goal: '',
    preferred_locations: '', preferred_job_type: '',
    expected_salary: '', interested_domains: '',
    linkedin_url: '', github_url: '', portfolio_url: '',

    // Career - Higher Studies
    preferred_degree: '', preferred_degree_other: '', study_location: '', preferred_countries: '',
    preferred_specialization: '', preparation_status: '',
    expected_admission_year: '', preferred_universities: '', personal_website: '',

    // Career - Entrepreneurship
    startup_stage: '', interested_industry: '', startup_role: '', startup_role_other: '',
    looking_for: '', startup_description: '', startup_website: '',

    // Career - Not Decided
    current_interest: '', additional_notes: '',

    // Documents
    resume_url: '', photo_url: '',

    // Family
    father_name: '', father_occupation: '', father_phone: '',
    mother_name: '', mother_occupation: '', mother_phone: '',
    annual_family_income: '', siblings: '',
  });

  useEffect(() => {
    getStudentProfile()
      .then(res => {
        const p = res?.profile || res?.data || res || {};
        
        const toFormBool = (val) => val === true ? 'Yes' : 'No';
        const toFormGap = (val) => val === 1 ? 'Yes' : 'No';
        const toFormStr = (val) => (val !== undefined && val !== null) ? String(val) : '';
        const toFormArrayStr = (val) => {
          if (Array.isArray(val)) return val.join(', ');
          return toFormStr(val);
        };

        setForm(f => {
          const loaded = {
            ...f,
            full_name: toFormStr(p.full_name),
            dob: p.dob ? p.dob.substring(0, 10) : '',
            gender: toFormStr(p.gender),
            phone: toFormStr(p.phone),
            alternate_phone: toFormStr(p.alternate_phone),
            address: toFormStr(p.address),
            city: toFormStr(p.city),
            state: toFormStr(p.state),
            pincode: toFormStr(p.pincode),
            nationality: p.nationality || 'Indian',
            differently_abled: toFormBool(p.differently_abled),
            nss_ncc: p.nss_ncc || 'No',
            gap_year: toFormGap(p.gap_year),
            gap_reason: toFormStr(p.gap_reason),

            enrollment_number: toFormStr(p.enrollment_number),
            course: toFormStr(p.course),
            branch: toFormStr(p.branch),
            branch_other: toFormStr(p.branch_other),
            specialization: toFormStr(p.specialization),
            semester: toFormStr(p.semester),
            graduation_year: toFormStr(p.graduation_year),
            cgpa: toFormStr(p.cgpa),
            sem1: toFormStr(p.sem1),
            sem2: toFormStr(p.sem2),
            sem3: toFormStr(p.sem3),
            sem4: toFormStr(p.sem4),
            sem5: toFormStr(p.sem5),
            sem6: toFormStr(p.sem6),
            sem7: toFormStr(p.sem7),
            sem8: toFormStr(p.sem8),
            tenth_percentage: toFormStr(p.tenth_percentage),
            twelfth_percentage: toFormStr(p.twelfth_percentage),
            diploma_percentage: toFormStr(p.diploma_percentage || '0'),
            active_backlogs: toFormStr(p.active_backlogs !== undefined && p.active_backlogs !== null ? p.active_backlogs : '0'),
            total_backlogs: toFormStr(p.total_backlogs !== undefined && p.total_backlogs !== null ? p.total_backlogs : '0'),
            skills: toFormStr(p.skills),
            certifications: toFormStr(p.certifications),

            career_goal: toFormStr(p.career_goal),
            preferred_locations: toFormArrayStr(p.preferred_locations),
            preferred_job_type: toFormStr(p.preferred_job_type),
            expected_salary: toFormStr(p.expected_salary),
            interested_domains: toFormArrayStr(p.interested_domains),
            linkedin_url: toFormStr(p.linkedin_url),
            github_url: toFormStr(p.github_url),
            portfolio_url: toFormStr(p.portfolio_url),

            // Higher Studies
            preferred_degree: toFormStr(p.preferred_degree),
            preferred_degree_other: toFormStr(p.preferred_degree_other),
            study_location: toFormStr(p.study_location),
            preferred_countries: toFormArrayStr(p.preferred_countries),
            preferred_specialization: toFormStr(p.preferred_specialization),
            preparation_status: toFormArrayStr(p.preparation_status),
            expected_admission_year: toFormStr(p.expected_admission_year),
            preferred_universities: toFormStr(p.preferred_universities),
            personal_website: toFormStr(p.personal_website),

            // Entrepreneurship
            startup_stage: toFormStr(p.startup_stage),
            interested_industry: toFormStr(p.interested_industry),
            startup_role: toFormStr(p.startup_role),
            startup_role_other: toFormStr(p.startup_role_other),
            looking_for: toFormArrayStr(p.looking_for),
            startup_description: toFormStr(p.startup_description),
            startup_website: toFormStr(p.startup_website),

            // Not Decided
            current_interest: toFormStr(p.current_interest),
            additional_notes: toFormStr(p.additional_notes),

            resume_url: toFormStr(p.resume_url),
            photo_url: toFormStr(p.photo_url),

            father_name: toFormStr(p.father_name),
            father_occupation: toFormStr(p.father_occupation),
            father_phone: toFormStr(p.father_phone),
            mother_name: toFormStr(p.mother_name),
            mother_occupation: toFormStr(p.mother_occupation),
            mother_phone: toFormStr(p.mother_phone),
            annual_family_income: toFormStr(p.annual_family_income),
            siblings: toFormStr(p.siblings !== undefined && p.siblings !== null ? p.siblings : '0'),
          };
          setInitialForm(loaded);
          return loaded;
        });
        
        if (p.resume_url) {
          try {
            const parts = p.resume_url.split('/');
            setResumeFilename(decodeURIComponent(parts[parts.length - 1]));
          } catch (_) {
            setResumeFilename('Uploaded Resume');
          }
        }
        
        const status = p.approval_status || null;
        const isNotSubmittedYet = !p.gender || !p.phone || !p.cgpa;
        
        if (isNotSubmittedYet) {
          setApprovalStatus('incomplete');
          setIsEditing(true);
        } else {
          setApprovalStatus(status);
          setIsEditing(isEditRoute);
        }
        setRejectionReason(p.rejection_reason || null);

        try {
          const savedUser = JSON.parse(localStorage.getItem('user') || '{}');
          localStorage.setItem('user', JSON.stringify({ ...savedUser, ...p }));
        } catch (e) {}
      })
      .catch(err => {
        console.error("Fetch profile error:", err);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setIsEditing(isEditRoute);
  }, [isEditRoute]);

  const isPending = approvalStatus === 'pending';
  const isSubmittedEditMode = isEditing && approvalStatus !== 'incomplete';
  const hasChanges = initialForm
    ? Object.keys(form).some(k => String(form[k] ?? '') !== String(initialForm[k] ?? ''))
    : false;

  const set = (key, val) => {
    setForm(f => {
      const updated = { ...f, [key]: val };
      if (key === 'course') {
        updated.branch = '';
        updated.branch_other = '';
        updated.semester = '';
      }
      if (key === 'branch' && val !== 'Other') {
        updated.branch_other = '';
      }
      return updated;
    });
    if (key === 'course') {
      setErrors(e => {
        const newE = { ...e };
        delete newE.course;
        delete newE.branch;
        delete newE.semester;
        return newE;
      });
    } else if (errors[key]) {
      setErrors(e => { const newE = { ...e }; delete newE[key]; return newE; });
    }
  };

  const handleCheckboxChange = (key, val, checked) => {
    setForm(f => {
      let arr = f[key] ? f[key].split(',').map(s => s.trim()).filter(Boolean) : [];
      if (checked) {
        if (!arr.includes(val)) arr.push(val);
      } else {
        arr = arr.filter(item => item !== val);
      }
      return { ...f, [key]: arr.join(', ') };
    });
  };

  const handleCareerGoalChange = (newGoal) => {
    setForm(f => {
      const cleaned = { ...f, career_goal: newGoal };
      
      // Clear Placement fields
      if (newGoal !== 'Placement') {
        cleaned.preferred_job_type = '';
        cleaned.expected_salary = '';
        cleaned.preferred_locations = '';
        cleaned.interested_domains = '';
        cleaned.resume_url = '';
      }
      
      // Clear Higher Studies fields
      if (newGoal !== 'Higher Studies (PG)') {
        cleaned.preferred_degree = '';
        cleaned.preferred_degree_other = '';
        cleaned.study_location = '';
        cleaned.preferred_countries = '';
        cleaned.preferred_specialization = '';
        cleaned.preparation_status = '';
        cleaned.expected_admission_year = '';
        cleaned.preferred_universities = '';
      }
      
      // Clear Entrepreneurship fields
      if (newGoal !== 'Entrepreneurship') {
        cleaned.startup_stage = '';
        cleaned.interested_industry = '';
        cleaned.startup_role = '';
        cleaned.startup_role_other = '';
        cleaned.looking_for = '';
        cleaned.startup_description = '';
      }
      
      // Clear Not Decided fields
      if (newGoal !== 'Not Decided') {
        cleaned.current_interest = '';
        cleaned.additional_notes = '';
      }
      
      return cleaned;
    });

    setErrors(prev => {
      const e = { ...prev };
      delete e.career_goal;
      delete e.preferred_job_type; delete e.expected_salary;
      delete e.preferred_locations; delete e.interested_domains;
      delete e.linkedin_url; delete e.github_url; delete e.portfolio_url;
      delete e.resume_url;
      delete e.preferred_degree; delete e.study_location; delete e.preferred_countries;
      delete e.preferred_specialization; delete e.preparation_status; delete e.expected_admission_year;
      delete e.preferred_universities; delete e.personal_website;
      delete e.startup_stage; delete e.interested_industry; delete e.startup_role;
      delete e.looking_for; delete e.startup_description; delete e.startup_website;
      delete e.current_interest; delete e.additional_notes;
      return e;
    });
  };

  const getInputCls = (key, isSelect) => {
    let cls = isSelect ? selectCls : inputCls;
    if (errors[key]) {
      return cls.replace('border-gray-200', 'border-red-400')
        .replace('focus:ring-violet-400/30', 'focus:ring-red-400/30')
        .replace('focus:border-violet-400', 'focus:border-red-400');
    }
    return cls;
  };

  const inp = (key, props = {}) => ({
    value: form[key],
    onChange: e => set(key, e.target.value),
    className: getInputCls(key, false),
    disabled: isPending,
    ...props
  });
  const sel = (key, props = {}) => ({
    value: form[key],
    onChange: e => set(key, e.target.value),
    className: getInputCls(key, true),
    disabled: isPending,
    ...props
  });

  const validateStep = (stepNumber) => {
    const newErrors = {};
    let isValid = true;

    const check = (key, msg = 'This field is required') => {
      if (!form[key] || !String(form[key]).trim()) {
        newErrors[key] = msg;
        isValid = false;
      }
    };

    const checkRegex = (key, regex, msg) => {
      if (!form[key] || !regex.test(form[key])) {
        newErrors[key] = msg;
        isValid = false;
      }
    };

    const checkNum = (key, min, max, msg) => {
      if (!form[key] || String(form[key]).trim() === '') {
        newErrors[key] = 'This field is required';
        isValid = false;
      } else {
        const val = Number(form[key]);
        if (isNaN(val) || val < min || val > max) {
          newErrors[key] = msg;
          isValid = false;
        }
      }
    };

    const checkUrl = (key) => {
      if (!form[key] || !form[key].trim()) {
        newErrors[key] = 'URL is required';
        isValid = false;
      } else {
        try {
          new URL(form[key]);
        } catch (_) {
          newErrors[key] = "Please enter a valid URL.";
          isValid = false;
        }
      }
    };

    if (stepNumber === 1) {
      check('full_name'); check('dob'); check('gender'); check('nationality');
      checkRegex('phone', /^\d{10}$/, 'Phone must be exactly 10 digits');
      checkRegex('alternate_phone', /^\d{10}$/, 'Phone must be exactly 10 digits');
      check('address'); check('city'); check('state');
      checkRegex('pincode', /^\d{6}$/, 'Pincode must be exactly 6 digits');
      check('differently_abled'); check('nss_ncc'); check('gap_year');
      if (form.gap_year === 'Yes') check('gap_reason');
    } else if (stepNumber === 2) {
      check('enrollment_number'); check('course'); check('branch'); check('specialization'); check('semester'); check('graduation_year');
      if (form.course && courseConfig[form.course]) {
        if (form.branch && !courseConfig[form.course].branches.includes(form.branch)) {
          newErrors.branch = 'Please select a valid branch for the selected course';
          isValid = false;
        }
        if (form.semester) {
          const semNum = Number(form.semester);
          if (!Number.isInteger(semNum) || semNum < 1 || semNum > courseConfig[form.course].semesters) {
            newErrors.semester = `Semester must be between 1 and ${courseConfig[form.course].semesters}`;
            isValid = false;
          }
        }
      }
      if (form.branch === 'Other') {
        check('branch_other', 'Please specify your branch');
      }
      checkNum('cgpa', 0, 10, 'CGPA must be between 0 and 10');

      const maxSemesters = courseConfig[form.course]?.semesters || 8;
      const activeSem = form.graduation_year ? (() => {
        const now = new Date();
        const yearsLeft = parseInt(form.graduation_year) - now.getFullYear();
        let sem = maxSemesters - (yearsLeft * 2);
        if (now.getMonth() >= 6) sem += 1;
        return Math.max(1, Math.min(maxSemesters, sem));
      })() : maxSemesters;

      for (let i = 1; i <= maxSemesters; i++) {
        if (i < activeSem) {
          checkNum(`sem${i}`, 0, 10, 'Must be 0-10');
        } else if (i === activeSem) {
          if (!resultAwaited) {
            checkNum(`sem${i}`, 0, 10, 'Must be 0-10');
          }
        }
      }

      check('tenth_percentage'); check('twelfth_percentage'); check('diploma_percentage');
      check('active_backlogs'); check('total_backlogs');
      check('skills'); check('certifications');
    } else if (stepNumber === 3) {
      check('career_goal');
      checkUrl('linkedin_url');
      if (form.career_goal === 'Placement') {
        checkUrl('github_url');
      } else {
        if (form.github_url && form.github_url.trim()) checkUrl('github_url');
      }
      if (form.portfolio_url && form.portfolio_url.trim()) checkUrl('portfolio_url');

      if (form.career_goal === 'Placement') {
        check('preferred_job_type'); check('expected_salary');
        check('preferred_locations'); check('interested_domains');
      } else if (form.career_goal === 'Higher Studies (PG)') {
        check('preferred_degree'); check('study_location');
        check('preferred_specialization'); check('expected_admission_year');
        if (form.preferred_degree === 'Other') {
          check('preferred_degree_other', 'Please specify your degree');
        }
        if (form.study_location && form.study_location !== 'India') {
          check('preferred_countries', 'This field is required');
        }
      } else if (form.career_goal === 'Entrepreneurship') {
        check('startup_stage'); check('interested_industry'); check('startup_role');
        check('startup_description'); check('looking_for');
        if (form.startup_role === 'Other') {
          check('startup_role_other', 'Please specify your role');
        }
      } else if (form.career_goal === 'Not Decided') {
        check('current_interest'); check('interested_domains');
      }
    } else if (stepNumber === 4) {
      checkUrl('photo_url');
      if (form.career_goal === 'Placement') {
        checkUrl('resume_url');
      }
    } else if (stepNumber === 5) {
      check('father_name'); check('father_occupation');
      checkRegex('father_phone', /^\d{10}$/, 'Phone must be exactly 10 digits');
      check('mother_name'); check('mother_occupation');
      checkRegex('mother_phone', /^\d{10}$/, 'Phone must be exactly 10 digits');
      check('annual_family_income'); check('siblings');
    }

    setErrors(prev => ({ ...prev, ...newErrors }));
    return isValid;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(s => Math.min(STEPS.length, s + 1));
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setResumeError('Please upload a PDF file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setResumeError('File size must be less than 5MB.');
      return;
    }

    setResumeError('');
    setUploadingResume(true);

    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('file', file);

    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const response = await fetch(`${backendUrl}/api/student/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData,
      });
      const data = await response.json();
      if (response.ok && data.fileUrl) {
        set('resume_url', data.fileUrl);
        setResumeFilename(file.name);
      } else {
        setResumeError(data.message || 'Upload failed. Please try again.');
      }
    } catch (error) {
      setResumeError('Upload failed. Please try again.');
    } finally {
      setUploadingResume(false);
      e.target.value = null; // Reset input
    }
  };

  const handleRemoveResume = () => {
    set('resume_url', '');
    setResumeFilename('');
    setResumeError('');
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPhotoError('Please upload an image file (JPG/PNG).');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setPhotoError('File size must be less than 2MB.');
      return;
    }

    setPhotoError('');
    setUploadingPhoto(true);

    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('file', file);

    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      const response = await fetch(`${backendUrl}/api/student/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData,
      });
      const data = await response.json();
      if (response.ok && data.fileUrl) {
        set('photo_url', data.fileUrl);
      } else {
        setPhotoError(data.message || 'Upload failed. Please try again.');
      }
    } catch (error) {
      setPhotoError('Upload failed. Please try again.');
    } finally {
      setUploadingPhoto(false);
      e.target.value = null; // Reset input
    }
  };

  const handleSave = async () => {
    if (isSubmittedEditMode) {
      if (!validateStep(step)) {
        setErrorMsg('Please fix the highlighted errors on this section before saving.');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    } else {
      let firstInvalidStep = null;
      for (let i = 1; i <= STEPS.length; i++) {
        if (!validateStep(i)) {
          if (!firstInvalidStep) firstInvalidStep = i;
        }
      }

      if (firstInvalidStep) {
        setStep(firstInvalidStep);
        alert("Please complete all required fields before submitting.");
        return;
      }
    }

    setSaving(true);
    setSuccess('');
    setErrorMsg('');
    try {
      await updateStudentProfile(form);
      setInitialForm(form);
      const savedUser = JSON.parse(localStorage.getItem('user') || '{}');
      const updatedUser = { 
        ...savedUser, 
        ...form, 
        approval_status: 'pending', 
        rejection_reason: null 
      };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      setApprovalStatus('pending');
      setRejectionReason(null);
      setSuccess('Profile updated and submitted to TPO for review!');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setIsEditing(false);
      setStep(1);
      navigate('/student/profile');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update profile. Please verify all details.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-5">
      <Section title="Basic Information" icon={User}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Field label="Full Name *" error={errors.full_name}><input {...inp('full_name')} placeholder="Rahul Sharma" /></Field>
          <Field label="Date of Birth *" error={errors.dob}><input type="date" {...inp('dob')} /></Field>
          <Field label="Gender *" error={errors.gender}>
            <select {...sel('gender')}>
              <option value="">Select Gender</option>
              <option>Male</option><option>Female</option><option>Other</option><option>Prefer not to say</option>
            </select>
          </Field>
          <Field label="Nationality *" error={errors.nationality}><input {...inp('nationality')} /></Field>
          <Field label="Phone *" error={errors.phone}>
            <input {...inp('phone')} placeholder="9999999999" maxLength={10} onChange={e => set('phone', e.target.value.replace(/\D/g, ''))} />
          </Field>
          <Field label="Alternate Phone *" error={errors.alternate_phone}>
            <input {...inp('alternate_phone')} placeholder="9999999999" maxLength={10} onChange={e => set('alternate_phone', e.target.value.replace(/\D/g, ''))} />
          </Field>
        </div>
      </Section>

      <Section title="Address" icon={MapPin} color="bg-blue-50 text-blue-600">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Field label="Permanent Address *" span={2} error={errors.address}>
            <textarea {...inp('address')} rows={2} placeholder="Street, Area" className={`${inputCls} resize-none`} />
          </Field>
          <Field label="City *" error={errors.city}><input {...inp('city')} placeholder="Indore" /></Field>
          <Field label="State *" error={errors.state}><input {...inp('state')} placeholder="Madhya Pradesh" /></Field>
          <Field label="Pincode *" error={errors.pincode}>
            <input {...inp('pincode')} placeholder="452001" maxLength={6} onChange={e => set('pincode', e.target.value.replace(/\D/g, ''))} />
          </Field>
        </div>
      </Section>

      <Section title="Other Details" icon={Shield} color="bg-gray-50 text-gray-500">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Field label="Differently Abled *" error={errors.differently_abled}>
            <select {...sel('differently_abled')}><option>No</option><option>Yes</option></select>
          </Field>
          <Field label="NSS / NCC *" error={errors.nss_ncc}>
            <select {...sel('nss_ncc')}><option>No</option><option>NSS</option><option>NCC</option><option>Both</option></select>
          </Field>
          <Field label="Gap Year *" error={errors.gap_year}>
            <select {...sel('gap_year')}><option>No</option><option>Yes</option></select>
          </Field>
          {form.gap_year === 'Yes' && (
            <Field label="Reason for Gap *" span={2} error={errors.gap_reason}>
              <input {...inp('gap_reason')} placeholder="Briefly describe the reason" />
            </Field>
          )}
        </div>
      </Section>
    </div>
  );

  const renderStep2 = () => {
    const courseNames = Object.keys(courseConfig);
    const hasLegacyCourse = Boolean(form.course && !courseConfig[form.course]);
    const branchOptions = courseConfig[form.course]?.branches || [];
    const hasLegacyBranch = Boolean(form.branch && !branchOptions.includes(form.branch));
    const maxSemesters = courseConfig[form.course]?.semesters || 8;
    const semesterOptions = form.course && courseConfig[form.course]
      ? Array.from({ length: maxSemesters }, (_, i) => String(i + 1))
      : [];
    const hasLegacySemester = Boolean(form.semester && !semesterOptions.includes(String(form.semester)));

    return (
    <div className="space-y-5">
      <Section title="Degree Details" icon={GraduationCap}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Field label="Enrollment Number *" error={errors.enrollment_number}><input {...inp('enrollment_number')} placeholder="0832CS211001" /></Field>
          <Field label="Course *" error={errors.course}>
            <select {...sel('course')}>
              <option value="">Select Course</option>
              {courseNames.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
              {hasLegacyCourse && <option value={form.course}>{form.course}</option>}
            </select>
          </Field>
          <Field label="Branch *" error={errors.branch}>
            <select {...sel('branch')}>
              <option value="">{form.course ? 'Select Branch' : 'Select Course first'}</option>
              {branchOptions.map(b => (
                <option key={b} value={b}>{b}</option>
              ))}
              {hasLegacyBranch && <option value={form.branch}>{form.branch}</option>}
            </select>
          </Field>
          {form.branch === 'Other' && (
            <Field label="Specify Branch *" error={errors.branch_other}>
              <input {...inp('branch_other')} placeholder="e.g. Chemical Engineering" />
            </Field>
          )}
          <Field label="Semester *" error={errors.semester}>
            <select {...sel('semester')}>
              <option value="">{form.course ? 'Select Semester' : 'Select Course first'}</option>
              {semesterOptions.map(s => (
                <option key={s} value={s}>Semester {s}</option>
              ))}
              {hasLegacySemester && <option value={form.semester}>Semester {form.semester}</option>}
            </select>
          </Field>
          <Field label="Specialization *" error={errors.specialization}><input {...inp('specialization')} placeholder="e.g. AI/ML, Cloud Computing" /></Field>
          <Field label="Graduation Year *" error={errors.graduation_year}>
            <select {...sel('graduation_year')}>
              <option value="">Select Year</option>
              <option>2025</option><option>2026</option><option>2027</option><option>2028</option>
            </select>
          </Field>
          <Field label="Current CGPA *" error={errors.cgpa}><input type="number" step="0.01" min="0" max="10" {...inp('cgpa')} placeholder="8.5" /></Field>
          <Field label="Active Backlogs *" error={errors.active_backlogs}><input type="number" min="0" {...inp('active_backlogs')} /></Field>
          <Field label="Total Backlogs (ever) *" error={errors.total_backlogs}><input type="number" min="0" {...inp('total_backlogs')} /></Field>
        </div>
      </Section>

      <Section title="Semester-wise CGPA" icon={BookOpen} color="bg-amber-50 text-amber-600">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {(() => {
            const activeSem = form.graduation_year ? (() => {
              const now = new Date();
              const yearsLeft = parseInt(form.graduation_year) - now.getFullYear();
              let sem = maxSemesters - (yearsLeft * 2);
              if (now.getMonth() >= 6) sem += 1;
              return Math.max(1, Math.min(maxSemesters, sem));
            })() : maxSemesters;

            return Array.from({ length: maxSemesters }, (_, idx) => idx + 1).map(s => {
              const isPast = s < activeSem;
              const isActive = s === activeSem;
              const isFuture = s > activeSem;

              return (
                <Field key={s} label={`Sem ${s}${!isFuture && !(isActive && resultAwaited) ? ' *' : ''}`} error={errors[`sem${s}`]}>
                  <input
                    type="number" step="0.01" min="0" max="10"
                    {...inp(`sem${s}`, {
                      disabled: isFuture || (isActive && resultAwaited) || isPending,
                      placeholder: isFuture ? "Not yet completed" : (isActive && resultAwaited ? "Result awaited" : "—"),
                      className: `${getInputCls(`sem${s}`, false)} ${isFuture || (isActive && resultAwaited) ? 'opacity-60 cursor-not-allowed bg-gray-100' : ''}`
                    })}
                  />
                  {isActive && (
                    <label className="flex items-start gap-1.5 mt-1.5 cursor-pointer text-[10px] text-gray-500 font-medium leading-tight select-none">
                      <input
                        type="checkbox"
                        checked={resultAwaited}
                        disabled={isPending}
                        onChange={(e) => {
                          setResultAwaited(e.target.checked);
                          if (e.target.checked) set(`sem${s}`, '');
                        }}
                        className="rounded border-gray-300 text-amber-500 focus:ring-amber-500/30 mt-0.5"
                      />
                      Result not yet declared
                    </label>
                  )}
                </Field>
              );
            });
          })()}
        </div>
      </Section>

      <Section title="Previous Education" icon={Award} color="bg-emerald-50 text-emerald-600">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Field label="10th Percentage *" error={errors.tenth_percentage}>
            <input type="number" step="0.01" min="0" max="100" {...inp('tenth_percentage')} placeholder="e.g. 85.5" />
          </Field>
          <Field label="12th Percentage *" error={errors.twelfth_percentage}>
            <input type="number" step="0.01" min="0" max="100" {...inp('twelfth_percentage')} placeholder="e.g. 78.2" />
          </Field>
          <Field label="Diploma % *" error={errors.diploma_percentage}>
            <input type="number" step="0.01" min="0" max="100" {...inp('diploma_percentage')} placeholder="0 if None" />
          </Field>
        </div>
      </Section>

      <Section title="Skills & Certifications" icon={Award} color="bg-violet-50 text-violet-600">
        <div className="grid grid-cols-1 gap-5">
          <Field label="Skills (comma separated) *" error={errors.skills}>
            <input {...inp('skills')} placeholder="React, Node.js, Python, SQL, Machine Learning..." />
          </Field>
          <Field label="Certifications *" error={errors.certifications}>
            <textarea {...inp('certifications')} rows={2} className={`${inputCls} resize-none`}
              placeholder="AWS Cloud Foundations, Oracle AI Foundations, Google Analytics..." />
          </Field>
        </div>
      </Section>
    </div>
    );
  };

  const renderStep3 = () => (
    <div className="space-y-5">
      <Section title="Career Goals" icon={Target}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Field label="Career Goal *" span={2} error={errors.career_goal}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {['Placement', 'Higher Studies (PG)', 'Entrepreneurship', 'Not Decided'].map(g => (
                <button key={g} type="button" onClick={() => !isPending && handleCareerGoalChange(g)} disabled={isPending}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all text-center ${form.career_goal === g
                    ? 'bg-violet-600 text-white border-violet-600'
                    : errors.career_goal ? 'bg-red-50 text-red-600 border-red-300' : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-violet-300'
                    } ${isPending ? 'cursor-not-allowed opacity-70' : ''}`}>{g}</button>
              ))}
            </div>
          </Field>

          {/* Placement Fields */}
          {form.career_goal === 'Placement' && (
            <>
              <Field label="Preferred Job Type *" error={errors.preferred_job_type}>
                <select {...sel('preferred_job_type')}>
                  <option value="">Select Type</option>
                  <option>Full-time</option><option>Internship</option><option>Both</option>
                </select>
              </Field>
              <Field label="Expected Salary (LPA) *" error={errors.expected_salary}>
                <select {...sel('expected_salary')}>
                  <option value="">Select Range</option>
                  <option>2-4 LPA</option><option>4-6 LPA</option><option>6-8 LPA</option>
                  <option>8-12 LPA</option><option>12+ LPA</option>
                </select>
              </Field>
              <Field label="Preferred Locations *" error={errors.preferred_locations}>
                <input {...inp('preferred_locations')} placeholder="e.g. Indore, Pune, Bangalore, Remote" />
              </Field>
              <Field label="Interested Domains *" error={errors.interested_domains}>
                <input {...inp('interested_domains')} placeholder="e.g. Web Dev, Data Science, DevOps, Finance" />
              </Field>
            </>
          )}

          {/* Higher Studies Fields */}
          {form.career_goal === 'Higher Studies (PG)' && (
            <>
              <Field label="Preferred Degree *" error={errors.preferred_degree}>
                <select {...sel('preferred_degree')}>
                  <option value="">Select Degree</option>
                  <option>M.Tech</option><option>M.S.</option><option>MBA</option>
                  <option>M.Des</option><option>PhD</option><option>Other</option>
                </select>
              </Field>
              {form.preferred_degree === 'Other' && (
                <Field label="Specify Degree *" error={errors.preferred_degree_other}>
                  <input {...inp('preferred_degree_other')} placeholder="e.g. Master of Science in Data Science" />
                </Field>
              )}
              <Field label="Study Location *" error={errors.study_location}>
                <select {...sel('study_location')}>
                  <option value="">Select Location</option>
                  <option>India</option><option>Abroad</option><option>Both</option>
                </select>
              </Field>
              <Field label="Preferred Specialization *" error={errors.preferred_specialization}>
                <input {...inp('preferred_specialization')} placeholder="e.g. Computer Science, AI, Business Analytics" />
              </Field>
              <Field label="Expected Admission Year *" error={errors.expected_admission_year}>
                <select {...sel('expected_admission_year')}>
                  <option value="">Select Year</option>
                  <option>2025</option><option>2026</option><option>2027</option><option>2028+</option>
                </select>
              </Field>
              <Field label="Preferred Universities (Optional)" span={2} error={errors.preferred_universities}>
                <input {...inp('preferred_universities')} placeholder="e.g. IIT Bombay, Stanford University, NUS" />
              </Field>

              {form.study_location && form.study_location !== 'India' && (
                <Field label="Preferred Countries *" span={2} error={errors.preferred_countries}>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mt-1">
                    {['United States', 'United Kingdom', 'Germany', 'Canada', 'Australia', 'Singapore', 'Other'].map(country => {
                      const isChecked = (form.preferred_countries || '').split(',').map(s => s.trim()).includes(country);
                      return (
                        <label key={country} className="flex items-center gap-2 cursor-pointer text-sm text-gray-700 font-medium select-none">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            disabled={isPending}
                            onChange={(e) => handleCheckboxChange('preferred_countries', country, e.target.checked)}
                            className="rounded border-gray-300 text-violet-600 focus:ring-violet-500/30"
                          />
                          {country}
                        </label>
                      );
                    })}
                  </div>
                </Field>
              )}

              <Field label="Preparation Status (Check all that apply)" span={2}>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mt-1">
                  {['GATE', 'GRE', 'CAT', 'TOEFL', 'IELTS', 'GMAT', 'None'].map(status => {
                    const isChecked = (form.preparation_status || '').split(',').map(s => s.trim()).includes(status);
                    return (
                      <label key={status} className="flex items-center gap-2 cursor-pointer text-sm text-gray-700 font-medium select-none">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          disabled={isPending}
                          onChange={(e) => handleCheckboxChange('preparation_status', status, e.target.checked)}
                          className="rounded border-gray-300 text-violet-600 focus:ring-violet-500/30"
                        />
                        {status}
                      </label>
                    );
                  })}
                </div>
              </Field>
            </>
          )}

          {/* Entrepreneurship Fields */}
          {form.career_goal === 'Entrepreneurship' && (
            <>
              <Field label="Startup Stage *" error={errors.startup_stage}>
                <select {...sel('startup_stage')}>
                  <option value="">Select Stage</option>
                  <option>Ideation</option><option>MVP / Prototype</option>
                  <option>Early Traction</option><option>Scaling</option>
                </select>
              </Field>
              <Field label="Interested Industry *" error={errors.interested_industry}>
                <input {...inp('interested_industry')} placeholder="e.g. FinTech, EdTech, AI/SaaS, HealthTech" />
              </Field>
              <Field label="Startup Role *" error={errors.startup_role}>
                <select {...sel('startup_role')}>
                  <option value="">Select Role</option>
                  <option>Founder / Co-Founder</option><option>Tech Lead / CTO</option>
                  <option>Business Lead</option><option>Product Lead</option><option>Other</option>
                </select>
              </Field>
              {form.startup_role === 'Other' && (
                <Field label="Specify Startup Role *" error={errors.startup_role_other}>
                  <input {...inp('startup_role_other')} placeholder="e.g. Marketing Lead, Advisor" />
                </Field>
              )}

              <Field label="Looking For (Check all that apply) *" span={2} error={errors.looking_for}>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 mt-1">
                  {['Co-founder', 'Investors', 'Mentors', 'Incubation', 'Team Members'].map(item => {
                    const isChecked = (form.looking_for || '').split(',').map(s => s.trim()).includes(item);
                    return (
                      <label key={item} className="flex items-center gap-2 cursor-pointer text-sm text-gray-700 font-medium select-none">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          disabled={isPending}
                          onChange={(e) => handleCheckboxChange('looking_for', item, e.target.checked)}
                          className="rounded border-gray-300 text-violet-600 focus:ring-violet-500/30"
                        />
                        {item}
                      </label>
                    );
                  })}
                </div>
              </Field>

              <Field label="Startup Description *" span={2} error={errors.startup_description}>
                <textarea {...inp('startup_description')} rows={3} placeholder="Describe your startup concept, target audience, and current progress..." className={`${inputCls} resize-none`} />
              </Field>
            </>
          )}

          {/* Not Decided Fields */}
          {form.career_goal === 'Not Decided' && (
            <>
              <Field label="Current Interest *" error={errors.current_interest}>
                <select {...sel('current_interest')}>
                  <option value="">Select Interest</option>
                  <option>Placement Prep</option><option>Higher Studies Research</option>
                  <option>Exploring Ideas</option><option>Undecided</option>
                </select>
              </Field>
              <Field label="Interested Domains *" error={errors.interested_domains}>
                <input {...inp('interested_domains')} placeholder="e.g. Web Dev, AI, Finance" />
              </Field>
              <Field label="Preferred Locations (Optional)" span={2} error={errors.preferred_locations}>
                <input {...inp('preferred_locations')} placeholder="e.g. Bangalore, Pune, Remote" />
              </Field>
              <Field label="Additional Notes (Textarea)" span={2} error={errors.additional_notes}>
                <textarea {...inp('additional_notes')} rows={3} placeholder="Share what options you are considering or what support you need..." className={`${inputCls} resize-none`} />
              </Field>
            </>
          )}
        </div>
      </Section>

      {/* Online Presence Sections (Same for all career options) */}
      {form.career_goal && (
        <Section title="Online Presence" icon={Link} color="bg-blue-50 text-blue-600">
          <div className="grid grid-cols-1 gap-4">
            <Field label="LinkedIn URL *" error={errors.linkedin_url}>
              <div className="relative">
                <Link size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input {...inp('linkedin_url')} placeholder="https://linkedin.com/in/yourprofile" className={`${inputCls} pl-9`} />
              </div>
            </Field>

            <Field label={`GitHub URL${form.career_goal === 'Placement' ? ' *' : ''}`} error={errors.github_url}>
              <div className="relative">
                <Link size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input {...inp('github_url')} placeholder="https://github.com/yourusername" className={`${inputCls} pl-9`} />
              </div>
            </Field>

            <Field label="Portfolio / Website URL" error={errors.portfolio_url}>
              <div className="relative">
                <Link size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input {...inp('portfolio_url')} placeholder="https://yourwebsite.com" className={`${inputCls} pl-9`} />
              </div>
            </Field>
          </div>
        </Section>
      )}
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-5">
      <Section title="Profile Photo" icon={Camera} color="bg-rose-50 text-rose-500">
        <div className="flex items-center gap-6">
          {form.photo_url ? (
            <img src={form.photo_url} alt="Profile" className="w-20 h-20 rounded-2xl object-cover border border-gray-100 flex-shrink-0" />
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-400 to-violet-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
              {(form.full_name || 'S').charAt(0).toUpperCase()}
            </div>
          )}
          <div className="flex-1 space-y-2">
            <p className="text-sm text-gray-600">Upload a professional photo (JPG/PNG, max 2MB)</p>
            <div className="flex items-center gap-3">
              <label className={`inline-flex items-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-semibold px-3 py-1.5 rounded-xl transition-all cursor-pointer shadow-sm ${isPending ? 'opacity-50 cursor-not-allowed' : ''}`}>
                {uploadingPhoto ? <Loader2 size={12} className="animate-spin text-violet-500" /> : <Upload size={12} />}
                {uploadingPhoto ? 'Uploading...' : 'Browse Image'}
                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} disabled={isPending} />
              </label>
              {form.photo_url && !isPending && (
                <button type="button" onClick={() => set('photo_url', '')} className="text-xs text-red-600 font-semibold hover:underline">
                  Remove
                </button>
              )}
            </div>
            {photoError && <p className="text-xs text-red-500 font-semibold">{photoError}</p>}
            <Field label={`Or Paste Photo URL${form.career_goal === 'Placement' ? ' *' : ''}`} error={errors.photo_url}>
              <input {...inp('photo_url')} placeholder="https://..." />
            </Field>
          </div>
        </div>
      </Section>

      {form.career_goal === 'Placement' && (
        <Section title="Resume" icon={FileText} color="bg-emerald-50 text-emerald-600">
          <div className="space-y-4">
            <div className="relative border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-violet-300 transition-colors bg-gray-50/50">
              {uploadingResume ? (
                <div className="flex flex-col items-center justify-center py-2">
                  <Loader2 size={28} className="text-violet-500 animate-spin mb-2" />
                  <p className="text-sm text-gray-600 font-medium">Uploading file...</p>
                </div>
              ) : form.resume_url ? (
                <div className="flex flex-col items-center justify-center py-2">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-3">
                    <Check size={24} />
                  </div>
                  <p className="text-sm text-gray-800 font-semibold mb-1">{resumeFilename || 'Resume uploaded successfully'}</p>
                  <p className="text-xs text-gray-500 mb-4">You can replace or remove this file below.</p>
                  <div className="flex items-center gap-3">
                    {!isPending && (
                      <>
                        <button type="button" onClick={handleRemoveResume} className="text-xs text-red-600 font-semibold hover:underline flex items-center gap-1">
                          <X size={14} /> Remove File
                        </button>
                        <label className="text-xs text-violet-600 font-semibold hover:underline cursor-pointer flex items-center gap-1">
                          <Upload size={14} /> Replace File
                          <input type="file" accept="application/pdf" className="hidden" onChange={handleResumeUpload} />
                        </label>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  <Upload size={28} className="text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-700 font-medium">Click or drag file to this area to upload</p>
                  <p className="text-xs text-gray-500 mt-1 mb-4">Strictly PDF only (Max 5MB)</p>

                  {resumeError && (
                    <p className="text-xs text-red-500 font-semibold mb-4 bg-red-50 p-2 rounded-lg inline-block">{resumeError}</p>
                  )}

                  <label className={`inline-flex items-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-semibold px-4 py-2 rounded-xl transition-all cursor-pointer shadow-sm ${isPending ? 'opacity-50 cursor-not-allowed' : ''}`}>
                    <FileText size={16} className="text-gray-400" />
                    Browse PDF
                    <input type="file" accept="application/pdf" className="hidden" onChange={handleResumeUpload} disabled={isPending} />
                  </label>
                </>
              )}
            </div>

            <Field label="Resume URL (Auto-filled after upload or paste Google Drive link) *" error={errors.resume_url}>
              <div className="relative">
                <FileText size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input {...inp('resume_url')} placeholder="http://... or https://drive.google.com/..." className={`${inputCls} pl-9`} />
              </div>
            </Field>
          </div>
        </Section>
      )}
    </div>
  );

  const renderStep5 = () => (
    <div className="space-y-5">
      <Section title="Father's Details" icon={Users}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Field label="Father's Name *" error={errors.father_name}><input {...inp('father_name')} placeholder="Full Name" /></Field>
          <Field label="Occupation *" error={errors.father_occupation}><input {...inp('father_occupation')} placeholder="e.g. Business, Service" /></Field>
          <Field label="Phone *" error={errors.father_phone}>
            <input {...inp('father_phone')} placeholder="9999999999" maxLength={10} onChange={e => set('father_phone', e.target.value.replace(/\D/g, ''))} />
          </Field>
        </div>
      </Section>

      <Section title="Mother's Details" icon={Users} color="bg-rose-50 text-rose-500">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Field label="Mother's Name *" error={errors.mother_name}><input {...inp('mother_name')} placeholder="Full Name" /></Field>
          <Field label="Occupation *" error={errors.mother_occupation}><input {...inp('mother_occupation')} placeholder="e.g. Homemaker, Teacher" /></Field>
          <Field label="Phone *" error={errors.mother_phone}>
            <input {...inp('mother_phone')} placeholder="9999999999" maxLength={10} onChange={e => set('mother_phone', e.target.value.replace(/\D/g, ''))} />
          </Field>
        </div>
      </Section>

      <Section title="Financial Background" icon={Briefcase} color="bg-amber-50 text-amber-600">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Field label="Annual Family Income *" error={errors.annual_family_income}>
            <select {...sel('annual_family_income')}>
              <option value="">Select Range</option>
              <option>Below 1 LPA</option><option>1–3 LPA</option><option>3–6 LPA</option>
              <option>6–10 LPA</option><option>10+ LPA</option>
            </select>
          </Field>
          <Field label="Number of Siblings *" error={errors.siblings}>
            <input type="number" min="0" {...inp('siblings')} placeholder="0" />
          </Field>
        </div>
      </Section>
    </div>
  );

  const renderProfileView = () => {
    const Info = ({ label, value }) => (
      <div className="bg-gray-50/50 p-3.5 rounded-xl border border-gray-100/80">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</p>
        <p className="font-semibold text-gray-800 mt-1 text-sm">{value || '—'}</p>
      </div>
    );

    return (
      <div className="space-y-6 pb-10">
        {/* Header with status and Edit button */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold text-violet-500 uppercase tracking-widest mb-1">Student Profile</p>
            <h2 className="text-2xl font-bold text-gray-900 tracking-tight">{form.full_name || 'My Profile'}</h2>
            <p className="text-sm text-gray-500 mt-0.5">Manage your details, academic records, and career goals.</p>
          </div>
          <div className="flex items-center gap-3">
            {approvalStatus === 'approved' && (
              <span className="px-3.5 py-1.5 bg-emerald-50 text-emerald-700 font-bold text-xs rounded-xl border border-emerald-200">
                Approved Profile
              </span>
            )}
            {approvalStatus === 'pending' && (
              <span className="px-3.5 py-1.5 bg-amber-50 text-amber-700 font-bold text-xs rounded-xl border border-amber-200 flex items-center gap-1.5 animate-pulse">
                <Loader2 size={12} className="animate-spin text-amber-600" /> Under Review
              </span>
            )}
            {approvalStatus === 'rejected' && (
              <span className="px-3.5 py-1.5 bg-red-50 text-red-700 font-bold text-xs rounded-xl border border-red-200">
                Rejected Profile
              </span>
            )}

            {!isPending && (
              <button
                type="button"
                onClick={() => {
                  setIsEditing(true);
                  navigate('/student/profile/edit');
                }}
                className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white font-semibold text-xs rounded-xl shadow-sm shadow-violet-200 transition-all hover:-translate-y-0.5"
              >
                Edit Profile
              </button>
            )}
          </div>
        </div>

        {/* Banners */}
        {approvalStatus === 'pending' && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-xl px-4 py-3 shadow-sm flex items-start gap-3">
            <Loader2 className="w-5 h-5 text-amber-500 animate-spin mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">Under Review by TPO</p>
              <p className="text-amber-700/80 mt-0.5">Your profile updates have been submitted to the TPO. You cannot make any changes or apply for drives until this review is complete.</p>
            </div>
          </div>
        )}

        {approvalStatus === 'rejected' && (
          <div className="bg-red-50 border border-red-200 text-red-800 text-sm rounded-xl px-4 py-3 shadow-sm flex items-start gap-3">
            <div className="w-5 h-5 rounded-full bg-red-100 text-red-500 flex items-center justify-center shrink-0 mt-0.5 font-bold font-mono">!</div>
            <div>
              <p className="font-semibold">Profile Rejected</p>
              <p className="text-red-700/80 mt-0.5">{rejectionReason || "Your profile was rejected. Please click 'Edit Profile' to modify and resubmit."}</p>
            </div>
          </div>
        )}

        {success && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-xl px-4 py-3 shadow-sm font-semibold">{success}</div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left Column: Photo & Quick Info */}
          <div className="md:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl border border-gray-100 p-5 flex flex-col items-center text-center shadow-sm">
              {form.photo_url ? (
                <img src={form.photo_url} alt="Profile" className="w-24 h-24 rounded-2xl object-cover border border-gray-100 shadow-sm" />
              ) : (
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-violet-400 to-violet-600 text-white text-3xl font-bold flex items-center justify-center shadow-sm">
                  {(form.full_name || 'S').charAt(0).toUpperCase()}
                </div>
              )}
              <h3 className="font-bold text-gray-800 mt-4 text-base">{form.full_name || 'Student'}</h3>
              <p className="text-xs text-gray-400 font-semibold mt-1">{form.enrollment_number || 'No Enrollment'}</p>
              
              <div className="w-full border-t border-gray-100 my-4" />

              <div className="w-full space-y-3.5 text-left">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Course</p>
                  <p className="text-xs font-semibold text-gray-700 mt-0.5">{form.course || '—'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Branch</p>
                  <p className="text-xs font-semibold text-gray-700 mt-0.5">
                    {form.branch === 'Other' && form.branch_other ? form.branch_other : (form.branch || '—')}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Semester</p>
                  <p className="text-xs font-semibold text-gray-700 mt-0.5">{form.semester ? `Semester ${form.semester}` : '—'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Specialization</p>
                  <p className="text-xs font-semibold text-gray-700 mt-0.5">{form.specialization || '—'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Graduation Year</p>
                  <p className="text-xs font-semibold text-gray-700 mt-0.5">{form.graduation_year || '—'}</p>
                </div>
              </div>
            </div>

            {/* Document Card */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
              <h4 className="font-bold text-gray-800 text-sm flex items-center gap-2">
                <FileText size={16} className="text-violet-500" /> Uploaded Resume
              </h4>
              {form.resume_url ? (
                <a
                  href={form.resume_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 p-3 rounded-xl border border-violet-100 bg-violet-50/30 text-violet-600 hover:bg-violet-50 transition-all font-semibold text-xs"
                >
                  <FileText size={18} />
                  <span className="truncate">{resumeFilename || 'Open Resume PDF'}</span>
                </a>
              ) : (
                <p className="text-xs text-gray-400">No resume document uploaded.</p>
              )}
            </div>
          </div>

          {/* Right Column: Detailed sections */}
          <div className="md:col-span-2 space-y-6">
            {/* Academics Card */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
              <h4 className="font-bold text-gray-800 text-sm flex items-center gap-2 border-b border-gray-50 pb-3">
                <GraduationCap size={16} className="text-violet-500" /> Academic Information
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <Info label="Current CGPA" value={form.cgpa} />
                <Info label="Active Backlogs" value={form.active_backlogs} />
                <Info label="Total Backlogs" value={form.total_backlogs} />
                <Info label="Class 10th %" value={form.tenth_percentage ? `${form.tenth_percentage}%` : '—'} />
                <Info label="Class 12th %" value={form.twelfth_percentage ? `${form.twelfth_percentage}%` : '—'} />
                <Info label="Diploma %" value={form.diploma_percentage ? `${form.diploma_percentage}%` : '—'} />
              </div>
              <div className="space-y-3.5 pt-2">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Key Skills</p>
                  <p className="text-xs text-gray-700 font-medium mt-1">{form.skills || '—'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Certifications</p>
                  <p className="text-xs text-gray-700 font-medium mt-1">{form.certifications || '—'}</p>
                </div>
              </div>
            </div>

            {/* Career Goals Card */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
              <h4 className="font-bold text-gray-800 text-sm flex items-center gap-2 border-b border-gray-50 pb-3">
                <Target size={16} className="text-violet-500" /> Career Profile
              </h4>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Career Goal Selection</p>
                <p className="inline-block px-3 py-1 bg-violet-50 border border-violet-100 text-violet-700 font-bold text-xs rounded-lg mt-1">{form.career_goal || 'Not Decided'}</p>
              </div>

              {form.career_goal === 'Placement' && (
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <Info label="Preferred Job Type" value={form.preferred_job_type} />
                  <Info label="Expected Salary" value={form.expected_salary} />
                  <div className="col-span-2">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Preferred Locations</p>
                    <p className="text-xs text-gray-700 font-semibold mt-1">{form.preferred_locations || '—'}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Interested Domains</p>
                    <p className="text-xs text-gray-700 font-semibold mt-1">{form.interested_domains || '—'}</p>
                  </div>
                </div>
              )}

              {form.career_goal === 'Higher Studies (PG)' && (
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <Info label="Preferred Degree" value={form.preferred_degree === 'Other' ? `Other (${form.preferred_degree_other})` : form.preferred_degree} />
                  <Info label="Study Location" value={form.study_location} />
                  <div className="col-span-2">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Specialization</p>
                    <p className="text-xs text-gray-700 font-semibold mt-1">{form.preferred_specialization || '—'}</p>
                  </div>
                  <Info label="Expected Year" value={form.expected_admission_year} />
                  <Info label="Countries" value={form.preferred_countries || 'India'} />
                  <div className="col-span-2">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Preparation Exams</p>
                    <p className="text-xs text-gray-700 font-semibold mt-1">{form.preparation_status || '—'}</p>
                  </div>
                </div>
              )}

              {form.career_goal === 'Entrepreneurship' && (
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <Info label="Startup Stage" value={form.startup_stage} />
                  <Info label="Interested Industry" value={form.interested_industry} />
                  <Info label="Startup Role" value={form.startup_role === 'Other' ? `Other (${form.startup_role_other})` : form.startup_role} />
                  <Info label="Looking For" value={form.looking_for || '—'} />
                  <div className="col-span-2">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Startup Description</p>
                    <p className="text-xs text-gray-700 bg-gray-50/50 p-3 rounded-xl border border-gray-100 mt-1 whitespace-pre-wrap">{form.startup_description || '—'}</p>
                  </div>
                </div>
              )}

              {form.career_goal === 'Not Decided' && (
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <Info label="Current Interest" value={form.current_interest} />
                  <div className="col-span-2">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-semibold">Interested Domains</p>
                    <p className="text-xs text-gray-700 font-semibold mt-1">{form.interested_domains || '—'}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Additional Notes</p>
                    <p className="text-xs text-gray-700 bg-gray-50/50 p-3 rounded-xl border border-gray-100 mt-1 whitespace-pre-wrap">{form.additional_notes || '—'}</p>
                  </div>
                </div>
              )}

              <div className="border-t border-gray-100 my-4" />

              {/* Online Presence */}
              <div className="space-y-3">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Online Presence Links</p>
                <div className="flex flex-wrap gap-4 text-xs font-semibold">
                  {form.linkedin_url && (
                    <a href={form.linkedin_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-blue-600 hover:underline">
                      <Link size={14} /> LinkedIn
                    </a>
                  )}
                  {form.github_url && (
                    <a href={form.github_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-gray-800 hover:underline">
                      <Link size={14} /> GitHub
                    </a>
                  )}
                  {form.portfolio_url && (
                    <a href={form.portfolio_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-violet-600 hover:underline">
                      <Link size={14} /> Portfolio / Website
                    </a>
                  )}
                  {!form.linkedin_url && !form.github_url && !form.portfolio_url && (
                    <p className="text-xs text-gray-400">No profile links provided.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Personal Details & Contact Card */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
              <h4 className="font-bold text-gray-800 text-sm flex items-center gap-2 border-b border-gray-50 pb-3">
                <User size={16} className="text-violet-500" /> Personal & Address details
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <Info label="Date of Birth" value={form.dob} />
                <Info label="Gender" value={form.gender} />
                <Info label="Phone" value={form.phone} />
                <Info label="Alternate Phone" value={form.alternate_phone} />
                <div className="col-span-2">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Permanent Address</p>
                  <p className="text-xs text-gray-700 font-semibold mt-1">
                    {form.address ? `${form.address}, ${form.city}, ${form.state} - ${form.pincode}` : '—'}
                  </p>
                </div>
              </div>
            </div>

            {/* Family Card */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
              <h4 className="font-bold text-gray-800 text-sm flex items-center gap-2 border-b border-gray-50 pb-3">
                <Users size={16} className="text-violet-500" /> Family Background
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <Info label="Father's Name" value={form.father_name} />
                <Info label="Father's Occupation" value={form.father_occupation} />
                <Info label="Mother's Name" value={form.mother_name} />
                <Info label="Mother's Occupation" value={form.mother_occupation} />
                <Info label="Annual Family Income" value={form.annual_family_income} />
                <Info label="Siblings" value={form.siblings} />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const STEP_CONTENT = { 1: renderStep1(), 2: renderStep2(), 3: renderStep3(), 4: renderStep4(), 5: renderStep5() };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center py-20 text-gray-400 gap-2">
        <Loader2 className="animate-spin text-violet-600" size={24} />
        <span className="text-sm font-semibold">Loading Profile...</span>
      </div>
    );
  }

  if (!isEditing) {
    return renderProfileView();
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <p className="text-[11px] font-bold text-violet-500 uppercase tracking-widest mb-1.5">Student</p>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Edit Profile</h2>
          <p className="text-sm text-gray-400 mt-1">Fill in or update your details to unlock placement opportunities.</p>
        </div>
        <button 
          onClick={() => navigate('/student/profile')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 transition-colors shadow-sm cursor-pointer"
        >
          <ChevronLeft size={14} /> Back to Profile
        </button>
      </div>

      {/* Review Banners */}
      {approvalStatus === 'pending' && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-xl px-4 py-3 flex items-start gap-3 shadow-sm">
          <Loader2 className="w-5 h-5 text-amber-500 animate-spin mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Under Review</p>
            <p className="text-amber-700/80 mt-0.5">Your profile is currently under review by the TPO. You cannot make changes or apply for drives until it is approved.</p>
          </div>
        </div>
      )}

      {approvalStatus === 'rejected' && (
        <div className="bg-red-50 border border-red-200 text-red-800 text-sm rounded-xl px-4 py-3 flex items-start gap-3 shadow-sm">
          <div className="w-5 h-5 rounded-full bg-red-100 text-red-500 flex items-center justify-center shrink-0 mt-0.5 font-bold font-mono">!</div>
          <div>
            <p className="font-semibold">Profile Rejected</p>
            <p className="text-red-700/80 mt-0.5">{rejectionReason || "Your profile was rejected. Please update your details and resubmit."}</p>
          </div>
        </div>
      )}

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-xl px-4 py-3 shadow-sm font-semibold">{success}</div>
      )}

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 shadow-sm font-semibold">{errorMsg}</div>
      )}

      {/* Step Progress */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <div className="flex items-center justify-between">
          {STEPS.map((s, i) => (
            <React.Fragment key={s.id}>
              <button 
                type="button"
                onClick={() => {
                  if (isSubmittedEditMode) {
                    setStep(s.id);
                  } else if (s.id > step) {
                    if (validateStep(step)) setStep(s.id);
                  } else {
                    setStep(s.id);
                  }
                }}
                className={`flex flex-col items-center gap-1.5 transition-all ${step === s.id ? 'opacity-100' : 'opacity-50 hover:opacity-75'}`}>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${step > s.id ? 'bg-emerald-500 text-white' :
                  step === s.id ? 'bg-violet-600 text-white shadow-sm shadow-violet-200' :
                    'bg-gray-100 text-gray-400'
                  }`}>
                  {step > s.id ? <Check size={16} /> : <s.icon size={16} />}
                </div>
                <span className="text-[10px] font-bold text-gray-500 hidden sm:block">{s.label}</span>
              </button>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 rounded transition-all ${step > s.id ? 'bg-emerald-400' : 'bg-gray-100'}`} />
              )}
            </React.Fragment>
          ))}
        </div>
        <div className="mt-3 text-center">
          <span className="text-xs text-gray-400">Step {step} of {STEPS.length} — <span className="font-semibold text-violet-600">{STEPS[step - 1].label}</span></span>
        </div>
      </div>

      {/* Step Content */}
      {STEP_CONTENT[step]}

      {/* Navigation */}
      <div className="flex items-center justify-between pt-2">
        <button 
          onClick={() => {
            if (step > 1) {
              setStep(s => s - 1);
            } else {
              navigate('/student/profile');
            }
          }} 
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
        >
          <ChevronLeft size={16} /> {step > 1 ? 'Previous' : 'Back to Profile'}
        </button>

        <span className="text-xs text-gray-400">{step}/{STEPS.length}</span>

        <div className="flex items-center gap-3">
          {(approvalStatus === 'approved' || approvalStatus === 'pending' || approvalStatus === 'rejected') && (
            <button
              type="button"
              onClick={() => {
                setIsEditing(false);
                setStep(1);
                navigate('/student/profile');
              }}
              className="px-4 py-2.5 text-sm font-semibold text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
          )}

          {isSubmittedEditMode ? (
            hasChanges && (
              <button onClick={handleSave} disabled={saving || isPending}
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow-sm shadow-emerald-200">
                {saving ? 'Saving...' : <><Check size={16} /> Save</>}
              </button>
            )
          ) : step < STEPS.length ? (
            <button onClick={handleNext}
              className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow-sm shadow-violet-200">
              Next <ChevronRight size={16} />
            </button>
          ) : (
            <button onClick={handleSave} disabled={saving || isPending}
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow-sm shadow-emerald-200">
              {saving ? 'Saving...' : <><Check size={16} /> Save Profile</>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;