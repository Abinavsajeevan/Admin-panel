const {check, validationResult} = require('express-validator');

const validateUser = [
    check('name')
    .notEmpty()
    .isLength({min:3, max: 15}),
    check('email')
    .isEmail(),

    check('password')
    .isLength({min: 3}),
    
    check('otp')
    .isLength({min: 6, max: 6}),
    
    (req, res, next) => {
        const errors = validationResult(req);
         if (errors.isEmpty()) {
      return res.status(400).render('register', { userExist: true, pswd: false, message: 'something wrong with length'});
    }
        next()
    }
];

module.exports = {validateUser};