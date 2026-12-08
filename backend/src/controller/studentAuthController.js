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

        // 2. Supabase Auth Check (use disposable client so shared supabaseAdmin keeps service_role)
        const authClient = supabase.createAuthClient();
        const { data, error } = await authClient.auth.signInWithPassword({ 
            email: targetEmail, 
            password 
        });

        if (error || !data?.user) {
            return res.status(401).json({ message: "Invalid credentials." });
        }

        // 3. Fetch student record from 'students' table by ID or Email
        let { data: studentRecord, error: studentError } = await supabase
            .from('students')
            .select('id, college_id, status, colleges(id, college_name, college_code)')
            .eq('id', data.user.id)
            .maybeSingle();

        if (!studentRecord && targetEmail) {
            const { data: altRecord } = await supabase
                .from('students')
                .select('id, college_id, status, colleges(id, college_name, college_code)')
                .eq('personal_email', targetEmail)
                .maybeSingle();
            studentRecord = altRecord;
        }

        if (!studentRecord) {
            await authClient.auth.signOut();
            return res.status(403).json({ message: "Access Denied: Not an authorized Student." });
        }

        // 4. Auto-Activate: If password auth succeeded, ensure status is Active in DB
        if (studentRecord.status === 'Invited' || (studentRecord.status || '').toLowerCase() !== 'active') {
            await supabase
                .from('students')
                .update({ status: 'Active' })
                .eq('id', studentRecord.id);
            studentRecord.status = 'Active';
        }

        const collegeName = studentRecord.colleges?.college_name || '';
        const collegeCode = studentRecord.colleges?.college_code || '';

        // 5. Generate JWT Token
        const token = jwt.sign(
            { 
                id: data.user.id, 
                role: 'student', 
                college_id: studentRecord.college_id,
                college_name: collegeName
            }, 
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        return res.status(200).json({ 
            token, 
            user: { 
                id: data.user.id, 
                email: targetEmail, 
                role: 'student', 
                college_id: studentRecord.college_id,
                college_name: collegeName,
                college_code: collegeCode
            },
            college_id: studentRecord.college_id, 
            college_name: collegeName,
            status: studentRecord.status 
        });

    } catch (err) {
        console.error("Student Login Error:", err.message);
        return res.status(500).json({ message: "Server error during login." });
    }
};