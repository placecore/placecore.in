const jwt = require('jsonwebtoken');
const supabase = require('../config/supabaseAdmin');

exports.tpoLogin = async (req, res) => {
    const { email, password } = req.body;

    try {
        // 1. Supabase Auth Check
        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: password,
        });

        if (error) return res.status(401).json({ message: "Invalid credentials." });

        // 2. Fetch TPO data from 'tpos' table
        const { data: tpoRecord, error: tpoError } = await supabase
            .from('tpos')
            .select(`college_id, status`)
            .eq('id', data.user.id)
            .single();

        // Check if record exists
        if (tpoError || !tpoRecord) {
            await supabase.auth.signOut(); // Clean up session
            return res.status(403).json({ message: "Access Denied: Not an authorized TPO." });
        }

        // --- NEW STATUS CHECK ---
        // Agar status 'Invited' hai, toh login allow nahi karenge
        if (tpoRecord.status === 'Invited') {
            await supabase.auth.signOut(); // User ko sign out kar do taaki session active na rahe
            return res.status(403).json({ 
                message: "Your account is still in 'Invited' status. Please set your password using the link sent to your email first." 
            });
        }
        // ------------------------

        // 3. JWT Generate (Sirf tabhi jab status 'Active' ho)
        const token = jwt.sign(
            { id: data.user.id, role: 'tpo', college_id: tpoRecord.college_id }, 
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        return res.status(200).json({ 
            token, 
            user: { id: data.user.id, email, role: 'tpo', college_id: tpoRecord.college_id },
            college_id: tpoRecord.college_id,
            status: tpoRecord.status 
        });

    } catch (err) {
        return res.status(500).json({ message: "Server error during login.", error: err.message });
    }
};