const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authmiddleware');
const studentController = require('../controller/studentController');
const noticeController = require('../controller/noticeController');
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

const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Multer configurations for file upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path.join(__dirname, '../../uploads');
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf' || file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only PDF and images are allowed.'));
        }
    }
});

//2. Get profile
router.get('/profile', studentController.getProfile);

//3. update profile
router.put('/profile/update', studentController.updateProfile);

//3b. Upload resume/photo
router.post('/upload', (req, res, next) => {
    upload.single('file')(req, res, (err) => {
        if (err) {
            return res.status(400).json({ message: err.message });
        }
        next();
    });
}, studentController.uploadFile);

//4. register for drive (Frontend uses /apply/:id)
router.post('/apply/:drive_id', checkApproval, studentController.applyToDrive);
router.post('/register-drive/:drive_id', checkApproval, studentController.applyToDrive); // keeping old one just in case

//5. get registered drives (Frontend uses /applications)
router.get('/applications', checkApproval, studentController.getRegisteredDrives);
router.get('/registered-drives', checkApproval, studentController.getRegisteredDrives); // keeping old one

//6. get drives (Frontend uses /drives)
const driveController = require('../controller/driveConroller');
router.get('/drives', checkApproval, driveController.getDrives);

//7. get notices for student
router.get('/notices', noticeController.getNotices);
router.get('/get-notices', noticeController.getNotices);

module.exports = router;