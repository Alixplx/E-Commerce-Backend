const { check, body } = require("express-validator");
const validatorMiddleware = require('../../middlewares/validatorMiddleware')
const Category = require('../../models/categoryModel')
const SubCategory = require('../../models/subCategoryModel')
const slugify = require("slugify")


exports.createProductValidator = [

    check("title")
        .isLength({ min: 3 })
        .withMessage("Product title must be at least 3 characters")
        .notEmpty()
        .withMessage("Product required")
        .custom((val, { req}) => {

            req.body.slug = slugify(val);
            return true;
        }),
    
    check("description")
        .notEmpty()
        .withMessage("Product description required")
        .isLength({ max: 2000 })
        .withMessage("Product description must be at most 2000 characters"),

    check("quantity")
        .notEmpty()
        .withMessage("Product quantity required")
        .isNumeric()
        .withMessage("Product quantity must be a number"),

    check("sold")
        .optional()
        .isNumeric()
        .withMessage("Product sold must be a number"),

    check("price")
        .notEmpty()
        .withMessage("Product price required")
        .isNumeric()
        .withMessage("Product price must be a number")
        .isLength({ max: 32 })
        .withMessage("Product price must be at most 32 characters"),

    check("priceAfterDiscount")
        .optional()
        .isNumeric()
        .toFloat()
        .withMessage("Product priceAfterDiscount must be a number")
        .custom((value, { req}) => {

            if (req.body.price <= value) {

                throw new Error("Product priceAfterDiscount must be lower than price")
            }
            return true
        }),
    
    check("colors")
        .optional()
        .isArray()
        .withMessage("Product colors should be array of string"),
    
    check("imageCover")
        .notEmpty()
        .withMessage("Product imageCover required"),
    
    check("images")
        .optional()
        .isArray()
        .withMessage("Product images should be array of string"),

    check("category")
        .notEmpty()
        .withMessage("Product must belong to a category")
        .isMongoId()
        .withMessage("Invalid category id format")
        .custom((categoryId) => Category.findById(categoryId).then((category) => {

            if (!category) {

                return Promise.reject(new Error(`No category for this id: ${categoryId}`))
            }
        })),

    check("subcategories")
        .optional()
        .isMongoId()
        .withMessage("Invalid subcategories id format")
        .custom((subcategoriesId) => SubCategory.find({_id: {$exists: true, $in: subcategoriesId}}).then((result) => {

            if (result.length < 1 || result.length !== subcategoriesId.length) {

                return Promise.reject(new Error(`Invalid subcategories ids`))
            }
        }))
        .custom((val, { req}) => SubCategory.find({ category: req.body.category}).then((subcategories) => {

            const subcategoriesIdsInDB = []
            subcategories.forEach((subcategory) => {

                subcategoriesIdsInDB.push(subcategory._id.toString())
            })

            // check if all subcategories belong to the category
            const checker = (target, arr) => target.every((v) => arr.includes(v))
            if (!checker(val, subcategoriesIdsInDB)) {

                return Promise.reject(new Error(`subcategories not belong to category`))
            }
        })),

    check("brand")
        .optional()
        .isMongoId()
        .withMessage("Invalid brand id format"),

    check("ratingsAverage")
        .optional()
        .isNumeric()
        .withMessage("Product ratingsAverage must be a number")
        .isLength({ min: 1 })
        .withMessage("Product ratingsAverage must be at least 1")
        .isLength({ max: 5 })
        .withMessage("Product ratingsAverage must be at most 5"),

    check("ratingsQuantity")
        .optional()
        .isNumeric()
        .withMessage("Product ratingsQuantity must be a number"),

    validatorMiddleware
]


exports.getProductValidator = [

    check("id").isMongoId().withMessage("Invalid ID Format"),
    validatorMiddleware
]

exports.updateProductValidator = [

    check("id").isMongoId().withMessage("Invalid ID Format"),
    body("title").optional().custom((val, { req}) => {
    
        req.body.slug = slugify(val);
        return true;
    }),
    validatorMiddleware
]

exports.deleteProductValidator = [

    check("id").isMongoId().withMessage("Invalid ID Format"),
    validatorMiddleware
]