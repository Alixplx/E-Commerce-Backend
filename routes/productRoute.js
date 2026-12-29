const express = require('express')
const { getProductValidator, createProductValidator, updateProductValidator, deleteProductValidator} = require('../utils/validators/productValidator')
const { getProducts, getProduct ,createProduct, updateProduct, deleteProduct, uploadProductImage, resizeProductImages} = require("../services/productService")
const authService = require("../services/authService")
const reviewRoute = require('./reviewRoute')

const router = express.Router()

// Nested Route
// POST  products/6ad66ce6ea5bdf281a49facf/reviews go to reviewRoute
// GET   products/6ad66ce6ea5bdf281a49facf/reviews go to reviewRoute
// GET   products/6ad66ce6ea5bdf281a49facf/reviews/6ad66ce6ea5bdy657f49facf go to reviewRoute
router.use("/:productId/reviews", reviewRoute)

router.route("/")
    .get(getProducts)
    .post(authService.protect, authService.allowedTo('manager', 'admin'), 
          uploadProductImage, resizeProductImages, createProductValidator, createProduct
    )

router.route("/:id")
    .get(getProductValidator, getProduct)
    .put(authService.protect, authService.allowedTo('manager', 'admin'), 
         uploadProductImage, resizeProductImages, updateProductValidator, updateProduct
    )
    .delete(authService.protect, authService.allowedTo('admin'), deleteProductValidator, deleteProduct)


module.exports = router