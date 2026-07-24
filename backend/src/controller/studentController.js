const supabase = require('../config/supabaseAdmin');

// 1. Activate account
exports.activateAccount = async (req, res) => {
    try {
        const { password } = req.body;
        const authHeader = req.headers.authorization;

        // 1. Check if Token exists
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: "No activation token provided." });
        }

        const token = authHeader.split(' ')[1];

        // 2. Verify the Token with Supabase
        // Note: Ye tabhi kaam karega jab aapke paas valid session access_token ho
        const { data: { user }, error: authError } = await supabase.auth.getUser(token);

        if (authError || !user) {
            console.error("Auth User Fetch Error:", authError?.message);
            return res.status(401).json({ message: "Invalid or expired activation link." });
        }

        const userId = user.id;

        // 3. Update the Student's Password and Metadata in Supabase Auth
        const { error: pwdError } = await supabase.auth.admin.updateUserById(userId, {
            password: password,
            email_confirm: true, // Email ko verified mark karna zaroori hai
            user_metadata: { 
                is_active: true,
                role: 'student' 
            }
        });

        if (pwdError) {
            console.error("Auth Update Error:", pwdError.message);
            return res.status(400).json({ message: "Failed to update password." });
        }

        // 4. Update 'students' table: placement_status and is_active
        const { error: dbError } = await supabase
            .from('students') 
            .update({ 
                placement_status: 'UNPLACED', // Default status
                is_active: true               // Account activate ho gaya
            })
            .eq('id', userId);

        if (dbError) {
            console.error("DB Update Error:", dbError.message);
            return res.status(500).json({ message: "Password set, but database update failed." });
        }

        // 5. Success Response
        return res.status(200).json({ 
            message: "Student account activated successfully! You can now login." 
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
                graduation_year 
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