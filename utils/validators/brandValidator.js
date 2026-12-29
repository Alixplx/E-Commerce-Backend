const { check, body } = require("express-validator");
const validatorMiddleware = require('../../middlewares/validatorMiddleware')
const slugify = require("slugify")


exports.getBrandValidator = [

    check("id").isMongoId().withMessage("Invalid brand ID Format"),
    validatorMiddleware
]

exports.createBrandValidator = [

    check("name").notEmpty().withMessage("Brand Required")
    .isLength({ min: 3}).withMessage("Brand name must be at least 3 characters")
    .isLength({ max: 32}).withMessage("Brand name must be at most 32 characters")
    .custom((val, { req}) => {

        req.body.slug = slugify(val);
        return true;
    }),
    
    validatorMiddleware
]

exports.updateBrandValidator = [

    check("id").isMongoId().withMessage("Invalid brand ID Format"),
    body("name").optional().custom((val, { req}) => {

        req.body.slug = slugify(val);
        return true;
    }),
    validatorMiddleware
]

exports.deleteBrandValidator = [

    check("id").isMongoId().withMessage("Invalid brand ID Format"),
    validatorMiddleware
]