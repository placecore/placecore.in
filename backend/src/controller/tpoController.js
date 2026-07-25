const supabase = require('../config/supabaseAdmin');
const { sendInviteEmail } = require('../services/emailService');
const jwt = require('jsonwebtoken');
const csv = require('csv-parser');
const fs = require('fs');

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
        let userRole = 'student';

        // 2. Try verifying token via custom JWT first (resilient against email bot scanners)
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            userId = decoded.id || decoded.userId;
            if (decoded.role) userRole = decoded.role;
        } catch (jwtErr) {
            // Fallback to Supabase Auth token
            const { data: { user }, error: authError } = await supabase.auth.getUser(token);
            if (authError || !user) {
                return res.status(401).json({ message: "Invalid or expired activation link." });
            }
            userId = user.id;
            userRole = user.user_metadata?.role || 'tpo';
        }

        // 3. Check if account is ALREADY Active (Enforce Single-Use Set Password)
        const [adminCheck, tpoCheck, studentCheck] = await Promise.all([
            supabase.from('admins').select('status, role').eq('id', userId).maybeSingle(),
            supabase.from('tpos').select('status').eq('id', userId).maybeSingle(),
            supabase.from('students').select('status').eq('id', userId).maybeSingle()
        ]);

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
            user_metadata: { status: 'Active' }
        });

        if (pwdError) {
            console.error("Auth Update Error:", pwdError.message);
            return res.status(400).json({ message: "Failed to update password: " + pwdError.message });
        }

        // 5. Update Status to 'Active' across DB tables
        await Promise.all([
            supabase.from('admins').update({ status: 'Active' }).eq('id', userId),
            supabase.from('tpos').update({ status: 'Active' }).eq('id', userId),
            supabase.from('students').update({ status: 'Active', is_active: true }).eq('id', userId)
        ]);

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

// 2. GET Students
exports.getStudents = async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('students')
            .select('id,full_name,email,enrollment_number,branch,graduation_year')
            .order('full_name', { ascending: true })
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 3. ADD student 
exports.addStudent = async (req, res) => {
    try {
        const { full_name, enrollment_number, graduation_year, email, phone, branch } = req.body;

        // 1. Get college_id from authenticated TPO (middleware)
        const college_id = req.user.college_id;
        if (!college_id) {
            return res.status(403).json({ error: "Unauthorized: College ID not found in token" });
        }

        // 2. Input Validation
        if (!full_name || !email || !enrollment_number) {
            return res.status(400).json({ message: "Full Name, Email, and Enrollment Number are required." });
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
                phone,
                enrollment_number,
                graduation_year: parseInt(graduation_year),
                branch,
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