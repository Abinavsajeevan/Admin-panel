const mongoose = require('mongoose');
const { Schema } = mongoose;

const userSchema = new Schema({
    name: 
    {
        type: String,
        required: true
    },
    email: 
    {
        type: String,
        required: true
    },
    password: 
    {
        type: String, 
        required: true
    },
     isBlocked: 
    {
        type: Boolean, 
        default: false
    },
    otp: 
    {
        type: String, 
        default: null 
    },
    otpExpiresAt: 
    {
        type: Date,
        default: null
    }},
    { timestamps: true }
)

const User = mongoose.model('User', userSchema);
module.exports = User;