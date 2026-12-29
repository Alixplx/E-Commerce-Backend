const ApiError = require("../utils/ApiError")
const multer = require("multer")


const multerOptions = () => {

    // 1- DiskStorage engine
    // const multerStorage = multer.diskStorage({

    //     destination: function(req, file, cb) {

    //         cb(null, 'uploads/categories')
    //     },

    //     filename: function(req, file, cb) {

    //         // Example Filename: category-${id}-Date.now().jpeg
    //         const extension = file.mimetype.split("/")[1]
    //         const fileName = `category-${uuidv4()}-${Date.now()}.${extension}`

    //         cb(null, fileName)
    //     }
    // })

    // 2- Memory Storage Engine
    const multerStorage = multer.memoryStorage()

    const multerFilter = function(req, file, cb) {

        if (file.mimetype.startsWith("image")) {

            cb(null, true)

        } else {

            cb(new ApiError("Only Images Allowed" ,400), false)
        }
    }

    const upload = multer({ storage: multerStorage, fileFilter: multerFilter})
    return upload
}

exports.uploadSingleImage = (filedName) => multerOptions().single(filedName)

exports.uploadMixOfImages = (arrFields) => multerOptions().fields(arrFields)