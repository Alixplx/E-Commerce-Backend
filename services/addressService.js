const User = require("../models/userModel")
const asyncHandler = require("express-async-handler")


// @desc   Add Address to user addresses list
// @route  POST /api/v1/addresses
// @access Protected/User
exports.addAddress = asyncHandler(async (req, res, next) => {

    // $addToSet => Add address object to user addresses array if address exist
    const user = await User.findByIdAndUpdate(req.user._id,
        { 

            $addToSet: { addresses: req.body},
        }, 
        {
            new: true
        }
    )

    res.status(200).json({ status: "success", message: "Address added successfully.", data: user.addresses})
})


// @desc   Remove address from user addresses
// @route  Delete /api/v1/addresses/:addressId
// @access Protected/User
exports.removeAddress = asyncHandler(async (req, res, next) => {

    // $pull => Remove addresses object from user addresses array if addressId exist
    const user = await User.findByIdAndUpdate(req.user._id, 
        { 

            $pull: { addresses: {_id: req.params.addressId}},
        }, 
        {
            new: true
        }
    )

    res.status(200).json({ status: "success", message: "Address removed successfully.", data: user.addresses})
})


// @desc   Get Logged User addresses
// @route  Get /api/v1/addresses
// @access Protected/User
exports.getLoggedUserAddresses = asyncHandler(async (req, res, next) => {

    const user = await User.findById(req.user._id).populate("addresses")

    res.status(200).json({ status: "success", results: user.addresses.length, data: user.addresses})
})