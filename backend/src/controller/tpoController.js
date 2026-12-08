const supabase = require('../config/supabaseAdmin');
const { sendInviteEmail } = require('../services/emailService');
const jwt = require('jsonwebtoken');
const csv = require('csv-parser');
const fs = require('fs');
const courseConfig = require('../config/courseConfig');

// 1. Activate Account (Set Password)
exports.activateAccount = async (req, res) => {
    try {
        const { password } = req.body;
        const authHeader = req.headers.authorization;

        // 1. Check if Token exists
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: "No activation token provided." });
        }

        const token = authHeader.split(' ')[1];
        let userId = null;
        let userEmail = null;
        let userRole = 'student';

        // 2. Try verifying token via custom JWT first (resilient against email bot scanners)
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            userId = decoded.id || decoded.userId;
            userEmail = decoded.email;
            if (decoded.role) userRole = decoded.role;
        } catch (jwtErr) {
            // Fallback to Supabase Auth token
            const { data: { user }, error: authError } = await supabase.auth.getUser(token);
            if (authError || !user) {
                return res.status(401).json({ message: "Invalid or expired activation link." });
            }
            userId = user.id;
            userEmail = user.email;
            userRole = user.user_metadata?.role || 'tpo';
        }

        if (!userId) {
            return res.status(401).json({ message: "User ID not found in token." });
        }

        // 3. Check if account is ALREADY Active (Enforce Single-Use Set Password)
        let adminCheck = await supabase.from('admins').select('id, status, role, email').eq('id', userId).maybeSingle();
        if (!adminCheck.data && userEmail) {
            adminCheck = await supabase.from('admins').select('id, status, role, email').eq('email', userEmail).maybeSingle();
        }

        let tpoCheck = await supabase.from('tpos').select('id, status, email').eq('id', userId).maybeSingle();
        if (!tpoCheck.data && userEmail) {
            tpoCheck = await supabase.from('tpos').select('id, status, email').eq('email', userEmail).maybeSingle();
        }

        let studentCheck = await supabase.from('students').select('id, status, personal_email').eq('id', userId).maybeSingle();
        if (!studentCheck.data && userEmail) {
            studentCheck = await supabase.from('students').select('id, status, personal_email').eq('personal_email', userEmail).maybeSingle();
        }

        const existingRecord = adminCheck.data || tpoCheck.data || studentCheck.data;
        if (existingRecord?.status === 'Active') {
            return res.status(400).json({ 
                message: "Password has already been set for this account. Please log in directly." 
            });
        }

        if (adminCheck.data?.role) {
            userRole = adminCheck.data.role;
        } else if (tpoCheck.data) {
            userRole = 'tpo';
        } else if (studentCheck.data) {
            userRole = 'student';
        }

        // 4. Update the User's Password in Supabase Auth
        const { error: pwdError } = await supabase.auth.admin.updateUserById(userId, {
            password: password,
            email_confirm: true,
            user_metadata: { status: 'Active', is_active: true }
        });

        if (pwdError) {
            console.error("Auth Update Error:", pwdError.message);
            return res.status(400).json({ message: "Failed to update password: " + pwdError.message });
        }

        // 5. Update Status to 'Active' across DB tables (by both ID and Email)
        const updatePromises = [
            supabase.from('admins').update({ status: 'Active' }).eq('id', userId),
            supabase.from('tpos').update({ status: 'Active' }).eq('id', userId),
            supabase.from('students').update({ status: 'Active' }).eq('id', userId)
        ];

        if (userEmail) {
            updatePromises.push(
                supabase.from('admins').update({ status: 'Active' }).eq('email', userEmail),
                supabase.from('tpos').update({ status: 'Active' }).eq('email', userEmail),
                supabase.from('students').update({ status: 'Active' }).eq('personal_email', userEmail)
            );
        }

        await Promise.all(updatePromises);

        // 6. Success Response
        return res.status(200).json({ 
            message: "Account activated successfully! You can now login.",
            role: userRole
        });

    } catch (error) {
        console.error("Activation Error:", error.message);
        return res.status(500).json({ message: "Internal Server Error." });
    }
};

// 2. GET Students (Scoped to TPO's college_id)
exports.getStudents = async (req, res) => {
    try {
        const college_id = req.user?.college_id;
        let query = supabase
            .from('students')
            .select('*')
            .order('created_at', { ascending: false });

        if (college_id) {
            query = query.eq('college_id', college_id);
        }

        const { data, error } = await query;

        if (error) throw error;
        res.status(200).json(data || []);
    } catch (error) {
        console.error("Error fetching students for TPO:", error.message);
        res.status(500).json({ message: error.message });
    }
};

