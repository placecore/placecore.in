const supabase = require('../config/supabaseAdmin');
const jwt = require('jsonwebtoken');

exports.studentLogin = async (req, res) => {
    const { email, password } = req.body;

    try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return res.status(401).json({ message: error.message });

        // Ensure you are using the correct column name (you used 'profile_id' here, but 'id' in previous snippets)
        const { data: studentRecord, error: studentError } = await supabase
            .from('students')
            .select('college_id')
            .eq('id', data.user.id) // Using 'id' to match your previous logic
            .single();

        // Check if record exists
        if (studentError || !studentRecord) {
            await supabase.auth.signOut(); // Clean up session
            return res.status(403).json({ message: "Access Denied: Not an authorized Student." });
        }

        // --- NEW STATUS CHECK ---
        // Agar status 'Invited' hai, toh login allow nahi karenge
        if (studentRecord.status === 'Invited') {
            await supabase.auth.signOut(); // User ko sign out kar do taaki session active na rahe
            return res.status(403).json({ 
                message: "Your account is still in 'Invited' status. Please set your password using the link sent to your email first." 
            });
        }
        // FIX: Add college_id and role to the token
        const token = jwt.sign(
            { 
                id: data.user.id, 
                role: 'student', 
                college_id: studentRecord.college_id 
            }, 
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        return res.status(200).json({ token, college_id: studentRecord.college_id, status: studentRecord.status });

    } catch (err) {
        return res.status(500).json({ message: "Server Error" });
    }
};