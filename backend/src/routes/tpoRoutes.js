const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = multer({ dest: 'uploads/' }); // Temporary folder for CSVs

const { verifyToken } = require('../middleware/authmiddleware');
const { checkRole } = require('../middleware/checkRoles');
const tpoController = require('../controller/tpoController');
const driveController = require('../controller/driveConroller');
const noticeController = require('../controller/noticeController');

console.log("tpoRoutes.js LOADED correctly");

// 1. Activate account
router.post('/activate-account', tpoController.activateAccount);

router.use(verifyToken);
router.use(checkRole('tpo'));

// 2. Get All students
router.get('/get-students', tpoController.getStudents);

// 3. Add New student
router.post('/add-student', tpoController.addStudent);

// 4. Delete student
router.delete('/delete-student/:id', tpoController.deleteStudent);

// 4b. Approve Student Profile
router.put('/students/:id/approve', tpoController.approveStudent);

// 4c. Reject Student Profile
router.put('/students/:id/reject', tpoController.rejectStudent);

//5. Get Drives
router.get('/get-drives', driveController.getDrives);

//6. Add Drive
router.post('/add-drive', driveController.addDrive);

//6b. Update Drive
router.put('/update-drive/:id', driveController.updateDrive);

//7. Delete Drive
router.delete('/delete-drive/:id', driveController.deleteDrive);

//8. Bulk Upload Route
router.post('/bulk-upload-students', upload.single('file'), tpoController.bulkUploadStudents);

//9. create notice and update notice
router.post('/create-notice', noticeController.createNotice);

//10. get notices
router.get('/get-notices', noticeController.getNotices);

//11. delete notice
router.delete('/delete-notice/:id', noticeController.deleteNotice);

//12. get profile
router.get('/profile', tpoController.getTPOProfile);

//13. update profile
router.put('/edit-profile', tpoController.updateTPOProfile);

//14. get applied students for a drive
router.get('/drive-applicants/:drive_id', driveController.getDriveApplicants);

//15. get all applications for TPO's college
router.get('/applications', tpoController.getCollegeApplications);

//16. update application status
router.patch('/update-application-status', driveController.updateApplicationStatus);

module.exports = router;


//add student,get student,delete student,add drive,view drive,delete drive