const Review = require("../models/reviewModel")
const factory = require("./handlersFactory")


// Nested Route
// GET /api/v1/products/:productId/reviews
exports.createFilterObj = (req, res, next) => {

    let filterObject = {}
    if (req.params.productId) filterObject = { product: req.params.productId}
    req.filterObj = filterObject

    next()
}

/*
    @desc   Get list of Reviews
    @route  GET /api/v1/reviews
    @access Public
*/
exports.getReviews = factory.getAll(Review)


/*
    @desc   Get Specific Review by ID
    @route  GET /api/v1/Reviews/:id
    @access Public
*/
exports.getReview = factory.getOne(Review)


// Nested Route (Create)
exports.setProductIdAndUserIdToBody = (req, res, next) => {

    if (!req.body.product) {

        req.body.product = req.params.productId
    }

    if (!req.body.user) {

        req.body.user = req.user._id
    }

    next()
}

/*
    @desc   Create Review
    @route  POST /api/v1/Reviews
    @access Private/Protect/User
*/
exports.createReview = factory.createOne(Review)


/*
    @desc   Update Specific Review
    @route  PUT /api/v1/Reviews/:id
    @access Private/Protect/User
*/
exports.updateReview = factory.updateOne(Review)


/*
    @desc   Delete Specific Review
    @route  DELETE /api/v1/Reviews/:id
    @access Private/Protect/User-Admin-Manager
*/
exports.deleteReview = factory.deleteOne(Review)