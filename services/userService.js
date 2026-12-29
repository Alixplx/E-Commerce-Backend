const User = require("../models/userModel")
const factory = require("./handlersFactory")
const { v4: uuidv4} = require('uuid')
const sharp = require("sharp")
const asyncHandler = require("express-async-handler")
const { uploadSingleImage } = require("../middlewares/uploadImageMiddleware")
const ApiError = require("../utils/ApiError")
const bcrypt = require("bcryptjs")
const generateToken = require("../utils/createToken")


// Upload Single Image
exports.uploadUserImage = uploadSingleImage("profileImg")

// Image Processing
exports.resizeImage = asyncHandler(async (req, res, next) => {

    const fileName = `user-${uuidv4()}-${Date.now()}.jpeg`

    if (req.file) {

        // resize an image with some options
        await sharp(req.file.buffer)
            .resize(600, 600)
            .toFormat("jpeg")
            .jpeg({ quality: 90})
            .toFile(`uploads/users/${fileName}`)
        ;
    
        // Save Image into Database
        req.body.profileImg = fileName
    }

    next()
})

// @desc   Get list of Users
// @route  GET /api/v1/Users
// @access private
exports.getUsers = factory.getAll(User)


// @desc   Get Specific Users by ID
// @route  GET /api/v1/Users/:id
// @access private
exports.getUser= factory.getOne(User)


// @desc   Create User
// @route  POST /api/v1/Users
// @access Private/Admin
exports.createUser = factory.createOne(User)

// @desc   Update Specific User
// @route  PUT /api/v1/Users/:id
// @access Private/Admin
exports.updateUser = asyncHandler(async (req, res, next) => {

    const document = await User.findByIdAndUpdate(req.params.id,
        {
            name: req.body.name,
            slug: req.body.slug,
            phone: req.body.phone,
            email: req.body.email,
            profileImg: req.body.profileImg,
            role: req.body.role
        },
        { new: true})
    ;

    if (!document) {

        return next(new ApiError(`No document for this id ${req.params.id}`, 404))
    }

    res.status(200).json({ data: document})
})


exports.changeUserPassword = asyncHandler(async (req, res, next) => {

    const document = await User.findByIdAndUpdate(req.params.id,
        {
            password: await bcrypt.hash(req.body.password, 12),
            passwordChangedAt: Date.now()
        },
        { 
            new: true
        }
    );

    if (!document) {

        return next(new ApiError(`No document for this id ${req.params.id}`, 404))
    }

    res.status(200).json({ data: document})
})


// @desc   Delete Specific User
// @route  DELETE /api/v1/Users/:id
// @access Private/Admin
exports.deleteUser = factory.deleteOne(User)


// @desc   Get Logged User Data
// @route  GET /api/v1/users/getMe
// @access Private
exports.getLoggedUserData = asyncHandler(async (req, res, next) => {

    req.params.id = req.user._id
    next()
})


// @desc   Update Logged User Data
// @route  PUT /api/v1/users/changeMyPassword
// @access Private
exports.updateLoggedUserPassword = asyncHandler(async (req, res, next) => {

    // 1- Update user password based on user payload
    const user = await User.findByIdAndUpdate(req.user._id,
        {
            password: await bcrypt.hash(req.body.password, 12),
            passwordChangedAt: Date.now()
        },
        { 
            new: true
        }
    )

    // 2- Generate token
    const token = generateToken(user._id)

    res.status(200).json({ data: user, token})
})


// @desc   Update Logged User Data (Without Password, role)
// @route  PUT /api/v1/users/updateMe
// @access Private
exports.updateLoggedUserData = asyncHandler(async (req, res, next) => {

    const updatedUser = await User.findByIdAndUpdate(req.user._id, 
        {
            name: req.body.name,
            email: req.body.email,
            phone: req.body.phone
        },
        {
            new : true
        }
    )

    res.status(200).json({ data: updatedUser})
})


// @desc   Deactivate Logged User
// @route  Delete /api/v1/users/deleteMe
// @access Private
exports.deleteLoggedUserData = asyncHandler(async (req, res, next) => {

    await User.findByIdAndUpdate(req.user._id, {active: false})

    res.status(204).json({ status: "success"})
})