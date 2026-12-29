const mongoose = require("mongoose")


const subCategorySchema = new mongoose.Schema({

    name: {

        type: String,
        trim: true,
        unique: [true, "Subcategory Should be unique"],
        minlength: [2, "Category name must be at least 2 characters"],
        maxlength: [32, 'Category name must be at most 32 characters']
    },
    slug: {

        type: String,
        lowercase: true,
    },
    category: {

        type: mongoose.Schema.ObjectId,
        ref: "Category",
        require: [true, "Subcategory Must be belong to main category"]
    }

}, {timestamps: true})


module.exports = mongoose.model("SubCategory", subCategorySchema)