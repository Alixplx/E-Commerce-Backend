const Coupon = require("../models/couponModel")
const factory = require("./handlersFactory")


/*
    @desc   Get list of Coupons
    @route  GET /api/v1/coupons
    @access Private/Admin-Manager
*/
exports.getCoupons = factory.getAll(Coupon)

/*
    @desc   Get Specific Coupon by ID
    @route  GET /api/v1/Coupon/:id
    @access Private/Admin-Manager
*/
exports.getCoupon = factory.getOne(Coupon)


/*
    @desc   Create Coupon
    @route  POST /api/v1/Coupon
    @access Private/Admin-Manager
*/
exports.createCoupon = factory.createOne(Coupon)

/*
    @desc   Update Specific Coupon
    @route  PUT /api/v1/Coupon/:id
    @access Private/Admin-Manager
*/
exports.updateCoupon = factory.updateOne(Coupon)

/*
    @desc   Delete Specific Coupon
    @route  DELETE /api/v1/Coupon/:id
    @access Private/Admin-Manager
*/
exports.deleteCoupon = factory.deleteOne(Coupon)