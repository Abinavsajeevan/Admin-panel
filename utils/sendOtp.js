//HELPER FILESSSS


const NodemailerHelper = require("nodemailer-otp");

const helper = new NodemailerHelper(process.env.EMAIL_USER, process.env.EMAIL_PASS);

// it is for creating and send email function
async function sendOtpEmail(email) {
    const otp = helper.generateOtp(6);//numeric document
    
    await helper.sendEmail(
        email,
        'Your Verification OTP',
         "Use this OTP to verify your account ",
         otp
    );
 console.log("OTP generated and sent:", otp);
    return otp;
    
}

module.exports = {sendOtpEmail}