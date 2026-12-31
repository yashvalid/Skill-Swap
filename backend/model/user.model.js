const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
    fullname : {
        firstname : {
            type : String,
            required : true,
        },
        lastname : {
            type : String
        }
    },
    email : {
        type : String,
        required : true,
        unique : true,
        lowercase : true,
    },
    password : {
        type : String,
        required : true,
        select : false,
    },
    socketId : {
        type : String
    },
    skillsOffered : {
        type : [String],
        default : []
    },
    skillsNeeded : {
        type : [String],
        default : []
    },
    location : {
        type : String,
    },
    role : {
        type : String,
        required : true
    },
    bio : {
        type : String,
        required : true
    },
    credits: {
        type: Number,
        default: 3
    },
    ratings: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
        rating: { type: Number, required: true },
        review: { type: String }
    }],
    averageRating: {
        type: Number,
        default: 0
    },
    totalRatings: {
        type: Number,
        default: 0
    },
    privacyPolicyAccepted: {
        type: Boolean,
        default: false
    },
    privacyPolicyAcceptedAt: {
        type: Date,
        default: null
    },
    privacyPolicyVersion: {
        type: String,
        default: '1.0'
    },
    publicKey: {
        type: String,
        default: null
    },
    encryptedKeyBackup: {
        type: String,
        default: null,
        select: false
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    avatar: {
        style: {
            type: String,
            default: 'avataaars'
        },
        seed: {
            type: String,
            default: ''
        },
        backgroundColor: {
            type: String,
            default: ''
        }
    },
    profilePicture: {
        type: String,
        default: ''
    },
});

userSchema.set('toJSON', {
    transform: (_doc, ret) => {
        delete ret.password;
        delete ret.__v;
        return ret;
    }
});

userSchema.methods.generateToken = function() {
    const token = jwt.sign({ _id : this._id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });
    return token;
};

userSchema.methods.comparePass = async function(password){
    return await bcrypt.compare(password, this.password);
};

userSchema.statics.hashPass = async function(password){
    return await bcrypt.hash(password, 10);
};

const User = mongoose.model('user', userSchema);

module.exports = User;
