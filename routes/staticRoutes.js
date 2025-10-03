const express = require('express');
const router = express.Router();
const verifyUser = require('../middlewares/authMiddleware');
const { validate } = require('../models/User');
const { displayUser, editUser, blockUser, deleteUser } = require('../controllers/adminController');
const verifyAdmin = require('../middlewares/admin');


router.get('/', (req, res) => {
    res.render('main');
})

router.get('/register', (req, res) => {
    res.render('register', { userExist: false, pswd: false, message: null});
  
})

router.get('/login', (req, res) => {
    res.render('login', {pswd: true, userExist: true, message: null});
})

router.get('/dashboard',verifyUser, (req, res) => {
    
    res.render('dashboard', {user: req.user.name});
    // logout

})

router.get('/forgotPassword', (req, res) => {
    res.render('forgotPassword', {userExist: true, message: null});
})

router.get('/verifyOtp', (req, res) => {
    res.render('verifyOtp', {otpExist: true, message: null});
})

router.get('/resetPassword', (req, res) => {
    res.render('resetPassword', {success: true, message: null})
})

// ADMIN ROUTES

router.get('/admin/login', (req, res) => {
    res.render('adminLogin', {pswd: true, userExist: true, message: null})
})

router.get('/admindashboard',verifyAdmin, displayUser);

router.get('/admin/user/add', (req, res) => {
    res.render('adminUserForm', {userExist: true, pswd: true, message:null})
});
router.get('/admin/user/edit/:id', editUser);
router.get('/admin/user/block/:id', blockUser);
router.get('/admin/user/delete/:id', deleteUser);


module.exports = router