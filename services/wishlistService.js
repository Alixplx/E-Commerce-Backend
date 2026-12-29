const User = require("../models/userModel")
const asyncHandler = require("express-async-handler")


// @desc   Add product to wishlist
// @route  POST /api/v1/wishlist
// @access Protected/User
exports.addProductToWishlist = asyncHandler(async (req, res, next) => {

    // $addToSet => Add ProductId to wishlist array if ProductId exist
    const user = await User.findByIdAndUpdate(req.user._id, 
        { 

            $addToSet: { wishlist: req.body.productId},
        }, 
        {
            new: true
        }
    )

    res.status(200).json({ status: "success", message: "Product added successfully to your wishlist.", data: user.wishlist})
})


// @desc   Remove product from wishlist
// @route  Delete /api/v1/wishlist/:productId
// @access Protected/User
exports.removeProductFromWishlist = asyncHandler(async (req, res, next) => {

    // $pull => Remove ProductId from wishlist array if ProductId exist
    const user = await User.findByIdAndUpdate(req.user._id, 
        { 

            $pull: { wishlist: req.params.productId},
        }, 
        {
            new: true
        }
    )

    res.status(200).json({ status: "success", message: "Product removed successfully from your wishlist.", data: user.wishlist})
})


// @desc   Get Logged User wishlist
// @route  Get /api/v1/wishlist
// @access Protected/User
exports.getLoggedUserWishlist = asyncHandler(async (req, res, next) => {

    const user = await User.findById(req.user._id).populate("wishlist")


    res.status(200).json({ status: "success", results: user.wishlist.length, data: user.wishlist})
})