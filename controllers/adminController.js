
const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const {sendOtpEmail} = require('../utils/sendOtp')
const  Admin = require('../models/Admin')

 const adminLogin = asyncHandler(async(req, res) => {
        const { userName, password} = req.body;
        const admin =await Admin.findOne({userName});
        // console.log(admin)
       
        if(!userName || !password) {
            return res.status(400).render('adminLogin', {pswd: false, userExist: true, message: 'please enter the fields'})
        }
 
        if(!admin) {
            return res.status(400).render('adminLogin', {pswd: false, userExist: true, message: 'User not Exists'})
        }
// console.log(userName, admin.userName)
        if(userName != admin.userName || password != admin.password) {
            return res.status(400).render('adminLogin', {pswd: true, userExist: false, message: 'incorrct username or password'});
        }

        // create jwt token
        const token = jwt.sign({adminId: admin._id}, process.env.JWT_SECRET_KEY, {expiresIn: '30d'});

        // token in cookie
        res.cookie("adminToken", token, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });
        res.redirect('/admindashboard');

    })

    const displayUser = asyncHandler(async(req, res) => {
      
        const user =await User.find().select('-password');
        console.log(user);
        res.render('adminDash' ,{user})
    })

    const addUser = asyncHandler(async(req, res) => {
        const {name, email, password} = req.body;
        const exists = await User.findOne({email});
        if(!name || !email || !password) {
            return res.render('adminUserForm', {userExist: false, pswd: true, message: 'all field are required'});
        }

        if(exists) {
            return res.render('adminUserForm', {userExist: false, pswd: true, message: 'user already exist'})
        }

         // create hashpassword
    const salt = bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, parseInt(salt));

    //create user
    const user = await User.create({
        name,
        email,
        password: hashedPassword
    })

    if(user) {
        return res.status(201).redirect('/admindashboard')
    }else {
        res.status(400);
    }
    });

    // user to see the edit form
    const editUser = asyncHandler (async (req, res) => {
        const id = req.params.id
        const user =await User.findById(id).select("name email");
        console.log(user)
        res.render('adminUpdateForm', {user, message:null, val: false})
    })

    const updateUser = asyncHandler(async (req, res) => {
        const {name, email, password} = req.body;
        const id = req.params.id;
        if(!name || !email) {
            return res.render('adminUpdateForm',{message: 'must enter name and email', val: true})
        }

        if(password) {
        // create hashpassword
            const salt = bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, parseInt(salt));

            //create user
             await User.findByIdAndUpdate(id, {name,  email, password: hashedPassword})
        }else {
            await User.findByIdAndUpdate(id, {name,  email})
            
        }
        res.redirect('/admindashboard');
    })

    const blockUser = asyncHandler (async(req, res) => {
        const id = req.params.id;
        const user = await User.findById(id);
         if (!user) {
        return res.status(404).render("admindashboard");
    }
    user.isBlocked = !user.isBlocked;
    await user.save();

    res.redirect('/admindashboard')

    })

    const deleteUser = asyncHandler(async(req, res) => {
        const id = req.params.id;
        await User.findByIdAndDelete(id);
        user = await User.find();
        res.render('adminDash', {user});
    })

    const logoutAdmin = asyncHandler(async (req, res) => {
            res.clearCookie('adminToken');
            res.redirect('/admin/login');
        })

    module.exports = {
         adminLogin,
        displayUser,
        addUser,
        editUser,
        updateUser,
        blockUser,
        deleteUser,
        logoutAdmin
    }