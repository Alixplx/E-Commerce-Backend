const mongoose = require('mongoose')


const categorySchema = new mongoose.Schema({

    name: {

        type: String,
        required: [true, 'Category Required'],
        unique: [true, 'Category name must be unique'],
        minlength: [3, 'Category name must be at least 3 characters'],
        maxlength: [32, 'Category name must be at most 32 characters'],
    },
    slug: {

        type: String,
        lowercase: true,
    },
    image: String,

    }, 
    // For createdAt and updatedAt fields
    { timestamps: true }
)

const setImageURL = (doc) => {

    // return Image base url + image name
    if (doc.image) {

        const imageUrl = `${process.env.BASE_URL}/categories/${doc.image}`
        doc.image = imageUrl
    }
}

// Run when we get and update a category
categorySchema.post('init', (doc) => {

    setImageURL(doc)
})

// Run when we create a category
categorySchema.post('save', (doc) => {

    setImageURL(doc)
})

const categoryModel = mongoose.model('Category', categorySchema)

module.exports = categoryModel