// 2b. Approve Student
exports.approveStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const college_id = req.user.college_id;

        const { data, error } = await supabase
            .from('students')
            .update({ approval_status: 'approved', rejection_reason: null })
            .eq('id', id)
            .eq('college_id', college_id)
            .select();

        if (error) throw error;
        if (data.length === 0) return res.status(404).json({ message: "Student not found or unauthorized." });

        res.status(200).json({ success: true, message: "Student profile approved.", student: data[0] });
    } catch (error) {
        console.error("Approve Student Error:", error.message);
        res.status(500).json({ message: "Internal server error." });
    }
};

// 2c. Reject Student
exports.rejectStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;
        const college_id = req.user.college_id;

        if (!reason) return res.status(400).json({ message: "Rejection reason is required." });

        const { data, error } = await supabase
            .from('students')
            .update({ approval_status: 'rejected', rejection_reason: reason })
            .eq('id', id)
            .eq('college_id', college_id)
            .select();

        if (error) throw error;
        if (data.length === 0) return res.status(404).json({ message: "Student not found or unauthorized." });

        res.status(200).json({ success: true, message: "Student profile rejected.", student: data[0] });
    } catch (error) {
        console.error("Reject Student Error:", error.message);
        res.status(500).json({ message: "Internal server error." });
    }
};

// 3. ADD student 
exports.addStudent = async (req, res) => {
    try {
        const { full_name, enrollment_number, graduation_year, email, phone, course, branch, cgpa } = req.body;

        // 1. Get college_id from authenticated TPO (middleware)
        const college_id = req.user.college_id;
        if (!college_id) {
            return res.status(403).json({ error: "Unauthorized: College ID not found in token" });
        }

        // 2. Input Validation
        if (!full_name || !email || !enrollment_number) {
            return res.status(400).json({ message: "Full Name, Email, and Enrollment Number are required." });
        }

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
        }

        // 3. Normalize name (Capitalize First Letters)
        const formattedName = full_name
            .trim()
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ');

        // 4. Generate Invite Link using Supabase Auth Admin
        const { data: inviteData, error: inviteError } = await supabase.auth.admin.generateLink({
            type: 'invite',
            email: email,
            options: {
                data: { 
                    full_name: formattedName, 
                    role: 'student', 
                    college_id,
                    enrollment_number 
                },
                // Student ke liye alag password setting page ho sakta hai
                redirectTo: `${process.env.FRONTEND_URL || 'https://placecore.vercel.app'}/set-password` 
            }
        });

        if (inviteError) {
            console.error("Auth Link Error:", inviteError.message);
            return res.status(400).json({ message: "Auth Error: " + inviteError.message });
        }

        // --- DEBUGGING CONSOLE LOGS ---
        console.log("---------------------------------------------------------");
        console.log(`NEW STUDENT INVITE GENERATED: ${email}`);
        console.log("INVITE LINK/TOKEN:", inviteData.properties.action_link); // 👈 Yeh raha aapka token link
        console.log("---------------------------------------------------------");

        // Generate custom activation JWT valid for 7 days (bot-proof, expires only when password is set)
        const activationToken = jwt.sign(
            { id: inviteData.user.id, userId: inviteData.user.id, email, role: 'student' },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );
        const customActionLink = `${process.env.FRONTEND_URL || 'https://placecore.vercel.app'}/set-password?token=${activationToken}`;

        // 5. Send Activation Email via Brevo safely
        await sendInviteEmail({
            to: email,
            name: formattedName,
            actionLink: customActionLink,
            role: 'Student',
            templateId: process.env.BREVO_STUDENT_TEMPLATE_ID || 1
        });

        // 6. Insert Student details into the public.students table
        const { data: dbData, error: dbError } = await supabase
            .from('students')
            .insert([{ 
                id: inviteData.user.id, // Linking with Auth ID
                full_name: formattedName, 
                personal_email: email, 
                phone: phone || null,
                enrollment_number,
                graduation_year: parseInt(graduation_year) || 2026,
                course: course || null,
                branch,
                cgpa: cgpa !== undefined && cgpa !== null && cgpa !== '' ? parseFloat(cgpa) : 0,
                college_id, 
                status: 'Invited',
                placement_status: 'UNPLACED' // Default status
            }])
            .select();

        if (dbError) {
            // Cleanup: Agar DB fail ho jaye toh auth user delete karna safe rehta hai
            await supabase.auth.admin.deleteUser(inviteData.user.id);
            throw dbError;
        }

        res.status(201).json({ 
            message: "Student record created and invitation email sent.", 
            data: dbData 
        });

    }  catch (error) {
        console.error("Message:", error.message);

        res.status(500).json({ 
        message: "Error Occurred", 
        error_type: error.name,
        error_message: error.message 
    });
}
};

