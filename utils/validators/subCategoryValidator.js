const { check, body } = require("express-validator");
const validatorMiddleware = require('../../middlewares/validatorMiddleware')
const slugify = require("slugify")


exports.getSubCategoryValidator = [

    check("id").isMongoId().withMessage("Invalid Subcategory ID Format"),
    validatorMiddleware
]

exports.createSubCategoryValidator = [

    check("name").notEmpty().withMessage("SubCategory Required")
    .isLength({ min: 2}).withMessage("SubCategory name must be at least 3 characters")
    .isLength({ max: 32}).withMessage("SubCategory name must be at most 32 characters")
    .custom((val, { req}) => {

        req.body.slug = slugify(val);
        return true;
    }),

    check("category").notEmpty().withMessage("Category Required")
    .isMongoId().withMessage("Invalid Category ID Format"),

    validatorMiddleware
]

exports.updateSubCategoryValidator = [

    check("id").isMongoId().withMessage("Invalid Subcategory ID Format"),
    body("name").custom((val, { req}) => {
        
        req.body.slug = slugify(val);
        return true;
    }),
    validatorMiddleware
]

exports.deleteSubCategoryValidator = [

    check("id").isMongoId().withMessage("Invalid Subcategory ID Format"),
    validatorMiddleware
]