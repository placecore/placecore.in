const supabase = require('../config/supabaseAdmin');
const jwt = require('jsonwebtoken');
const courseConfig = require('../config/courseConfig');

// 1. Activate account
exports.activateAccount = async (req, res) => {
    try {
        const { password } = req.body;
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: "No activation token provided." });
        }

        const token = authHeader.split(' ')[1];
        let userId = null;
        let userEmail = null;

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            userId = decoded.id || decoded.userId;
            userEmail = decoded.email;
        } catch (jwtErr) {
            const { data: { user }, error: authError } = await supabase.auth.getUser(token);
            if (authError || !user) {
                return res.status(401).json({ message: "Invalid or expired activation link." });
            }
            userId = user.id;
            userEmail = user.email;
        }

        if (!userId) {
            return res.status(401).json({ message: "User ID not found in token." });
        }

        const { error: pwdError } = await supabase.auth.admin.updateUserById(userId, {
            password: password,
            email_confirm: true,
            user_metadata: { is_active: true, status: 'Active', role: 'student' }
        });

        if (pwdError) {
            console.error("Auth Update Error:", pwdError.message);
            return res.status(400).json({ message: "Failed to update password: " + pwdError.message });
        }

        const updatePromises = [
            supabase.from('students').update({ status: 'Active' }).eq('id', userId),
            supabase.from('admins').update({ status: 'Active' }).eq('id', userId),
            supabase.from('tpos').update({ status: 'Active' }).eq('id', userId)
        ];

        if (userEmail) {
            updatePromises.push(
                supabase.from('students').update({ status: 'Active' }).eq('personal_email', userEmail),
                supabase.from('admins').update({ status: 'Active' }).eq('email', userEmail),
                supabase.from('tpos').update({ status: 'Active' }).eq('email', userEmail)
            );
        }

        await Promise.all(updatePromises);

        return res.status(200).json({ 
            message: "Student account activated successfully! You can now login.",
            role: 'student'
        });

    } catch (error) {
        console.error("Student Activation Error:", error.message);
        return res.status(500).json({ message: "Internal Server Error." });
    }
};

