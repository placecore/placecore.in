const express = require('express');
// const {verifyToken}= require('../middleware/authmiddleware');
const router = express.Router();
const adminAuthController = require('../controller/adminAuthController');
const tpoAuthController = require('../controller/tpoAuthController');
const studentAuthController = require('../controller/studentAuthController');

// Vidushi's Admin Dashboard Login connects here
router.post('/admin-login', adminAuthController.adminLogin);
router.post('/tpo-login', tpoAuthController.tpoLogin);
router.post('/student-login', studentAuthController.studentLogin);

module.exports = router;