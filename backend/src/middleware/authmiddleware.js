const jwt = require('jsonwebtoken');
const supabase = require('../config/supabaseAdmin');

/**
 * Global Auth Middleware: Blocks access to routes without a valid login token,
 * and verifies that the account is active in the database on every request.
 */
const verifyToken = async (req, res, next) => {
    // 1. Extract token from the 'Authorization' header (Format: Bearer <token>)
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ 
            message: "Access Denied: No institutional token provided.",
            error: "Authentication required" 
        });
    }

    const token = authHeader.split(' ')[1];

    try {
        // 2. Verify the JWT using your secret key
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userId = decoded.id;

        // 3. Mandatory DB Check on every request: Verify user account status in database
        if (userId) {
            let [adminRes, tpoRes, studentRes] = await Promise.all([
                supabase.from('admins').select('status, role, college_id').eq('id', userId).maybeSingle(),
                supabase.from('tpos').select('status, college_id').eq('id', userId).maybeSingle(),
                supabase.from('students').select('status, college_id, approval_status').eq('id', userId).maybeSingle()
            ]);

            let userRecord = adminRes.data || tpoRes.data || studentRes.data;

            const userEmail = decoded.email || decoded.personal_email;
            if (!userRecord && userEmail) {
                const [adminByMail, tpoByMail, studentByMail] = await Promise.all([
                    supabase.from('admins').select('status, role, college_id').eq('email', userEmail).maybeSingle(),
                    supabase.from('tpos').select('status, college_id').eq('email', userEmail).maybeSingle(),
                    supabase.from('students').select('status, college_id, approval_status').eq('personal_email', userEmail).maybeSingle()
                ]);
                userRecord = adminByMail.data || tpoByMail.data || studentByMail.data;
            }

            if (!userRecord) {
                return res.status(401).json({
                    message: "Account not found or has been removed.",
                    error: "Unauthorized"
                });
            }

            const rawStatus = (userRecord.status || '').toString().toLowerCase();
            const isDeactivated = rawStatus === 'inactive' || rawStatus === 'deactivated' || rawStatus === 'suspended';

            if (isDeactivated) {
                return res.status(403).json({
                    message: "Your account has been deactivated. Please contact administrator.",
                    error: "Forbidden"
                });
            }

            req.user = {
                ...decoded,
                status: userRecord.status,
                role: userRecord.role || decoded.role,
                college_id: userRecord.college_id || decoded.college_id,
                approval_status: studentRes?.data?.approval_status || (userRecord.approval_status ? userRecord.approval_status : null)
            };
        } else {
            req.user = decoded;
        }
        
        // 4. Proceed to the next step
        next();

    } catch (err) {
        console.error("Token Verification Error:", err.message);
        return res.status(401).json({ 
            message: "Session expired or invalid. Please log in again.",
            error: "Authentication required" 
        });
    }
};

module.exports = { verifyToken };