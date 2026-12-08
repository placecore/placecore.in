const jwt = require('jsonwebtoken');
const supabase = require('../config/supabaseAdmin');

exports.tpoLogin = async (req, res) => {
    const { email, password } = req.body;

    try {
        // 1. Supabase Auth Check (use disposable client so shared supabaseAdmin keeps service_role)
        const authClient = supabase.createAuthClient();
        const { data, error } = await authClient.auth.signInWithPassword({
            email: email,
            password: password,
        });

        if (error) return res.status(401).json({ message: "Invalid credentials." });

        // 2. Fetch TPO data from 'tpos' table by ID or Email
        let { data: tpoRecord, error: tpoError } = await supabase
            .from('tpos')
            .select(`id, college_id, status, colleges(id, college_name, college_code)`)
            .eq('id', data.user.id)
            .maybeSingle();

        if (!tpoRecord && email) {
            const { data: altRecord } = await supabase
                .from('tpos')
                .select(`id, college_id, status, colleges(id, college_name, college_code)`)
                .eq('email', email)
                .maybeSingle();
            tpoRecord = altRecord;
        }

        // Check if record exists
        if (!tpoRecord) {
            await authClient.auth.signOut();
            return res.status(403).json({ message: "Access Denied: Not an authorized TPO." });
        }

        // Auto-Activate: If password auth succeeded, ensure status is Active in DB
        if (tpoRecord.status === 'Invited' || (tpoRecord.status || '').toLowerCase() !== 'active') {
            await supabase
                .from('tpos')
                .update({ status: 'Active' })
                .eq('id', tpoRecord.id);
            tpoRecord.status = 'Active';
        }

        const collegeName = tpoRecord.colleges?.college_name || '';
        const collegeCode = tpoRecord.colleges?.college_code || '';

        // 3. JWT Generate (Sirf tabhi jab status 'Active' ho)
        const token = jwt.sign(
            { id: data.user.id, role: 'tpo', college_id: tpoRecord.college_id, college_name: collegeName }, 
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        return res.status(200).json({ 
            token, 
            user: { 
                id: data.user.id, 
                email, 
                role: 'tpo', 
                college_id: tpoRecord.college_id,
                college_name: collegeName,
                college_code: collegeCode
            },
            college_id: tpoRecord.college_id,
            college_name: collegeName,
            status: tpoRecord.status 
        });

    } catch (err) {
        return res.status(500).json({ message: "Server error during login.", error: err.message });
    }
};