const mongoose = require('mongoose')
const Product = require("./productModel")


const reviewSchema = new mongoose.Schema({

    title: {

        type: String,
    },
    ratings: {

        type: Number,
        min: [ 1, "Rating must be at least 1.0"],
        max: [ 5, "Rating must be at most 5.0"],
        required: [ true, "Review Rating is required"]
    },
    user: {

        type: mongoose.Schema.ObjectId,
        ref: "User",
        required: [ true, "Review must belong to a user"]
    },
    // Parent reference (One to Many) relation
    product: {

        type: mongoose.Schema.ObjectId,
        ref: "Product",
        required: [ true, "Review must belong to a product"]
    }
},
{
    timestamps: true
})

reviewSchema.pre(/^find/, function() {

    this.populate({

        path: 'user',
        select: 'name'
    })
})

reviewSchema.statics.calcAverageRatingsAndQuantity = async function (productId) {

    const result = await this.aggregate([

        // Stage 1: Get reviews in a product
        {$match: {product: productId}},
        // Stage 2: Group reviews based on productId and Calculate avgRatings, ratingsQuantity
        {$group: {_id: 'product', avgRatings: {$avg: "$ratings"}, ratingsQuantity: {$sum: 1}}}
    ])

    if (result.length > 0) {

        await Product.findByIdAndUpdate(productId, {
            
            ratingsAverage: result[0].avgRatings,
            ratingsQuantity: result[0].ratingsQuantity,
        })

    } else {

        await Product.findByIdAndUpdate(productId, {
            
            ratingsAverage: 0,
            ratingsQuantity: 0,
        })
    }
}

reviewSchema.post("save", async function() {

    await this.constructor.calcAverageRatingsAndQuantity(this.product)
})

reviewSchema.post("findOneAndDelete", async function(doc) {

    if (doc) {
        
        await doc.constructor.calcAverageRatingsAndQuantity(doc.product)
    }
})

module.exports = mongoose.model("Review", reviewSchema)