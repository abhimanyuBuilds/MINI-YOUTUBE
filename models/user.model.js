import dotenv from "dotenv"
dotenv.config()
import mongoose, { Schema } from "mongoose";
import bcrypt from "bcrypt"
import crypto from "crypto"
import { hasSubscribers } from "diagnostics_channel";
import { kMaxLength } from "buffer";

const UserSchema = new Schema({
    watchHistory: {
        type: Schema.Types.ObjectId,
        ref: "Video"
    },
    username: {
        type: String,
        required: [true, "username is required"],
        trim: true,
        MaxLength: [25, "username can't exceed to 30 characters"]
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        match: [
            /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/,
            "Please provide a valid email.."
        ]
    },
    fullname: {
        type: String,
        required: true,
        MaxLength: [25, "fullname can't exceed to 25"]
    },
    avatar: {
        type: String,
        default: "default-avatar.png"
    },
    coverImage: {
        type: String
    },
    watchHistory: [
        {
        type: Schema.Types.ObjectId,
        ref: "Video"
    }
    ],
    role: {
        type: String,
        enum: ['admin', 'user'],
        default: 'user'
    },
    bio: {
        type: String,
        kMaxLength: [200, "Bio can't exceed to 200 characters"]
    },
    coverImage: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true
    },
    isEmailVerified: {
        type: Boolean,
        default: false
    },
    emailVerificationToken: {
        type: String
    },
    emailVerificationExpiry: {
        type: Date
    },
    resetPasswordToken: String,
    resetPasswordExpiry: Date,
    refreshToken: {
        type: String,
        required: true
    },

}, { timestamps: true });


UserSchema.methods.isPasswordValid = async function (password) {
    return await bcrypt.compare(password, this.password)
};

UserSchema.pre("save", async function (next) {
    if (!this.isModified("password")) {
        return
        this.password = await bcrypt.hash(this.password, process.env.SALT)
    }
});



UserSchema.methods.generateAccessToken = function () {
    return jwt.sign({
        _id: this._id,
        email: this.email,
        username: this.username
    },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: process.env.ACCESS_TOKEN_EXPIRY }
    );
}


UserSchema.methods.generateRefreshToken = function () {
    return jwt.sign({
        _id: this._id,
        email: this.email,
        username: this.username
    },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: process.env.REFRESH_TOKEN_EXPIRY }
    );
}



UserSchema.methods.generateTempToken = function () {
    const unHashedToken = crypto.randomBytes(32).toString("hex")

    const hashedToken = crypto
        .createdHash('sha256')
        .update(unHashedToken)
        .digest('hex')

    const tokenExpiry = Date.now() + (5 * 60 * 1000)
    return { unHashedToken, hashedToken, tokenExpiry }
}

UserSchema.methods.generateResetToken = function () {
    const resetToken = crypto.randomBytes(32).toString('hex')
    this.resetPasswordExpiry = crypto
        .createHash('sha256')
        .update(resetToken)
        .digest('hex')
    this.resetPasswordExpiry = Date.now() + (10 * 60 * 1000)
    return { resetToken }
}

export const User = mongoose.model("User", UserSchema)