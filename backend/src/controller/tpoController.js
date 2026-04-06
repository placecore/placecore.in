const supabase = require('../config/supabaseAdmin');
const axios = require('axios');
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

        // 2. Verify the Token with Supabase
        // Isse humein user ki identity (ID) mil jayegi
        const { data: { user }, error: authError } = await supabase.auth.getUser(token);

        if (authError || !user) {
            return res.status(401).json({ message: "Invalid or expired activation link." });
        }

        const userId = user.id;

        // 3. Update the User's Password in Supabase Auth
        // Admin API use kar rahe hain taaki bypass password reset flow ho sake
        const { error: pwdError } = await supabase.auth.admin.updateUserById(userId, {
            password: password,
            email_confirm: true,
            user_metadata: { status: 'Active' }
        });

        if (pwdError) {
            console.error("Auth Update Error:", pwdError.message);
            return res.status(400).json({ message: "Failed to update password." });
        }

        // 4. Update Status in 'tpos' table to 'Active'
        // Ye critical hai "Not an Authorized TPO" error se bachne ke liye
        const { error: dbError } = await supabase
            .from('tpos')
            .update({ status: 'Active' })
            .eq('id', userId);

        if (dbError) {
            console.error("DB Update Error:", dbError.message);
            return res.status(500).json({ message: "Password set, but status update failed." });
        }

        // 5. Success Response
        return res.status(200).json({ 
            message: "Account activated successfully! You can now login." 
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
            .select('id,full_name,personal_email,enrollment_number,branch,graduation_year,cgpa,placement_status,phone')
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

        // 1. Get college_id
        const college_id = req.user.college_id;
        if (!college_id) {
            return res.status(403).json({ error: "Unauthorized: College ID not found" });
        }

        // 2. Input Validation
        if (!full_name || !email || !enrollment_number) {
            return res.status(400).json({ message: "Full Name, Email, and Enrollment Number are required." });
        }

        // 3. Normalize name
        const formattedName = full_name.trim().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');

        // 4. Generate Invite Link
        const { data: inviteData, error: inviteError } = await supabase.auth.admin.generateLink({
            type: 'invite',
            email: email,
            options: {
                data: { full_name: formattedName, role: 'student', college_id, enrollment_number },
                redirectTo: 'https://placecore.vercel.app/set-student-password' 
            }
        });

        if (inviteError) throw inviteError;

        // 5. Send Activation Email via Brevo API
            const brevoData = {
            sender: { name: "PlaceCore Admin", email: "admin@placecore.in" },
            to: [{ email: email, name: formattedName }],
            templateId: 1, // 👈 REPLACE with your actual Brevo Template ID
            params: {
                confirmation_url: inviteData.properties.action_link,
                full_name: formattedName,
                role: 'Student'
            }
        };

        try {
            await axios.post('https://api.brevo.com/v3/smtp/email', brevoData, {
                headers: {
                    'api-key': process.env.BREVO_API_KEY,
                    'content-type': 'application/json'
                }
            });
            console.log("Brevo Student Invite Sent");
        } catch (mailError) {
            console.error("Brevo Mail Error:", mailError.response ? mailError.response.data : mailError.message);
            // Non-blocking error: we still want to save to DB, or handle as you wish
        }

        // 6. Insert Student details
        const { data: dbData, error: dbError } = await supabase
            .from('students')
            .insert([{ 
                id: inviteData.user.id,
                full_name: formattedName, 
                personal_email: email, 
                phone,
                enrollment_number,
                graduation_year: parseInt(graduation_year),
                branch,
                college_id, 
                placement_status: 'UNPLACED'
            }])
            .select();

        if (dbError) {
            await supabase.auth.admin.deleteUser(inviteData.user.id);
            throw dbError;
        }

        res.status(201).json({ 
            message: "Student record created and Brevo invitation sent.", 
            data: dbData 
        });

    } catch (error) {
        console.error("Critical Error:", error.message);
        res.status(500).json({ 
            message: "Error Occurred", 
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

                    // 1. Generate Invite Link
                    const { data: inviteData, error: inviteError } = await supabase.auth.admin.generateLink({
                        type: 'invite',
                        email: email,
                        options: {
                            data: { 
                                full_name: student.full_name, 
                                role: 'student', 
                                college_id 
                            },
                            redirectTo: 'https://placecore.vercel.app/set-student-password'
                        }
                    });

                    if (inviteError) throw new Error(`Auth Link Error: ${inviteError.message}`);

                    // 2. Send Brevo Email 
                    try {
                        await axios.post('https://api.brevo.com/v3/smtp/email', {
                            sender: { name: "PlaceCore Admin", email: "admin@placecore.in" },
                            to: [{ email: email, name: student.full_name }],
                            templateId: 1, // 👈 REPLACE with your Student Template ID from Brevo
                            params: {
                                confirmation_url: inviteData.properties.action_link, 
                                full_name: student.full_name
                            }
                        }, {
                            headers: {
                                'api-key': process.env.BREVO_API_KEY,
                                'content-type': 'application/json'
                            }
                        });
                    } catch (mailErr) {
                        // We log mail error but don't stop the DB process
                        console.error(`Mail failed for ${email}:`, mailErr.response?.data || mailErr.message);
                    }

                    // 3. Insert into Students table
                    const { error: dbError } = await supabase
                        .from('students')
                        .insert([{
                            id: inviteData.user.id,
                            college_id: college_id,
                            enrollment_number: student.enrollment_number,
                            full_name: student.full_name,
                            personal_email: email,
                            phone: student.phone || null,
                            branch: student.branch,
                            graduation_year: parseInt(student.graduation_year) || 2026,
                            cgpa: parseFloat(student.cgpa) || 0,
                            status: 'Invited',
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
                message: "Bulk upload and Brevo invitation process completed.",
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