// 4. DELETE student
exports.deleteStudent = async (req, res) => {
    try {
        const { id } = req.params; // Make sure this is the UUID from Supabase
        console.log("Starting deletion for Student ID:", id);

        // STEP 1: Delete from public.students table first
        // This clears the profile and removes the FK reference to auth.users
        const { data, error: dbError } = await supabase
            .from('students')
            .delete()
            .eq('id', id)
            .select();

        if (dbError) {
            console.error("Database Delete Error:", dbError.message);
            throw dbError;
        }

        // If no row was found to delete in the students table
        if (!data || data.length === 0) {
            return res.status(404).json({ error: "Student not found in database" });
        }

        // STEP 2: Now delete from Supabase Auth
        // This prevents the student from logging in again
        const { error: authError } = await supabase.auth.admin.deleteUser(id);
        
        if (authError) {
            console.warn("Auth delete failed, but DB record is gone:", authError.message);
            // We return a 200 because the main profile is gone, but notify about Auth
            return res.status(200).json({ 
                message: "Student profile deleted, but Auth cleanup failed.",
                details: authError.message 
            });
        }
        
        res.status(200).json({ message: "Student Deleted Successfully from DB and Auth" });

    } catch (error) {
        console.error("Final Delete Error:", error.message);
        res.status(500).json({ message: error.message });
    }
};

// 5. bulk upload students
exports.bulkUploadStudents = async (req, res) => {
    const students = [];
    const results = { success: 0, errors: [] };
    const college_id = req.user?.college_id;

    if (!college_id) return res.status(403).json({ message: "College ID missing." });
    if (!req.file) return res.status(400).json({ message: "Please upload a CSV file." });

    fs.createReadStream(req.file.path)
        .pipe(csv())
        .on('data', (data) => students.push(data))
        .on('end', async () => {
            for (const student of students) {
                try {
                    const email = student.personal_email;
                    if (!email) throw new Error("Email missing in CSV row.");

                    // 1. Generate Invite Link (Taaki mail jaye aur wo pswd set kar sake)
                    const { data: inviteData, error: inviteError } = await supabase.auth.admin.generateLink({
                        type: 'invite',
                        email: email,
                        options: {
                            data: { 
                                full_name: student.full_name, 
                                role: 'student', 
                                college_id 
                            },
                            redirectTo: `${process.env.FRONTEND_URL || 'https://placecore.vercel.app'}/set-password`
                        }
                    });

                    if (inviteError) throw new Error(`Auth Link Error: ${inviteError.message}`);

                    // Generate custom activation JWT valid for 7 days (bot-proof, expires only when password is set)
                    const activationToken = jwt.sign(
                        { id: inviteData.user.id, userId: inviteData.user.id, email, role: 'student' },
                        process.env.JWT_SECRET,
                        { expiresIn: '7d' }
                    );
                    const customActionLink = `${process.env.FRONTEND_URL || 'https://placecore.vercel.app'}/set-password?token=${activationToken}`;

                    // 2. Send Brevo Email safely
                    await sendInviteEmail({
                        to: email,
                        name: student.full_name,
                        actionLink: customActionLink,
                        role: 'Student',
                        templateId: process.env.BREVO_STUDENT_TEMPLATE_ID || 1
                    });

                    // 3. Insert into Students table with 'Invited' status
                    const { error: dbError } = await supabase
                        .from('students')
                        .insert([{
                            id: inviteData.user.id,
                            college_id: college_id,
                            enrollment_number: student.enrollment_number,
                            full_name: student.full_name,
                            personal_email: email, // CSV key 'personal_email' se match karein
                            phone: student.phone || null,
                            branch: student.branch,
                            graduation_year: parseInt(student.graduation_year) || 2026,
                            cgpa: parseFloat(student.cgpa) || 0,
                            status: 'Invited', // Default status
                            placement_status: 'UNPLACED'
                        }]);

                    if (dbError) {
                        await supabase.auth.admin.deleteUser(inviteData.user.id);
                        throw new Error(`DB Error: ${dbError.message}`);
                    }
                    
                    results.success++;
                } catch (err) {
                    console.error(`Error processing ${student.enrollment_number}:`, err.message);
                    results.errors.push({ 
                        enrollment: student.enrollment_number || 'Unknown', 
                        error: err.message 
                    });
                }
            }

            // Cleanup CSV file
            if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
            
            res.status(200).json({
                message: "Bulk upload and invitation process completed.",
                summary: results
            });
        });
};

