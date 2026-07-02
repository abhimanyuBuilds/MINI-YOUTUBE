import { access } from "fs/promises"
import { User } from "../models/user.model.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import asyncHandler from "../utils/async-handler.js"
import { emailVerificationMailgenContent, forgotPasswordVerificationMailgenContent, sendMail } from "../utils/Mail.js"
import jwt from "jsonwebtoken"
import crypto from "crypto"
import { uploadOnCloudinary, deleteFromCloudinary } from "../utils/uploadCloudinary.js"
import { upload } from "../middleware/multer.middleware.js"


const generateAccessAndRefreshToken = async (userId) => {
    try {
        const user = await User.findById(userId)
        const accessToken = await user.generateAccessToken()
        const refreshToken = await user.generateRefreshToken()

        const hashRefreshToken = crypto
            .createHash("sha256")
            .update(refreshToken)
            .digest("hex")

        user.refreshToken = hashRefreshToken
        await user.save({ validateBeforeSave: false })
        return { accessToken, refreshToken }
    } catch (error) {
        console.error("Token error:", error)
        throw new ApiError(
            500,
            "Something went wrong while generating access token"
        );
    }
};


/**
 * 
 * Request for sign-up
 * @route api/v1/users/sign-up
 */
const registerUser = asyncHandler(async (req, res) => {
    let avatar = null;
    let coverImage = null;
    try {
        const { username, email, password, role } = req.body


        const existedUser = await User.findOne({
            $or: [{ email }, { username }]
        });

        if (existedUser) {
            throw new ApiError(409, "User with this email or username already exists..")
        };

        const avatarLocalPath = req.files?.avatar?.[0]?.path
        const coverLocalPath = req.files?.coverImage?.[0]?.path

        if (!avatarLocalPath) {
            throw new ApiError(404, "Avatar file not found")
        }

        // upload avatar
        try {
            avatar = await uploadOnCloudinary(avatarLocalPath)
            console.log("Avatar uploaded", avatar)
        } catch (error) {
            console.log("Error uploading avatar", error)
            throw new ApiError(500, "Failed to upload avatar.")
        }


        if (!avatar?.url) {
            throw new ApiError(500, "failed to upload avatar")
        };

        // upload coverImage
        try {
            coverImage = await uploadOnCloudinary(coverLocalPath)
            console.log("coverImage uploaded", coverImage)
        } catch (error) {
            console.log("Errr while uploading cover Image", error)
            throw new ApiError(500, "Failed to upload coverImage.")
        }

        const user = await User.create({
            username,
            avatar: avatar.url,
            coverImage: coverImage?.url || "",
            email,
            password,
            role
        });


        const { unHashedToken, hashedToken, tokenExpiry } = user.generateTempToken()

        user.emailVerificationToken = hashedToken
        user.emailVerificationExpiry = tokenExpiry

        await user.save({ validateBeforeSave: false });


        await sendMail({
            email: user.email,
            subject: "Please verify your email",
            mailgenContent: emailVerificationMailgenContent(
                user.username,
                `${req.protocol}://${req.get('host')}/api/v1/users/verify-email/${unHashedToken}`
            ),
        });

        const createdUser = await User.findById(user._id)
            .select(" -password  -refreshToken -emailVerificationToken -emailVerificationExpiry ")


        if (!createdUser) {
            throw new ApiError(400, "Something went wrong while registering user..")
        };

        return res
            .status(201)
            .json(
                new ApiResponse(201, { user: createdUser }, "User created successfully.."),
            );

    } catch (error) {
        console.log("User creation failed")

        if (avatar?.public_id) {
            await deleteFromCloudinary(avatar.public_id)
        }
        if (coverImage?.public_id) {
            await deleteFromCloudinary(coverImage.public_id)
        }
        throw new ApiError(error.statusCode || 500,
            error.message || "something went wrong while registering a user and images were deleted"
        );
    }
});

/** 
 * Request for log-In
 * @route api/v1/users/log-in
 */
const userLogin = asyncHandler(async (req, res) => {
    const { email, password } = req.body

    if (!email) {
        throw new ApiError(404, "Email required to loggedIn")
    };

    if (!password) {
        throw new ApiError(404, "Password is required to loggedIn")
    };

    const user = await User.findOne({ email });

    if (!user) {
        throw new ApiError(404, "user with this email is not registered.\n please register first..")
    };

    const isPasswordValid = await user.isPasswordValid(password)

    if (!isPasswordValid) {
        throw new ApiError(400, "Email or password is incorrect please write correct email or password to login")
    };

    const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id);


    const loggedIn = await User.findById(user._id)
        .select("-password  -refreshToken -emailVerificationToken -emailVerificationExpiry -email -isEmailVerified -role -createdAt -updatedAt -avatar -url -localPath -__v")

    const options = {
        httpOnly: true,
        secure: true,
        sameSite: "Strict"
    };

    return res
        .status(201)
        .cookie('accessToken', accessToken, options)
        .cookie('refreshToken', refreshToken, options)
        .json(
            new ApiResponse(
                201,
                {
                    user: loggedIn,
                    accessToken,
                    refreshToken
                },
                "LogIn Successfully"
            ),
        );
});

/**
 * Request refreshToken rotation
 * @route api/v1/users/refresh-token
 */
