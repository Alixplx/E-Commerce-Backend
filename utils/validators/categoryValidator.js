const { check, body } = require("express-validator");
const validatorMiddleware = require('../../middlewares/validatorMiddleware')
const slugify = require("slugify")


exports.getCategoryValidator = [

    check("id").isMongoId().withMessage("Invalid category ID Format"),
    validatorMiddleware
]

exports.createCategoryValidator = [

    check("name").notEmpty().withMessage("Category Required")
    .isLength({ min: 3}).withMessage("Category name must be at least 3 characters")
    .isLength({ max: 32}).withMessage("Category name must be at most 32 characters")
    .custom((val, { req}) => {

        req.body.slug = slugify(val);
        return true;
    }),
    
    validatorMiddleware
]

exports.updateCategoryValidator = [

    check("id").isMongoId().withMessage("Invalid category ID Format"),
    body("name").optional().custom((val, { req}) => {
        
        req.body.slug = slugify(val);
        return true;
    }),
    validatorMiddleware
]

exports.deleteCategoryValidator = [

    check("id").isMongoId().withMessage("Invalid category ID Format"),
    validatorMiddleware
]