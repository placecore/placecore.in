const supabase = require('../config/supabaseAdmin');
const jwt = require('jsonwebtoken');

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
                id, 
                full_name, 
                enrollment_number, 
                personal_email, 
                phone, 
                branch, 
                graduation_year, 
                cgpa, 
                tenth_percentage, 
                twelfth_percentage, 
                placement_status,
                approval_status,
                rejection_reason,
                college_id,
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
        
        // Sirf wahi fields jo bacha badal sakta hai
        const { 
            phone, 
            personal_email, 
            tenth_percentage, 
            twelfth_percentage, 
            cgpa, 
            graduation_year 
        } = req.body;

        const { data, error } = await supabase
            .from('students')
            .update({ 
                phone, 
                personal_email, 
                tenth_percentage, 
                twelfth_percentage, 
                cgpa, 
                graduation_year,
                approval_status: 'pending', // Revert to pending on edit
                rejection_reason: null // Clear any previous rejection reason
            })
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

// 4. Register for drive
exports.applyToDrive = async (req, res) => {
    try {
        const { drive_id } = req.body;
        const student_id = req.user.id;
        const college_id = req.user.college_id;

        if (!drive_id) return res.status(400).json({ message: "Drive ID is required." });

        // 1. Check Deadline: Pehle drive ki details fetch karein
        const { data: drive, error: driveError } = await supabase
            .from('drives')
            .select('last_date, company_name')
            .eq('id', drive_id)
            .single();

        if (driveError || !drive) {
            return res.status(404).json({ message: "Drive not found." });
        }

        // --- DEADLINE CHECK LOGIC ---
        const today = new Date();
        const deadline = new Date(drive.last_date);

        if (today > deadline) {
            return res.status(400).json({ 
                message: `Application closed! The deadline for ${drive.company_name} was ${deadline.toDateString()}.` 
            });
        }

        // 2. Check Already Applied: Kya bache ne pehle apply kiya hai?
        const { data: existingApp, error: checkError } = await supabase
            .from('applications')
            .select('id')
            .eq('drive_id', drive_id)
            .eq('student_id', student_id)
            .maybeSingle(); // 'single' ki jagah 'maybeSingle' error avoid karta hai agar data na ho

        if (existingApp) {
            return res.status(400).json({ message: "You have already applied for this drive." });
        }

        // 3. Final Step: Application Insert karein
        const { data, error: insertError } = await supabase
            .from('applications')
            .insert([{
                drive_id,
                student_id,
                college_id,
                status: 'PENDING'
            }])
            .select();

        if (insertError) throw insertError;

        res.status(201).json({
            success: true,
            message: `Successfully applied for ${drive.company_name}!`,
            application: data[0]
        });

    } catch (error) {
        console.error("Apply Error:", error.message);
        res.status(500).json({ message: "Internal server error during application." });
    }
};

// 5. Get registered drives
exports.getRegisteredDrives = async (req, res) => {
    try {
        const student_id = req.user.id; // Token se automatic ID fetch hogi

        // Applications fetch karein aur Drives table se company details join karein
        const { data, error } = await supabase
            .from('applications')
            .select(`
                id,
                status,
                applied_at,
                drive_id,
                drives (
                    company_name,
                    job_role,
                    salary_package,
                    last_date,
                    location
                )
            `)
            .eq('student_id', student_id)
            .order('applied_at', { ascending: false }); // Latest applications upar dikhengi

        if (error) throw error;

        res.status(200).json({
            success: true,
            count: data.length,
            applications: data
        });

    } catch (error) {
        console.error("Fetch My Applications Error:", error.message);
        res.status(500).json({ message: "Could not fetch your applications", error: error.message });
    }

};