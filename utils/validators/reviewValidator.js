const { check, body } = require("express-validator");
const validatorMiddleware = require('../../middlewares/validatorMiddleware')
const Review = require("../../models/reviewModel")


exports.createReviewValidator = [

    check("title").optional(),
    check("ratings").notEmpty().withMessage("Ratings is required")
                    .isFloat({ min: 1, max: 5 }).withMessage("Ratings must be between 1 and 5"),
    check("user").isMongoId().withMessage("Invalid User ID Format"),
    check("product").isMongoId().withMessage("Invalid Product ID Format")
    .custom((val, { req}) => 
        // Check if logged in user created review before
        Review.findOne({ user: req.user._id, product: req.body.product}).then((review) => {

            if (review) {

                return Promise.reject(new Error("You have already reviewed this product"))
            }
        })
    ),

    validatorMiddleware
]

exports.getReviewValidator = [

    check("id").isMongoId().withMessage("Invalid Review ID Format"),

    validatorMiddleware
]

exports.updateReviewValidator = [

    check("id").isMongoId().withMessage("Invalid Review ID Format").custom((val, { req}) =>
        
        // Check review owner before update
        Review.findById(val).then((review) => {

            if (!review) {

                return Promise.reject(new Error(`There is no review with this ${val} ID`))
            }

            if (review.user._id.toString() !== req.user._id.toString()) {

                return Promise.reject(new Error("You are not allowed to perform this action"))
            }
        })
    ),

    validatorMiddleware
]

exports.deleteReviewValidator = [

    check("id").isMongoId().withMessage("Invalid Review ID Format").custom((val, { req}) => {
        
        // Check review owner before update
        if (req.user.role === "user") {

            return Review.findById(val).then((review) => {

                if (!review) {

                    return Promise.reject(new Error(`There is no review with this ${val} ID`))
                }

                if (review.user._id.toString() !== req.user._id.toString()) {

                    return Promise.reject(new Error("You are not allowed to perform this action"))
                }
            })
        }

        return true
    }),

    validatorMiddleware
]