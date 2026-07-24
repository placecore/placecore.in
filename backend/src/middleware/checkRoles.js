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

/**
 * Granular Module Permission Middleware
 * @param {string} module - Module name (e.g., 'colleges', 'tpos', 'students')
 * @param {string} action - Required action (e.g., 'view', 'create', 'edit', 'delete')
 */
const checkModulePermission = (module, action) => {
    return (req, res, next) => {
        // 1. Check if user exists
        if (!req.user) {
            return res.status(401).json({
                error: "Unauthorized: User information missing"
            });
        }

        // 2. Super admins bypass all permission checks
        if (req.user.role === 'super_admin') {
            return next();
        }

        // 3. Check if user has permissions object
        if (!req.user.permissions || typeof req.user.permissions !== 'object') {
            return res.status(403).json({
                message: "Access Denied: No permissions found for user",
                error: "Forbidden"
            });
        }

        // 4. Check module-level permission
        const modulePermissions = req.user.permissions[module];
        
        if (!modulePermissions) {
            return res.status(403).json({
                message: `Access Denied: No access to ${module} module`,
                error: "Forbidden",
                required: { module, action }
            });
        }

        // 5. Check specific action permission
        if (!modulePermissions[action]) {
            return res.status(403).json({
                message: `Access Denied: Cannot ${action} in ${module} module`,
                error: "Forbidden",
                required: { module, action },
                userPermissions: modulePermissions
            });
        }

        // 6. Permission granted
        next();
    };
};

/**
 * Helper: Check if user has ANY access to a module (view at minimum)
 * @param {string} module - Module name
 */
const canAccessModule = (module) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: "Unauthorized" });
        }

        // Super admins can access everything
        if (req.user.role === 'super_admin') {
            return next();
        }

        // Check if module exists and has at least 'view' permission
        const modulePermissions = req.user.permissions?.[module];
        if (!modulePermissions || !modulePermissions.view) {
            return res.status(403).json({
                message: `Access Denied: No access to ${module} module`,
                error: "Forbidden"
            });
        }

        next();
    };
};

module.exports = { 
    checkRole, 
    checkModulePermission,
    canAccessModule
};