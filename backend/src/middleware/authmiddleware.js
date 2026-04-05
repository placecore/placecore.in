const jwt = require('jsonwebtoken');

/**
 * Global Auth Middleware: Blocks access to routes without a valid login token.
 */
const verifyToken = (req, res, next) => {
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

        // 3. Attach decoded user info (id, role, college_id) to the request object
        // This allows controllers to know exactly who is performing the action.
        req.user = decoded;
        
        // 4. Proceed to the next step (the controller)
        next();

    } catch (err) {
        console.error("Token Verification Error:", err.message);
        return res.status(403).json({ 
            message: "Session expired or invalid. Please log in again.",
            error: "Forbidden access" 
        });
    }
};

module.exports = { verifyToken };