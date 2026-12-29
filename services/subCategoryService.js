const SubCategory = require("../models/subCategoryModel")
const factory = require("./handlersFactory")


exports.setCategoryIdToBody = (req, res, next) => {

    // Nested Route (Create)
    if (!req.body.category) {

        req.body.category = req.params.categoryId
    }
    next()
}

// Nested Route
// GET /api/v1/categories/:categoryId/subcategories
exports.createFilterObj = (req, res, next) => {

    let filterObject = {}

    if (req.params.categoryId) filterObject = { category: req.params.categoryId}
    req.filterObj = filterObject

    next()
}

/*
    @desc   Get list of SubCategories
    @route  GET /api/v1/subcategories
    @access Public
*/
exports.getSubCategories = factory.getAll(SubCategory)

/*
    @desc   Get Specific SubCategory by ID
    @route  GET /api/v1/subcategories/:id
    @access Public
*/
exports.getSubCategory = factory.getOne(SubCategory)

/*
    @desc   Create SubCategory
    @route  POST /api/v1/subcategory
    @access Private/Admin
*/
exports.createSubCategory = factory.createOne(SubCategory)

/*
    @desc   Update Specific SubCategory
    @route  PUT /api/v1/subcategories/:id
    @access Private/Admin
*/
exports.updateSubCategory = factory.updateOne(SubCategory)

/*
    @desc   Delete Specific SubCategory
    @route  DELETE /api/v1/subcategories/:id
    @access Private/Admin
*/
exports.deleteSubCategory = factory.deleteOne(SubCategory)