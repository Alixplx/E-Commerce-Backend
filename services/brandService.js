const Brand = require("../models/brandModel")
const factory = require("./handlersFactory")
const { v4: uuidv4} = require('uuid')
const sharp = require("sharp")
const asyncHandler = require("express-async-handler")
const { uploadSingleImage } = require("../middlewares/uploadImageMiddleware")


// Upload Single Image
exports.uploadBrandImage = uploadSingleImage("image")

// Image Processing
exports.resizeImage = asyncHandler(async (req, res, next) => {

    const fileName = `brand-${uuidv4()}-${Date.now()}.jpeg`

    // resize an image with some options
    await sharp(req.file.buffer)
        .resize(600, 600)
        .toFormat("jpeg")
        .jpeg({ quality: 90})
        .toFile(`uploads/brands/${fileName}`)
    ;

    // Save Image into Database
    req.body.image = fileName

    next()
})

/*
    @desc   Get list of Brands
    @route  GET /api/v1/Brands
    @access Public
*/
exports.getBrands = factory.getAll(Brand)

/*
    @desc   Get Specific Brands by ID
    @route  GET /api/v1/Brands/:id
    @access Public
*/
exports.getBrand = factory.getOne(Brand)


/*
    @desc   Create Brand
    @route  POST /api/v1/Brands
    @access Private/Admin
*/
exports.createBrand = factory.createOne(Brand)

/*
    @desc   Update Specific Brand
    @route  PUT /api/v1/Brands/:id
    @access Private/Admin
*/
exports.updateBrand = factory.updateOne(Brand)

/*
    @desc   Delete Specific Brand
    @route  DELETE /api/v1/Brands/:id
    @access Private/Admin
*/
exports.deleteBrand = factory.deleteOne(Brand)