// 2. Get profile
exports.getProfile = async (req, res) => {
    try {
        const studentId = req.user.id; // JWT Token se automatic ID fetch hogi

        // Student table se data fetch karein aur College details join karein
        const { data, error } = await supabase
            .from('students')
            .select(`
                *,
                colleges (
                    college_name
                )
            `)
            .eq('id', studentId)
            .single();

        if (error) {
            console.error("Student Profile Fetch Error:", error.message);
            return res.status(404).json({ message: "Student profile not found." });
        }

        res.status(200).json({
            success: true,
            profile: data
        });

    } catch (error) {
        console.error("Internal Error:", error.message);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

// 3. Update profile
exports.updateProfile = async (req, res) => {
    try {
        const studentId = req.user.id; // Token se auto-detect
        
        const {
            full_name, dob, gender, phone, alternate_phone,
            address, city, state, pincode, nationality,
            differently_abled, nss_ncc, gap_year, gap_reason,
            enrollment_number, course, branch, branch_other, specialization, semester, graduation_year,
            cgpa, sem1, sem2, sem3, sem4, sem5, sem6, sem7, sem8,
            tenth_percentage, twelfth_percentage, diploma_percentage,
            active_backlogs, total_backlogs, skills, certifications,
            career_goal, preferred_locations, preferred_job_type,
            expected_salary, interested_domains, linkedin_url, github_url,
            portfolio_url, resume_url, photo_url, father_name, father_occupation,
            father_phone, mother_name, mother_occupation, mother_phone,
            annual_family_income, siblings,
            // Higher Studies
            preferred_degree, preferred_degree_other, study_location, preferred_countries,
            preferred_specialization, preparation_status, expected_admission_year,
            preferred_universities, personal_website,
            // Entrepreneurship
            startup_stage, interested_industry, startup_role, startup_role_other,
            looking_for, startup_description, startup_website,
            // Not Decided
            current_interest, additional_notes
        } = req.body;

        const isTrue = (val) => val === 'Yes' || val === true || val === 'true';
        const parseNum = (val) => (val !== undefined && val !== null && val !== '') ? parseFloat(val) : null;
        const parseIntNum = (val) => (val !== undefined && val !== null && val !== '') ? parseInt(val) : null;
        
        const parseArray = (val) => {
            if (Array.isArray(val)) return val;
            if (typeof val === 'string' && val.trim()) {
                return val.split(',').map(s => s.trim()).filter(Boolean);
            }
            return null;
        };

        if (course) {
            const selectedCourse = courseConfig[course];
            if (!selectedCourse) {
                return res.status(400).json({
                    message: `Invalid course "${course}". Allowed courses: ${Object.keys(courseConfig).join(', ')}.`
                });
            }
            if (branch && !selectedCourse.branches.includes(branch)) {
                return res.status(400).json({
                    message: `Invalid branch "${branch}" for ${course}. Allowed branches: ${selectedCourse.branches.join(', ')}.`
                });
            }
            if (semester !== undefined && semester !== null && semester !== '') {
                const semNum = Number(semester);
                if (!Number.isInteger(semNum) || semNum < 1 || semNum > selectedCourse.semesters) {
                    return res.status(400).json({
                        message: `Invalid semester "${semester}" for ${course}. Allowed range: 1 to ${selectedCourse.semesters}.`
                    });
                }
            }
        }

        const updateData = {
            full_name,
            dob: dob || null,
            gender,
            phone,
            alternate_phone,
            address,
            city,
            state,
            pincode,
            nationality,
            differently_abled: isTrue(differently_abled),
            nss_ncc,
            gap_year: isTrue(gap_year) ? 1 : 0,
            gap_reason: isTrue(gap_year) ? gap_reason : null,
            enrollment_number,
            course: course || null,
            branch,
            branch_other,
            specialization,
            semester: parseIntNum(semester),
            graduation_year: parseIntNum(graduation_year),
            cgpa: parseNum(cgpa),
            sem1: parseNum(sem1),
            sem2: parseNum(sem2),
            sem3: parseNum(sem3),
            sem4: parseNum(sem4),
            sem5: parseNum(sem5),
            sem6: parseNum(sem6),
            sem7: parseNum(sem7),
            sem8: parseNum(sem8),
            tenth_percentage: parseNum(tenth_percentage),
            twelfth_percentage: parseNum(twelfth_percentage),
            diploma_percentage: parseNum(diploma_percentage),
            active_backlogs: parseIntNum(active_backlogs) || 0,
            total_backlogs: parseIntNum(total_backlogs) || 0,
            skills,
            certifications,
            career_goal,
            preferred_locations: parseArray(preferred_locations),
            preferred_job_type,
            expected_salary,
            interested_domains: parseArray(interested_domains),
            linkedin_url,
            github_url,
            portfolio_url,
            resume_url,
            photo_url,
            father_name,
            father_occupation,
            father_phone,
            mother_name,
            mother_occupation,
            mother_phone,
            annual_family_income,
            siblings: parseIntNum(siblings) || 0,
            // Higher Studies
            preferred_degree,
            preferred_degree_other,
            study_location,
            preferred_countries: parseArray(preferred_countries),
            preferred_specialization,
            preparation_status: parseArray(preparation_status),
            expected_admission_year,
            preferred_universities,
            personal_website,
            // Entrepreneurship
            startup_stage,
            interested_industry,
            startup_role,
            startup_role_other,
            looking_for: parseArray(looking_for),
            startup_description,
            startup_website,
            // Not Decided
            current_interest,
            additional_notes,
            approval_status: 'pending', // Revert to pending on edit
            rejection_reason: null, // Clear any previous rejection reason
            updated_at: new Date().toISOString()
        };

        const { data, error } = await supabase
            .from('students')
            .update(updateData)
            .eq('id', studentId) // Security check
            .select();

        if (error) throw error;
        if (data.length === 0) return res.status(404).json({ message: "Student record not found." });

        res.status(200).json({
            success: true,
            message: "Profile updated successfully!",
            profile: data[0]
        });

    } catch (error) {
        console.error("Update Profile Error:", error.message);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

const jdVersionConflict = {
    code: 'JD_VERSION_CONFLICT',
    message: "Drive requirements changed. Review them before applying."
};

const duplicateApplication = {
    code: 'APPLICATION_ALREADY_EXISTS',
    message: "You have already applied for this drive."
};

function getDeadlineEnd(value) {
    if (!value) return null;
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
        return new Date(`${value.trim()}T23:59:59.999`);
    }
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function validateProficiencies(keywords, proficiencies) {
    const safeKeywords = Array.isArray(keywords) ? keywords : [];
    if (!Array.isArray(proficiencies) || proficiencies.length !== safeKeywords.length) return null;

    const requiredKeywords = new Set(safeKeywords);
    const ratings = new Map();
    for (const entry of proficiencies) {
        const { keyword, rating } = entry || {};
        if (!requiredKeywords.has(keyword) || ratings.has(keyword) ||
            !Number.isInteger(rating) || rating < 1 || rating > 5) {
            return null;
        }
        ratings.set(keyword, rating);
    }

    return safeKeywords.map(keyword => ({ keyword, rating: ratings.get(keyword) }));
}

// 4. Register for drive
exports.applyToDrive = async (req, res) => {
    try {
        const body = req.body || {};
        const drive_id = req.params.drive_id || body.drive_id;
        const { id: student_id, college_id } = req.user || {};

        if (!student_id) return res.status(401).json({ message: "Student authentication is required." });
        if (!drive_id) return res.status(400).json({ message: "Drive ID is required." });
        if (!college_id) return res.status(403).json({ message: "College ID is required to apply." });

        // 1. Check Deadline: Pehle drive ki details fetch karein
        const { data: drive, error: driveError } = await supabase
            .from('placement_drives')
            .select('*')
            .eq('id', drive_id)
            .eq('college_id', college_id)
            .single();

        if (driveError || !drive) {
            return res.status(404).json({ message: "Drive not found." });
        }

        // --- DEADLINE CHECK LOGIC ---
        const today = new Date();
        const deadline = getDeadlineEnd(drive.registration_deadline || drive.last_date);

        if (deadline && today > deadline) {
            return res.status(400).json({ 
                message: `Application closed! The deadline for ${drive.company_name} was ${deadline.toDateString()}.` 
            });
        }

        if (['closed', 'completed', 'interviewing'].includes((drive.status || '').toLowerCase())) {
            return res.status(400).json({ message: "Registration for this drive is closed." });
        }

        const minCgpa = Number(drive.min_cgpa) || 0;
        const eligibleCourses = Array.isArray(drive.eligible_courses) ? drive.eligible_courses.filter(Boolean) : [];
        if (minCgpa > 0 || eligibleCourses.length > 0) {
            const { data: student, error: studentError } = await supabase
                .from('students')
                .select('cgpa, course, branch')
                .eq('id', student_id)
                .eq('college_id', college_id)
                .maybeSingle();

            if (studentError) throw studentError;
            if (!student) return res.status(403).json({ message: "Student profile not found for this college." });

            if (minCgpa > 0 && !(Number(student.cgpa) >= minCgpa)) {
                return res.status(403).json({ message: "You do not meet the minimum CGPA for this drive." });
            }

            if (eligibleCourses.length > 0) {
                const isCourseEligible = eligibleCourses.some(entry => {
                    if (student.course && student.branch && entry === `${student.course} - ${student.branch}`) return true;
                    if (student.course && entry === student.course) return true;
                    if (student.branch && entry === student.branch) return true;
                    return false;
                });
                if (!isCourseEligible) {
                    return res.status(403).json({ message: "Your course or branch is not eligible for this drive." });
                }
            }
        }

        const currentJdVersion = Number.isInteger(drive.jd_version) ? drive.jd_version : 1;
        if (!Number.isInteger(body.jd_version) || body.jd_version < 1) {
            return res.status(400).json({ message: "A valid JD version is required." });
        }
        if (body.jd_version !== currentJdVersion) {
            return res.status(409).json(jdVersionConflict);
        }
        if (body.jd_confirmed !== true) {
            return res.status(400).json({ message: "Confirm that you reviewed the company information and job description before applying." });
        }

        const proficiencies = validateProficiencies(drive.jd_keywords, body.keyword_proficiencies);
        if (!proficiencies) {
            return res.status(400).json({ message: "Provide one integer rating from 1 to 5 for each required JD keyword." });
        }

        // 2. Check Already Applied: Kya bache ne pehle apply kiya hai?
        const { data: existingApp, error: checkError } = await supabase
            .from('applications')
            .select('id')
            .eq('drive_id', drive_id)
            .eq('student_id', student_id)
            .maybeSingle();

        if (checkError) throw checkError;
        if (existingApp) {
            return res.status(409).json(duplicateApplication);
        }

        // 3. Determine Registration Type and Insert Application
        const hasExternalLink = Boolean(drive.registration_link && drive.registration_link.trim().length > 0);

        const insertObj = {
            drive_id,
            student_id,
            college_id: drive.college_id,
            keyword_proficiencies: proficiencies,
            jd_confirmed: true,
            jd_confirmed_at: new Date().toISOString(),
            jd_version: currentJdVersion,
            status: 'APPLIED'
        };

        let { data, error: insertError } = await supabase
            .from('applications')
            .insert([insertObj])
            .select();

        // Fallback: If status_check rejects uppercase 'APPLIED', try titlecase 'Applied' or omit status to use table DEFAULT
        if (insertError && insertError.message.includes('status_check')) {
            console.warn("Retrying application insert with TitleCase 'Applied'...");
            insertObj.status = 'Applied';
            let retryRes = await supabase.from('applications').insert([insertObj]).select();
            
            if (retryRes.error && retryRes.error.message.includes('status_check')) {
                console.warn("Retrying application insert with default table status...");
                delete insertObj.status;
                retryRes = await supabase.from('applications').insert([insertObj]).select();
            }

            data = retryRes.data;
            insertError = retryRes.error;
        }

        if (insertError?.code === 'JD001') return res.status(409).json(jdVersionConflict);
        if (insertError?.code === '23505') return res.status(409).json(duplicateApplication);
        if (insertError) throw insertError;

        res.status(201).json({
            success: true,
            is_external: hasExternalLink,
            external_url: hasExternalLink ? drive.registration_link.trim() : null,
            message: hasExternalLink 
                ? `Application initiated! Redirecting to ${drive.company_name} registration portal...`
                : `Successfully applied for ${drive.company_name}!`,
            application: data[0]
        });

    } catch (error) {
        console.error("Apply Error:", error.message);
        res.status(500).json({ message: error.message || "Internal server error during application." });
    }
};

// 5. Get registered drives
exports.getRegisteredDrives = async (req, res) => {
    try {
        const student_id = req.user.id;

        // 1. Fetch student's applications
        const { data: applications, error: appError } = await supabase
            .from('applications')
            .select('*')
            .eq('student_id', student_id)
            .order('applied_at', { ascending: false });

        if (appError) throw appError;

        if (!applications || applications.length === 0) {
            return res.status(200).json({
                success: true,
                count: 0,
                applications: []
            });
        }

        // 2. Fetch corresponding placement_drives
        const driveIds = [...new Set(applications.map(app => app.drive_id).filter(Boolean))];
        let drivesMap = {};

        if (driveIds.length > 0) {
            const { data: drives, error: driveError } = await supabase
                .from('placement_drives')
                .select('*')
                .in('id', driveIds);

            if (!driveError && drives) {
                drives.forEach(d => {
                    drivesMap[d.id] = d;
                });
            }
        }

        // 3. Join drive details into applications object
        const formattedApplications = applications.map(app => {
            const drive = drivesMap[app.drive_id] || {};
            const companyName = drive.company_name || 'N/A';
            const jobRole = drive.job_role || 'N/A';
            const locations = Array.isArray(drive.work_locations) ? drive.work_locations.join(', ') : (drive.work_locations || 'N/A');
            
            return {
                ...app,
                company_name: companyName,
                company: companyName,
                job_role: jobRole,
                role: jobRole,
                drives: {
                    company_name: companyName,
                    job_role: jobRole,
                    salary_package: drive.salary_package || drive.package_details || 'N/A',
                    last_date: drive.registration_deadline || drive.drive_date,
                    location: locations
                },
                placement_drives: drive
            };
        });

        res.status(200).json({
            success: true,
            count: formattedApplications.length,
            applications: formattedApplications
        });

    } catch (error) {
        console.error("Fetch My Applications Error:", error.message);
        res.status(500).json({ message: "Could not fetch your applications", error: error.message });
    }
};

// 6. Upload file (Resume / Photo)
exports.uploadFile = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "No file uploaded." });
        }
        
        // Generate static URL for the file
        const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
        
        res.status(200).json({
            success: true,
            fileUrl,
            filename: req.file.originalname
        });
    } catch (error) {
        console.error("File Upload Error:", error.message);
        res.status(500).json({ message: "File upload failed", error: error.message });
    }
};
