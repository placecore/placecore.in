const supabase = require('../config/supabaseAdmin');
const jwt = require('jsonwebtoken');

exports.studentLogin = async (req, res) => {
    const { email, enrollment_number, password } = req.body;
    let targetEmail = email || enrollment_number;

    try {
        if (!targetEmail || !password) {
            return res.status(400).json({ message: "Email/Enrollment Number and Password are required." });
        }

        // 1. If enrollment_number is passed instead of email, lookup personal_email
        if (!targetEmail.includes('@')) {
            const { data: studentByEnrollment } = await supabase
                .from('students')
                .select('personal_email')
                .eq('enrollment_number', targetEmail)
                .maybeSingle();

            if (studentByEnrollment?.personal_email) {
                targetEmail = studentByEnrollment.personal_email;
            }
        }

        // 2. Supabase Auth Check
        const { data, error } = await supabase.auth.signInWithPassword({ 
            email: targetEmail, 
            password 
        });

        if (error || !data?.user) {
            return res.status(401).json({ message: "Invalid credentials." });
        }

        // 3. Fetch student record from 'students' table
        const { data: studentRecord, error: studentError } = await supabase
            .from('students')
            .select('college_id, status')
            .eq('id', data.user.id)
            .single();

        if (studentError || !studentRecord) {
            await supabase.auth.signOut();
            return res.status(403).json({ message: "Access Denied: Not an authorized Student." });
        }

        // 4. Status Check: Block 'Invited' users from logging in until password is set
        if (studentRecord.status === 'Invited') {
            await supabase.auth.signOut();
            return res.status(403).json({ 
                message: "Your account is still in 'Invited' status. Please set your password using the link sent to your email first." 
            });
        }

        // 5. Generate JWT Token
        const token = jwt.sign(
            { 
                id: data.user.id, 
                role: 'student', 
                college_id: studentRecord.college_id 
            }, 
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        return res.status(200).json({ 
            token, 
            user: { id: data.user.id, email: targetEmail, role: 'student', college_id: studentRecord.college_id },
            college_id: studentRecord.college_id, 
            status: studentRecord.status 
        });

    } catch (err) {
        console.error("Student Login Error:", err.message);
        return res.status(500).json({ message: "Server error during login." });
    }
};