const refreshToken = asyncHandler(async (req, res) => {
    const incommingRefreshToken = req.cookies.refreshToken ||
        req.body.refreshToken

    if (!incommingRefreshToken) {
        throw new ApiError(401, "Refresh Token missing")
    };

    let decoded;
    try {
        decoded = jwt.verify(
            incommingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        );
    } catch (error) {
        throw new ApiError(401, "Refresh Token expired")
    }


    const user = await User.findById(decode._id);



    if (!user) {
        throw new ApiError(404, "User not found")
    };

    const HashedIncomingRefreshToken = crypto
        .createHash("sha256")
        .update(incommingRefreshToken)
        .digest('hex')


    if (user.refreshToken !== HashedIncomingRefreshToken) {
        throw new ApiError(401, "Invalid Refresh Token..")
    };

    const accessToken = user.generateAccessToken()
    const refreshToken = user.generateRefreshToken()



    const hashedTokenRefresh = crypto
        .createHash("sha256")
        .update(refreshToken)
        .digest('hex')


    user.refreshToken = hashedTokenRefresh



    await user.save({ validateBeforeSave: false })


    const options = {
        httpOnly: true,
        secure: true
    };



    return res
        .cookie('accessToken', accessToken, options)
        .cookie('refreshToken', refreshToken, options)
        .json(new ApiResponse(200, {
            accessToken,
            refreshToken
        }

        ));

});

/**
 * Request for log-out
 * @route api/v1/users/log-out 
 */
const logOutUser = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(
        req.body._id,
        {
            $set: {
                refreshToken: null,
            },
        },
        {
            new: true
        },
    )
    const options = {
        httpOnly: true,
        secure: true,
        sameSite: "Strict"
    };

    return res
        .status(201)
        .clearCookie('accessToken', options)
        .clearCookie('refreshToken', options)
        .json(
            new ApiResponse(201, {}, "User log-out successfully"),
        );
});

/**
 * Request for verify email
 * @route api/v1/users/verify-email
 */
const verifyEmail = asyncHandler(async (req, res) => {
    const { VerificationToken } = req.params

    if (!emailVerificationToken) {
        throw new ApiError(400, "Email verification token is missing..")
    };

    const hashedVerificationToken = crypto
        .createHash("sha256")
        .update(VerificationToken)
        .digest('hex')

    const user = await findOne({
        emailVerificationToken: hashedVerificationToken,
        emailVerificationExpiry: { $gt: Date.now() },
    });

    if (!user) {
        throw new ApiError(404, "Token is invalid or expired")
    };

    user.emailVerificationExpiry = undefined
    user.emailVerificationExpiry = undefined


    user.isEmailVerified = true

    await user.save({ validateBeforeSave: false })

    return res
        .status(200)
        .json(new ApiResponse(200,
            { isEmailVerified: true },
            "Email Verified"
        )
        )
});

/**
 * Request for get all user
 * @route api/v1/users/get-users
 */

const getCurrentUsers = asyncHandler(async (req, res) => {
    return res
        .status(200)
        .json(new ApiResponse(200, req.user, "current user fetched successfully"))
});

/**
 *  Request for changing the password
 * @route api/v1/users/change-password
 */
const changeUserPassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user?._id)
    const isPasswordCorrect = await User.isPasswordValid(currentPassword)

    if (!isPasswordCorrect) {
        throw new ApiError(404, "Invalid current password")
    };

    user.password = newPassword
    await user.save({ validateBeforeSave: false })

    return res
        .status(201)
        .json(new ApiResponse(201, {}, "Password change successfully"));
});


/** 
*
*Request Update profile 
 @route api/v1/users/update-profile
*/
const updateAccountDetail = asyncHandler(async (req, res) => {
    const { username, email, bio } = req.body

    if (!username && !email && !bio) {
        throw new ApiError(404, "All field are required")
    }

    const user = await User.findByIdAndUpdate(req.user._id, {
        $set: {
            username,
            email,
            bio
        }
    },
        {
            new: true
        }
    ).select("-password")



    return res
        .status(201)
        .json(new ApiResponse(
            201, { user }
            , "Account details updated successfully"));
})

/**
 * Request for forgotPassword
 * @route api/v1/users/forgot-password
 */
const forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body

    const user = await User.findById({ email })

    if (!user) {
        throw new ApiError(404, "User not found..")
    };

    // Generate reset token

    const resetToken = user.generateResetToken()
    await user.save({ validateBeforeSave: false })
    // sending resetToken(hashedToken) via email

    await sendMail({
        email: user.email,
        subject: "Forgot Password request received",
        mailgenContent: forgotPasswordVerificationMailgenContent(user.username,
            `${req.protocol}://${req.get('host')}/api/v1/users/forgot-password/${resetToken}`

        )
    });
    return res
        .status(200)
        .json(new ApiResponse(200,
            {}, "Password reset email sent successfully"
        ));
});

/**
 * Request for reset Password
 * @route api/v1/users/reset-password/:token
 */
const resetPassword = asyncHandler(async (req, res) => {
    const { token } = req.params
    const { password } = req.body

    const user = await User.findOne({
        resetPasswordToken: crypto.createHash("sha256").update(token).digest('hex'),
        resetPasswordExpiry: { $gt: Date.now() },
    });

    if (!user) {
        throw new ApiError(404, "User not found")
    };

    user.password = password
    user.resetPasswordToken = undefined
    user.resetPasswordExpiry = undefined

    await user.save()


    return res
        .status(200)
        .json(new ApiResponse(200, {}, "Password reset successfully"));
});



const deleteUserAccount = asyncHandler(async (req, res) => {
    const user = await User.findById(req._id)

    if (user.avatar && user.avatar !== "default-avatar.png") {
        await deleteFromCloudinary(user.avatar);
    };

    const deleteUser = await User.findByIdAndDelete(req._id)

});


export {
    registerUser, userLogin,
    refreshToken, logOutUser,
    getCurrentUsers, verifyEmail,
    changeUserPassword, updateAccountDetail,
    forgotPassword, deleteUserAccount



}