// 6. Get TPO Profile
// Get TPO Profile (Self)
exports.getTPOProfile = async (req, res) => {
    try {
        const tpoId = req.user.id; // JWT Token se decoded user ID

        // Hum wahi columns fetch kar rahe hain jo aapne entries mein bataye hain
        const { data, error } = await supabase
            .from('tpos')
            .select(`
                id, 
                full_name, 
                email, 
                phone, 
                designation, 
                department, 
                profile_pic_url, 
                bio, 
                status, 
                college_id,
                colleges (
                    college_name
                )
            `)
            .eq('id', tpoId)
            .single();

        if (error) {
            console.error("Profile Fetch Error:", error.message);
            return res.status(404).json({ message: "TPO Profile not found." });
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

// 7. Update TPO Profile
// Update TPO Profile (Self)
exports.updateTPOProfile = async (req, res) => {
    try {
        const tpoId = req.user.id; // Token se automatic ID fetch hogi
    
        // Sirf wahi fields uthayenge jo user change kar sakta hai
        const { full_name, phone, designation, department, bio, profile_pic_url } = req.body;

        // Supabase mein update query chalayein
        const { data, error } = await supabase
            .from('tpos')
            .update({ 
                full_name, 
                phone, 
                designation, 
                department, 
                bio, 
                profile_pic_url 
            })
            .eq('id', tpoId) // Security: Apni hi ID par update hoga
            .select();

        if (error) {
            console.error("Update Profile Error:", error.message);
            return res.status(400).json({ message: "Update failed: " + error.message });
        }

        if (data.length === 0) {
            return res.status(404).json({ message: "TPO record not found." });
        }

        res.status(200).json({
            message: "Profile updated successfully!",
            profile: data[0]
        });

    } catch (error) {
        console.error("Internal Server Error:", error.message);
        res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
};

// 8. Get All Applications for TPO's College
exports.getCollegeApplications = async (req, res) => {
    try {
        const college_id = req.user.college_id;
        if (!college_id) {
            return res.status(403).json({ message: "College ID missing in token." });
        }

        const { data, error } = await supabase
            .from('applications')
            .select(`
                id,
                status,
                applied_at,
                drive_id,
                student_id,
                keyword_proficiencies,
                jd_confirmed,
                jd_confirmed_at,
                jd_version,
                placement_drives (
                    id,
                    company_name,
                    job_role,
                    work_locations,
                    jd_version
                ),
                students (
                    id,
                    full_name,
                    personal_email,
                    branch,
                    cgpa,
                    enrollment_number
                )
            `)
            .eq('college_id', college_id)
            .order('applied_at', { ascending: false });

        if (error) {
            console.log("PostgREST Error:", error);
            // Fallback manual join if PostgREST relationship cache fails
            const { data: apps, error: appError } = await supabase
                .from('applications')
                .select('*')
                .eq('college_id', college_id)
                .order('applied_at', { ascending: false });

            if (appError) throw appError;

            const driveIds = [...new Set((apps || []).map(a => a.drive_id).filter(Boolean))];
            const studentIds = [...new Set((apps || []).map(a => a.student_id).filter(Boolean))];

            const [drivesRes, studentsRes] = await Promise.all([
                driveIds.length > 0
                    ? supabase.from('placement_drives')
                        .select('id, company_name, job_role, work_locations, jd_version')
                        .eq('college_id', college_id)
                        .in('id', driveIds)
                    : { data: [] },
                studentIds.length > 0
                    ? supabase.from('students')
                        .select('id, full_name, personal_email, branch, cgpa, enrollment_number')
                        .eq('college_id', college_id)
                        .in('id', studentIds)
                    : { data: [] }
            ]);

            const drivesMap = {};
            (drivesRes.data || []).forEach(d => { drivesMap[d.id] = d; });
            const studentsMap = {};
            (studentsRes.data || []).forEach(s => { studentsMap[s.id] = s; });

            const formatted = (apps || []).map(app => ({
                ...app,
                placement_drives: drivesMap[app.drive_id] || null,
                students: studentsMap[app.student_id] || null
            }));

            console.log(`Fallback mapped ${formatted.length} applications for college ${college_id}`);
            return res.status(200).json({ success: true, applications: formatted, debug_college_id: college_id });
        }

        console.log(`Primary query returned ${data ? data.length : 0} applications for college ${college_id}`);
        res.status(200).json({ success: true, applications: data || [], debug_college_id: college_id, debug_data_length: data ? data.length : 0 });
    } catch (error) {
        console.error("Error fetching college applications:", error.message);
        res.status(500).json({ message: error.message });
    }
};
