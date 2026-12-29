const Product = require("../models/productModel")
const factory = require("./handlersFactory")
const { v4: uuidv4} = require('uuid')
const sharp = require("sharp")
const asyncHandler = require("express-async-handler")
const { uploadMixOfImages} = require("../middlewares/uploadImageMiddleware")


exports.uploadProductImage = uploadMixOfImages([

    {
        name: "imageCover",
        maxCount: 1
    },
    {
        name: "images",
        maxCount: 5
    }
])

exports.resizeProductImages = asyncHandler( async (req, res, next) => {

    // 1- Image processing for imageCover
    if (req.files.imageCover) {

        const imageCoverFileName = `product-${uuidv4()}-${Date.now()}-cover.jpeg`

        // resize an image with some options
        await sharp(req.files.imageCover[0].buffer)
            .resize(2000, 1333)
            .toFormat("jpeg")
            .jpeg({ quality: 90})
            .toFile(`uploads/products/${imageCoverFileName}`)
        ;

        // Save Image into Database
        req.body.imageCover = imageCoverFileName
    }

    // 2- Image processing for images
    if (req.files.images) {

        req.body.images = []

        await Promise.all(req.files.images.map(async (image, index) => {

            const imageName = `product-${uuidv4()}-${Date.now()}-${index + 1}.jpeg`

            // resize an image with some options
            await sharp(image.buffer)
                .resize(2000, 1333)
                .toFormat("jpeg")
                .jpeg({ quality: 90})
                .toFile(`uploads/products/${imageName}`)
            ;

            // Save Image into Database
            req.body.images.push(imageName)
        }))        
        
        next()
    }
})

/*
    @desc   Get list of Products
    @route  GET /api/v1/Products
    @access Public
*/
exports.getProducts = factory.getAll(Product, "Products")

/*
    @desc   Get Specific Product by ID
    @route  GET /api/v1/product/:id
    @access Public
*/
exports.getProduct = factory.getOne(Product, 'reviews')


/*
    @desc   Create Product
    @route  POST /api/v1/product
    @access Private/Admin
*/
exports.createProduct = factory.createOne(Product)


/*
    @desc   Update Specific Product
    @route  PUT /api/v1/products/:id
    @access Private/Admin
*/
exports.updateProduct = factory.updateOne(Product)

/*
    @desc   Delete Specific Product
    @route  DELETE /api/v1/products/:id
    @access Private/Admin
*/
exports.deleteProduct = factory.deleteOne(Product)