const mongoose = require('mongoose')

// 1- Create a schema
const brandSchema = new mongoose.Schema({

    name: {

        type: String,
        required: [true, 'Brand Required'],
        unique: [true, 'Brand name must be unique'],
        minlength: [3, 'Brand name must be at least 3 characters'],
        maxlength: [32, 'Brand name must be at most 32 characters'],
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

        const imageUrl = `${process.env.BASE_URL}/brands/${doc.image}`
        doc.image = imageUrl
    }
}

// Run when we get and update a category
brandSchema.post('init', (doc) => {

    setImageURL(doc)
})

// Run when we create a category
brandSchema.post('save', (doc) => {

    setImageURL(doc)
})

// 2- Create a model
module.exports = mongoose.model('Brand', brandSchema)