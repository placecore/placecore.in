const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authmiddleware');
const adminController = require('../controller/adminController');
const { checkRole, checkModulePermission } = require('../middleware/checkRoles');

console.log("AdminRoutes.js LOADED correctly");

// Apply auth middleware to all routes
router.use(verifyToken);

// Allow super_admin, college_admin, and sub_admin roles
router.use(checkRole('super_admin', 'college_admin', 'sub_admin'));

// ===== TPO ROUTES =====

// 1. Get All TPOs (Requires 'view' permission for 'tpos' module)
router.get('/get-tpos', checkModulePermission('tpos', 'view'), adminController.getTPOs);

// 2. Add New TPO (Requires 'create' permission for 'tpos' module)
router.post('/add-tpo', checkModulePermission('tpos', 'create'), adminController.addTPO);

// 3. Delete / Disable TPO (Requires 'delete' permission for 'tpos' module)
router.delete('/delete-tpo/:id', checkModulePermission('tpos', 'delete'), adminController.deleteTPO);
router.put('/tpos/:id/status', checkModulePermission('tpos', 'edit'), adminController.toggleTPOStatus);

// ===== COLLEGE ROUTES =====

// 4. GET ALL COLLEGES (Requires 'view' permission for 'colleges' module)
router.get('/get-college', checkModulePermission('colleges', 'view'), adminController.getColleges);

// 5. ADD A NEW COLLEGE (Requires 'create' permission for 'colleges' module)
router.post('/add-college', checkModulePermission('colleges', 'create'), adminController.addCollege);

// 6. DELETE / DISABLE A COLLEGE (Requires 'delete' permission for 'colleges' module)
router.delete('/delete-college/:id', checkModulePermission('colleges', 'delete'), adminController.deleteCollege);
router.put('/colleges/:id/status', checkModulePermission('colleges', 'edit'), adminController.toggleCollegeStatus);

// 7. GET DASHBOARD STATS (Aggregated Colleges, TPOs, Students)
router.get('/dashboard-stats', checkModulePermission('colleges', 'view'), adminController.getDashboardStats);

// 8. GET ALL STUDENTS (Requires 'view' permission for 'students' module)
router.get('/get-students', checkModulePermission('students', 'view'), adminController.getStudents);

// 9. GET ALL DRIVES FOR ADMIN
router.get('/get-drives', checkModulePermission('colleges', 'view'), adminController.getAllDrives);

module.exports = router;