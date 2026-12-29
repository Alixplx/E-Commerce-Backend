const Category = require("../models/categoryModel")
const factory = require("./handlersFactory")
const { v4: uuidv4} = require('uuid')
const sharp = require("sharp")
const asyncHandler = require("express-async-handler")
const { uploadSingleImage } = require("../middlewares/uploadImageMiddleware")


// Upload Single Image
exports.uploadCategoryImage = uploadSingleImage("image")

// Image Processing
exports.resizeImage = asyncHandler(async (req, res, next) => {

    const fileName = `category-${uuidv4()}-${Date.now()}.jpeg`

    if (req.file) {

        // resize an image with some options
        await sharp(req.file.buffer)
            .resize(600, 600)
            .toFormat("jpeg")
            .jpeg({ quality: 90})
            .toFile(`uploads/categories/${fileName}`)
        ;

        // Save Image into Database
        req.body.image = fileName
    }

    next()
})

/*
    @desc   Get list of Categories
    @route  GET /api/v1/Categories
    @access Public
*/
exports.getCategories = factory.getAll(Category)

/*
    @desc   Get Specific Category by ID
    @route  GET /api/v1/Categories/:id
    @access Public
*/
exports.getCategory = factory.getOne(Category)

/*
    @desc   Create Category
    @route  POST /api/v1/category
    @access Private/Admin
*/
exports.createCategory = factory.createOne(Category)

/*
    @desc   Update Specific Category
    @route  PUT /api/v1/categories/:id
    @access Private/Admin
*/
exports.updateCategory = factory.updateOne(Category)

/*
    @desc   Delete Specific Category
    @route  DELETE /api/v1/categories/:id
    @access Private/Admin
*/
exports.deleteCategory = factory.deleteOne(Category)