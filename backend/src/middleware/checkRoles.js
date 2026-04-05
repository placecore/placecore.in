/**
 * Role-based Access Middleware
 * @param {...string} allowedRoles - List of roles permitted to access the route
 */
const checkRole = (...allowedRoles) => {
    return (req, res, next) => {
        // 1. Check if user exists (verifyToken must run first)
        if (!req.user) {
            return res.status(401).json({
                error: "Unauthorized: User information missing"
            });
        }

        // 2. Check if the user's role is in the list of allowed roles
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: `Access Denied: Required role(s): [${allowedRoles.join(', ')}]`,
                error: "Forbidden"
            });
        }

        // 3. User has the right role, proceed
        next();
    };
};

module.exports = { checkRole };