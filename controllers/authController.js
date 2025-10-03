
const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const {sendOtpEmail} = require('../utils/sendOtp')
const  Admin = require('../models/Admin')
let emails = 'abinavabi2k02@gmail.com';

// register user
const registerUser = asyncHandler( async( req, res ) => {
    const {name, email, password, confirmPassword} = req.body;
   
    if(password != confirmPassword) {
        res.status(400);
        return res.render('register', 
                { 
                    pswd: true, 
                    userExist: false,
                    message: 'Password mismatch! Please try again.',

                })
    }
    const userExists = await User.findOne({ email });
    if(userExists) {
       return res.status(400).render('register', 
            {
            userExist: true, 
            pswd: false, 
            message: 'User already exists! Please try logging in.',
            errors: []
            });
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
        return res.status(201).redirect('/login')
    }else {
        res.status(400);
    }

})

// login user 
const loginUser = asyncHandler ( async (req, res) => {
    const user = await User.findOne({email: req.body.email});

    if(user) {
        if(user.isBlocked) {
            return res.render('login', {pswd: true, userExist: false, message: '!oops you are blocked'})
        }

        //password comparing
        const result = await bcrypt.compare(req.body.password, user.password)
        // success message that contain true or false
        
        if(result) {
           
                // create jwt token
                const token = jwt.sign({userId: user._id}, process.env.JWT_SECRET_KEY, {expiresIn: '30d'});
                
                // set token in cookie
                res.cookie("token", token, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 , sameSite: 'strict'});
                res.redirect('/dashboard');

            }else {
                res.status(400).render('login', {userExist: true, pswd: false, message: `Invalid Password`})
            }

        }
})

 //FORGOTTEN  PASSWORD 
    const isEmailAndSendOtp = asyncHandler (async(req, res) => {
        const {email} = req.body;
        emails = email;
        console.log('1', emails)
       const user = await User.findOne({ email });
       if(!user){
        return res.status(404).render('forgotPassword', {message: `User dosen't exist`, userExist: false})
       }

        //    numeric otp and send the otp
       const otp = await  sendOtpEmail(email);
       console.log(typeof(otp))
       await User.findOneAndUpdate(
        { email },
        {
            otp,
            otpExpiresAt: new Date(Date.now() + 5 * 60 * 1000) //expires in 5 min
        }
       );
      

      res.status(200).redirect('/verifyOtp')
    })

    const verifyOtp = asyncHandler(async (req, res) => {
        const { otp} = req.body;
        const user =await  User.findOne({email: emails})
        console.log(user.otp, 'uu',otp)
        if(!otp) {
            return res.status(400).render('verifyOtp', {otpExist: false, message: 'please enter the otp'});
        }

        if(user.otpExpiresAt < new Date()) {
             return res.status(400).render('verifyOtp', {otpExist: false, message: 'OTP Expired'});
        }

        if(otp != user.otp) {
             return res.status(400).render('verifyOtp', {otpExist: false, message: 'Invalid otp'});
        }
        console.log((toString(otp) != user.otp))

        user.otp = null;
        user.otpExpiresAt = null;
        await user.save();

        return res.status(200).redirect('/resetPassword')
    });

    const resetPassword = asyncHandler (async (req, res) => {
        const user =await User.findOne({email: emails})
        const {password, confirmPassword} = req.body;
        console.log('ee', password, confirmPassword)
        console.log('ef' , user.password)
        if(!password || !confirmPassword) {
            return res.status(400).render('resetPassword', {success: false, message: 'please enter the password'});
        }

        if(password != confirmPassword) {
            return res.render('resetPassword', {success: true, message: 'Password Mismatch'});
        }

        const salt = bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, parseInt(salt));
        user.password = hashedPassword;
        await user.save();
        // emails = null;
        return res.status(200).redirect('/login');
    })

    // logoutuser

    const logoutUser = asyncHandler(async (req, res) => {
        res.clearCookie('token',  { httpOnly: true, sameSite: "strict" });
        
        res.redirect('/login');
    })



 

module.exports = {
    registerUser,
    loginUser,
    isEmailAndSendOtp,
    verifyOtp,
    resetPassword,
    logoutUser
   
}