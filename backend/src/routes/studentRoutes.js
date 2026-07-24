const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authmiddleware');
const studentController = require('../controller/studentController');
const { checkRole } = require('../middleware/checkRoles');

console.log("studentRoutes.js LOADED correctly");

//1. Activate account
router.post('/activate-account', studentController.activateAccount);

router.use(verifyToken); // Apply the auth middleware to all routes in this router
router.use(checkRole('student'));

//2. Get profile
router.get('/profile', studentController.getProfile);

//3. update profile
router.put('/profile/update', studentController.updateProfile);

//4. register for drive
router.post('/register-drive/:drive_id', studentController.applyToDrive);

//5. get registered drives
router.get('/registered-drives', studentController.getRegisteredDrives);

module.exports = router;