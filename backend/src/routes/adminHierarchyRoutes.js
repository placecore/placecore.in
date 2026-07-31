const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authmiddleware');
const { checkRole, checkModulePermission } = require('../middleware/checkRoles');
const adminHierarchyController = require('../controller/adminHierarchyController');

// =====================================================
// Admin Hierarchy Routes
// Base path: /api/admin-hierarchy
// =====================================================

// Apply auth middleware to all routes
router.use(verifyToken);

// Only super_admin and college_admin roles can access these routes
router.use(checkRole('super_admin', 'college_admin'));

// GET /api/admin-hierarchy/stats
// Super Admin: all stats | College Admin: own college stats
router.get(
    '/stats',
    checkModulePermission('admin_hierarchy', 'view'),
    adminHierarchyController.getAdminStats
);

// GET /api/admin-hierarchy/me
// Get current logged-in user's profile and permissions
router.get(
    '/me',
    adminHierarchyController.getCurrentUserProfile
);

// GET /api/admin-hierarchy/admins
// List all admins (filtered by hierarchy role)
router.get(
    '/admins',
    checkModulePermission('admin_hierarchy', 'view'),
    adminHierarchyController.getAdmins
);

// GET /api/admin-hierarchy/admins/:id
// Get single admin details
router.get(
    '/admins/:id',
    checkModulePermission('admin_hierarchy', 'view'),
    adminHierarchyController.getAdminById
);

// POST /api/admin-hierarchy/admins
// Create new admin (college_admin or sub_admin)
router.post(
    '/admins',
    checkModulePermission('admin_hierarchy', 'create'),
    adminHierarchyController.createAdmin
);

// PUT /api/admin-hierarchy/admins/:id
// Update admin details and permissions
router.put(
    '/admins/:id',
    checkModulePermission('admin_hierarchy', 'edit'),
    adminHierarchyController.updateAdmin
);

// DELETE /api/admin-hierarchy/admins/:id
// Delete admin account (DB + Auth)
router.delete(
    '/admins/:id',
    checkModulePermission('admin_hierarchy', 'delete'),
    adminHierarchyController.deleteAdmin
);

// POST /api/admin-hierarchy/admins/:id/resend-invite
// Resend activation email link manually
router.post(
    '/admins/:id/resend-invite',
    checkModulePermission('admin_hierarchy', 'create'),
    adminHierarchyController.resendAdminInvite
);

module.exports = router;
