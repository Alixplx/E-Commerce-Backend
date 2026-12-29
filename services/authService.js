const asyncHandler = require("express-async-handler");
const User = require("../models/userModel");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const ApiError = require("../utils/ApiError");
const sendEmail = require("../utils/sendEmail")
const generateToken = require("../utils/createToken")


// @desc    Sign Up
// @route   POST /api/v1/auth/signup
// @access  Public
exports.signUp = asyncHandler(async (req, res, next) => {

    // 1- Create user
    const user = await User.create({

        name: req.body.name,
        email: req.body.email,
        password: req.body.password
    })

    // 2- Generate token
    const token = generateToken(user._id)

    res.status(201).json({ data: user, token})
})


// @desc    Login
// @route   POST /api/v1/auth/login
// @access  Public
exports.login = asyncHandler(async (req, res, next) => {

    // 1- Check if email and password exist


    // 2- Check if user exists && password is correct
    const user = await User.findOne({ email: req.body.email})
    if (!user || !(await bcrypt.compare(req.body.password, user.password))) {

        return next(new ApiError("Incorrect email or password", 401))
    }

    // 3- Generate token
    const token = generateToken(user._id)

    res.status(200).json({ data: user, token})
})


// @desc    Make sure the user is logged in
// @route   GET /api/v1/auth/protect
// @access  Private
exports.protect = asyncHandler(async (req, res, next) => {

    // 1- Get token and check if it's there
    let token

    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {

        token = req.headers.authorization.split(" ")[1]
    }

    if (!token) {

        return next(new ApiError("You are not logged in! Please log in to get access to this route", 401))
    }

    // 2- Verify token (no changed, no expired)
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY)

    // 3- Check if user still exists
    const currentUser = await User.findById(decoded.userId)
    if (!currentUser) {

        return next(new ApiError("The user belonging to this token does no longer exist", 401))
    }

    // 4- Check if user changed password after token was issued
    if (currentUser.passwordChangedAt) {

        const passwordChangedTimestamp = parseInt(currentUser.passwordChangedAt.getTime() / 1000, 10)
        
        // Password changed after token created, (Error)
        if (passwordChangedTimestamp > decoded.iat) {

            return next(new ApiError("User recently changed password! Please log in again", 401))
        }
    }

    req.user = currentUser
    next()
})


// @desc    Authorization (Permission)
exports.allowedTo = (...roles) => asyncHandler(async (req, res, next) => {

    // 1- Access roles is an array ['admin', 'manager']
    // 2- Access regsitered user role

    if (!roles.includes(req.user.role)) {

        return next(new ApiError("You are not allowed to access this route", 403))
    }

    next()
})


// @desc    Forgot Password
// @route   POST /api/v1/auth/forgotPassword
// @access  Public
exports.forgotPassword = asyncHandler(async (req, res, next) => {

    // 1- Get user based on email
    const user = await User.findOne({ email: req.body.email})
    if (!user) {

        return next(new ApiError(`There is no user with this email ${req.body.email}`, 404))
    }

    // 2- If user exists, generate hash random 6 digit and save it to DB
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString()
    const hashedResetCode = crypto.createHash("sha256").update(resetCode).digest("hex")

    // Save Hashed Password to DB
    user.passwordResetCode = hashedResetCode
    // Add expiration time for the reset code (10 minutes)
    user.passwordResetExpires = Date.now() + 10 * 60 * 1000
    user.passwordResetVerified = false

    await user.save()

    // 3- Send the 6 digit to user's email
    try {

        await sendEmail({

            email: user.email,
            subject: "Your password reset code (valid for 10 min)",
            message: `Hi ${user.name}, \n We received a request to reset your password.\n
                    Your password reset code is: ${resetCode}. Please use this code to reset your password.\n
                    If you did not request a password reset, please ignore this email.
            `
        })
    } catch (err) {

        user.passwordResetCode = undefined
        user.passwordResetExpires = undefined
        user.passwordResetVerified = undefined

        await user.save()
        return next(new ApiError("There was an error sending the email. Try again later!", 500))
    }

    res.status(200).json({ status: "success", message: "Reset code sent to email!"})
})


// @desc    Verify Password Reset Code
// @route   POST /api/v1/auth/verifyResetCode
// @access  Public
exports.verifyPassResetCode = asyncHandler(async (req, res, next) => {

    // 1- Get user based on Reset Code
    const hashedResetCode = crypto.createHash("sha256").update(req.body.resetCode).digest("hex")

    const user = await User.findOne({ passwordResetCode: hashedResetCode, passwordResetExpires: { $gt: Date.now()} })

    if (!user) {

        return next(new ApiError("Reset code is invalid or has expired", 400))
    }

    // 2- If everything is ok
    user.passwordResetVerified = true
    await user.save()

    res.status(200).json({ status: "success", message: "Reset code verified!"})
})


// @desc    Reset Password
// @route   PUT /api/v1/auth/resetPassword
// @access  Public
exports.resetPassword = asyncHandler(async (req, res, next) => {
    
    // 1- Get user based on email
    const user = await User.findOne({ email: req.body.email})

    if (!user) {

        return next(new ApiError(`There is no user with this email ${req.body.email}`, 404))
    }

    // 2- Check if reset code is verified
    if (!user.passwordResetVerified) {

        return next(new ApiError("Reset code not verified!", 400))
    }

    user.password = req.body.newPassword
    user.passwordResetCode = undefined
    user.passwordResetExpires = undefined
    user.passwordResetVerified = undefined

    await user.save()

    // 3- If everything is ok, generate token
    const token = generateToken(user._id)

    res.status(200).json({ token})
})