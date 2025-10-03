const express = require('express');
const router = express.Router();
const {registerUser, loginUser, isEmailAndSendOtp, verifyOtp, resetPassword, logoutUser} = require('../controllers/authController');
const {adminLogin, addUser, updateUser, logoutAdmin} = require('../controllers/adminController');
const {validateUser} = require('../middlewares/validateUser');
const { validateAdmin } = require('../middlewares/validateAdmin');


router.post('/register',validateUser, registerUser);
router.post('/login', loginUser);
router.post('/forgotPassword', isEmailAndSendOtp);
router.post('/verifyOtp', verifyOtp);
router.post('/resetPassword', resetPassword);
router.post('/logout', logoutUser);

// FOR ADMIN 

router.post('/admin/login', adminLogin);
router.post('/admin/user/add', validateAdmin, addUser);
router.post('/admin/user/edit/:id',validateAdmin, updateUser);

router.post('/logoutadmin', logoutAdmin);

module.exports = router;