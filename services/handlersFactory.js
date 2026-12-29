const asyncHandler = require('express-async-handler')
const ApiError = require("../utils/ApiError")
const ApiFeatures = require('../utils/apiFeatures')


exports.deleteOne = (Model) => asyncHandler(async (req, res, next) => {

    const { id} = req.params
    
    const document = await Model.findByIdAndDelete(id)

    if (!document) {

        return next(new ApiError(`No document for this id ${id}`, 404))
    }

    // Trigger "deleteOne" event when delete a document
    document.deleteOne()
    
    res.status(204).send()
})

exports.updateOne = (Model) => asyncHandler(async (req, res, next) => {

    const document = await Model.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true}
    );

    if (!document) {

        return next(new ApiError(`No document for this id ${req.params.id}`, 404))
    }

    // Trigger "save" event when update a document
    document.save()

    res.status(200).json({ data: document})
})

exports.createOne = (Model) => asyncHandler(async (req, res, next) => {

    const newDocument = await Model.create(req.body)

    res.status(201).json({ data: newDocument})
})

exports.getOne = (Model, populationOptions) => asyncHandler(async (req, res, next) => {

    const { id} = req.params
    
    // 1- Build query
    let query = Model.findById(id)

    if (populationOptions) {

        query = query.populate(populationOptions) 
    }

    // 2- Execute query
    const document = await query

    if (!document) {

        return next(new ApiError(`No document for this id ${id}`, 404))
    }

    res.status(200).json({ data: document})
})

exports.getAll = (Model, modelName = '') => asyncHandler(async (req, res) => {

    let filter = {}
    if (req.filterObj) {

        filter = req.filterObj
    }

    // Build query
    const apiFeatures = new ApiFeatures(Model.find(filter), req.query)
        .filter()
        .search(modelName)
        .limitFields()
        .sort()

    const documentsCount = await apiFeatures.mongooseQuery.clone().countDocuments()
    apiFeatures.paginate(documentsCount)

    // Execute query
    const { mongooseQuery, paginationResult} = apiFeatures
    const documents = await mongooseQuery

    res.status(200).json({ results: documents.length, paginationResult, data: documents})
})