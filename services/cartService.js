const asyncHandler = require("express-async-handler");
const ApiError = require("../utils/ApiError");
const Cart = require("../models/cartModel");
const Coupon = require("../models/couponModel");
const Product = require("../models/productModel");



const calculateTotalCartPrice = (cart) => {

    let totalPrice = 0
    cart.cartItems.forEach((item) => {

        totalPrice += item.quantity * item.price
    })
    cart.totalCartPrice = totalPrice
    cart.totalPriceAfterDiscount = undefined

    return totalPrice
}


// @desc    Add Product To cart
// @route   Post /api/v1/cart
// @access  Private/User
exports.addProductToCart = asyncHandler(async (req, res, next) => {

    const { productId, color} = req.body
    const product = await Product.findById(productId)

    // 1- Get Cart for logged User
    let cart = await Cart.findOne({ user: req.user._id})
    if (!cart) {

        // Create cart for logged user with product
        cart = await Cart.create({ 
            
            user: req.user._id, 
            cartItems: [{ product: productId, color, price: product.price}],
        })

    } else {

        // if product exist in cart, update cart quantity
        const productIndex = cart.cartItems.findIndex((item) => item.product.toString() === productId && item.color === color)
        // -1 means--> there is/are products because a product has index 0 at the beginning
        if (productIndex > -1) {

            const cartItem = cart.cartItems[productIndex]
            cartItem.quantity += 1
            cart.cartItems[productIndex] = cartItem

        } else {

            // if product doesn't exist in cart, push product to cartItems array
            cart.cartItems.push({ product: productId, color, price: product.price})
        }
    }

    // 2- Calculate total cart price
    calculateTotalCartPrice(cart)

    await cart.save()

    res.status(200).json({ status: "Success", cartItemsNumbers: cart.cartItems.length, message: "Product Added to Cart Successfully", data: cart})
})


// @desc    Get Logged User cart
// @route   Get /api/v1/cart
// @access  Private/User
exports.getLoggedUserCart = asyncHandler(async (req, res, next) => {

    const cart = await Cart.findOne({ user: req.user._id})

    if (!cart) {

        return next(new ApiError(`There is no cart for this user id ${req.user._id}`,404))
    }

    calculateTotalCartPrice(cart)

    res.status(200).json({ status: "Success", cartItemsNumbers: cart.cartItems.length, data: cart})
})


// @desc    Remove a cart item
// @route   Delete /api/v1/cart/:itemId
// @access  Private/User
exports.removeCartItem = asyncHandler(async (req, res, next) => {

    const cart = await Cart.findOneAndUpdate({ user: req.user._id}, 
        {
            $pull: { cartItems: {_id: req.params.itemId}}
        }, 
        { new: true}
    )

    calculateTotalCartPrice(cart)
    cart.save()

    res.status(200).json({ status: "Success", cartItemsNumbers: cart.cartItems.length, data: cart})
})


// @desc    Clear Cart Items
// @route   Delete /api/v1/cart
// @access  Private/User
exports.clearCartItems = asyncHandler(async (req, res, next) => {

    await Cart.findOneAndDelete({ user: req.user._id})

    res.status(204).send()
})


// @desc    Update a Cart Item Quantity
// @route   Put /api/v1/cart/:itemId
// @access  Private/User
exports.updateCartItemQuantity = asyncHandler(async (req, res, next) => {

    const { quantity} = req.body

    const cart = await Cart.findOne({ user: req.user._id})

    if (!cart) {

        return next(new ApiError(`There is no cart for this user ${req.user._id}`, 404))
    }

    const itemIndex = cart.cartItems.findIndex((item) => item._id.toString() === req.params.itemId)

    if (itemIndex > -1) {

        const cartItem = cart.cartItems[itemIndex]
        cartItem.quantity = quantity
        cart.cartItems[itemIndex] = cartItem

    } else {

        return next(new ApiError(`There is no cart for this id ${req.params.itemId}`, 404))
    }

    calculateTotalCartPrice(cart)
    
    await cart.save()    

    res.status(200).json({ status: "Success", cartItemsNumbers: cart.cartItems.length, data: cart})
})


// @desc    Apply Coupon on User Cart
// @route   Post /api/v1/applyCoupon
// @access  Private/User
exports.applyCoupon = asyncHandler(async (req, res, next) => {

    // 1- Get coupon based on coupon name
    const coupon = await Coupon.findOne({ name: req.body.coupon, expire: { $gt: Date.now()}})

    if (!coupon) {

        return next(new ApiError(`Coupon is expired or Invalid`, 404))
    }

    // 2- Get Logged User Cart to get total cart price
    const cart = await Cart.findOne({ user: req.user._id})

    const totalPrice = cart.totalCartPrice

    // 3- calculate price after discount
    const totalPriceAfterDiscount = (totalPrice - (totalPrice * coupon.discount) / 100).toFixed(2)

    cart.totalPriceAfterDiscount = totalPriceAfterDiscount

    await cart.save()

    res.status(200).json({ status: "Success", cartItemsNumbers: cart.cartItems.length, data: cart})
})