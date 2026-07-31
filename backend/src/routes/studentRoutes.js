const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authmiddleware');
const studentController = require('../controller/studentController');
const { checkRole } = require('../middleware/checkRoles');

// Middleware to check approval status
const checkApproval = (req, res, next) => {
    if (req.user.approval_status !== 'approved') {
        return res.status(403).json({ 
            message: "Your profile is pending or rejected. You cannot access this resource until TPO approves your profile.",
            approval_status: req.user.approval_status
        });
    }
    next();
};

console.log("studentRoutes.js LOADED correctly");

//1. Activate account
router.post('/activate-account', studentController.activateAccount);

router.use(verifyToken); // Apply the auth middleware to all routes in this router
router.use(checkRole('student'));

//2. Get profile
router.get('/profile', studentController.getProfile);

//3. update profile
router.put('/profile/update', studentController.updateProfile);

//4. register for drive (Frontend uses /apply/:id)
router.post('/apply/:drive_id', checkApproval, studentController.applyToDrive);
router.post('/register-drive/:drive_id', checkApproval, studentController.applyToDrive); // keeping old one just in case

//5. get registered drives (Frontend uses /applications)
router.get('/applications', checkApproval, studentController.getRegisteredDrives);
router.get('/registered-drives', checkApproval, studentController.getRegisteredDrives); // keeping old one

//6. get drives (Frontend uses /drives)
const driveController = require('../controller/driveConroller');
router.get('/drives', checkApproval, driveController.getDrives);

module.exports = router;