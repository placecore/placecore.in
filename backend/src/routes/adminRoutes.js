const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authmiddleware');
const adminController = require('../controller/adminController');
const { checkRole } = require('../middleware/checkRoles');

console.log("AdminRoutes.js LOADED correctly");

router.use(verifyToken); // Apply the auth middleware to all routes in this router
router.use(checkRole('admin'));

// 1. Get All TPOs
router.get('/get-tpos', adminController.getTPOs);

// 2. Add New TPO
router.post('/add-tpo', adminController.addTPO);

// 3. Delete TPO
router.delete('/delete-tpo/:id', adminController.deleteTPO);

// 4. GET ALL COLLEGES
router.get('/get-college', adminController.getColleges);

// 5. ADD A NEW COLLEGE
router.post('/add-college', adminController.addCollege);

// 6. DELETE A COLLEGE
router.delete('/delete-college/:id', adminController.deleteCollege);

module.exports = router;