const mongoose = require('mongoose');


const productSchema = new mongoose.Schema({

    title: {

        type: String,
        required: true,
        trim: true,
        minlength: [3, 'Title must be at least 3 characters long'],
        maxlength: [100, 'Title must be at most 100 characters long']
    },
    slug: {

        type: String,
        required: true,
        lowercase: true,
    },
    description: {

        type: String,
        required: [true, "Product Description is required"],
        minlength: [20, 'Description must be at least 20 characters long'],
    },
    quantity: {

        type: Number,
        required: [true, "Product Quantity is required"],
    },
    sold: {

        type: Number,
        default: 0
    },
    price: {

        type: Number,
        required: [true, "Product Price is required"],
        trim: true,
        max: [200000, 'Product Price should not exceed 200000']
    },
    priceAfterDiscount: {

        type: Number,
    },
    colors: [String],
    imageCover: {

        type: String,
        required: [true, "Product Image Cover is required"],
    },
    images: [String],
    category: {

        type: mongoose.Schema.ObjectId,
        ref: "Category",
        required: [true, "Product must belong to a category"],
    },
    subcategories: [
        {
            type: mongoose.Schema.ObjectId,
            ref: "SubCategory",
        },
    ],
    brand: {

        type: mongoose.Schema.ObjectId,
        ref: "Brand",
    },
    ratingsAverage: {

        type: Number,
        min: [1, 'Rating must be above 1.0'],
        max: [5, 'Rating must be below 5.0'],
    },
    ratingsQuantity: {

        type: Number,
        default: 0
    }

}, 
{
    timestamps: true,
    // To enable virtual populate
    toJSON: { virtuals: true},
    toObject: { virtuals: true}
}
)

productSchema.virtual("reviews", { 
    ref: 'Review',
    foreignField: 'product',
    localField: '_id'
})


// Mongoose query Middleware
productSchema.pre(/^find/, function () {

    this.populate({

        path: "category",
        select: "name -_id",
    })
})

const setImageURL = (doc) => {

    if (doc.imageCover) {

        const imageUrl = `${process.env.BASE_URL}/products/${doc.imageCover}`
        doc.imageCover = imageUrl
    }

    if (doc.images) {

        const imagesList = []

        doc.images.forEach((image) => {

            const imageUrl = `${process.env.BASE_URL}/products/${image}`
            imagesList.push(imageUrl)
        })

        doc.images = imagesList
    }
}

// Run when we get and update a category
productSchema.post('init', (doc) => {

    setImageURL(doc)
})

// Run when we create a category
productSchema.post('save', (doc) => {

    setImageURL(doc)
})

module.exports = mongoose.model("Product", productSchema)