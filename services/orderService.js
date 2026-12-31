const asyncHandler = require("express-async-handler")
const ApiError = require("../utils/ApiError")
const factory = require("./handlersFactory")
const Order = require("../models/orderModel")
const Cart = require("../models/cartModel")
const User = require("../models/userModel")
const Product = require("../models/productModel")
const stripe = require('stripe')("sk_test_51UqHMrREkbLehR1MWwZAHsGZMHB09wm8ONJ4QtyVLWqx3cJGFlJ8qWjvd6cIXIrMFukEXaJumOIJCmHVtjWkkRUM003eS6bdew")


// @desc    Create Cash Order
// @route   POST /api/v1/orders/cartId
// @access  Private/User
exports.createCashOrder = asyncHandler(async (req, res, next) => {

    const taxPrice = 0
    const shippingPrice = 0

    // 1- Get Cart based on cartId
    const cart = await Cart.findById(req.params.cartId)
    if (!cart) {

        return next(new ApiError(`There is no cart with this id ${req.params.cartId}`, 404))
    }

    // 2- Get Order Price based on cartPrice + Check if coupon applied
    const cartPrice = cart.totalPriceAfterDiscount ? cart.totalPriceAfterDiscount : cart.totalCartPrice
    const totalOrderPrice = cartPrice + taxPrice + shippingPrice

    // 3- Create order with default paymentMethodType cash
    const order = await Order.create({

        user: req.user._id, 
        cartItems: cart.cartItems,
        shippingAddress: req.body.shippingAddress,
        totalOrderPrice
    })

    // 4- After Creating Order, decrement product quantity and increment product sold
    if (order) {

        const bulkOptions = cart.cartItems.map((item) => ({

            updateOne: {

                filter: { _id: item.product},
                update: { $inc: { quantity: -item.quantity, sold: +item.quantity}}
            }
        }))
        await Product.bulkWrite(bulkOptions, {})

        // 5- Clear Cart based on cartId
        await Cart.findByIdAndDelete(req.params.cartId)
    }

    res.status(201).json({ status: "Success", data: order})
})


exports.filterOrderForLoggedUser = asyncHandler(async (req, res, next) => {

    if (req.user.role === "user") {

        req.filterObj = { user: req.user._id}
    }
    next()
})


// @desc    Get All Orders
// @route   GET /api/v1/orders
// @access  Private/User-Admin-Manager
exports.findAllOrders = factory.getAll(Order)


// @desc    Get Specific Order
// @route   GET /api/v1/orders
// @access  Private/User-Admin-Manager
exports.findSpecificOrder = factory.getOne(Order)


// @desc    Update Order paid status to paid
// @route   PUT /api/v1/orders/:id/pay
// @access  Private/User-Admin-Manager
exports.updateOrderToPaid = asyncHandler(async (req, res, next) => {

    const order = await Order.findById(req.params.id)
    if (!order) {

        return next(new ApiError(`There is no order for this id: ${req.params.id}`,404))
    }

    // update order to paid
    order.isPaid = true
    order.paidAt = Date.now()

    const updatedOrder = await order.save()

    res.status(200).json({ status: "Success", data: updatedOrder})
})


// @desc    Update Order delivered status
// @route   PUT /api/v1/orders/:id/deliver
// @access  Private/User-Admin-Manager
exports.updateOrderToDelivered = asyncHandler(async (req, res, next) => {

    const order = await Order.findById(req.params.id)
    if (!order) {

        return next(new ApiError(`There is no order for this id: ${req.params.id}`,404))
    }

    // update order to paid
    order.isDelivered = true
    order.deliveredAt = Date.now()

    const updatedOrder = await order.save()

    res.status(200).json({ status: "Success", data: updatedOrder})
})


// @desc    GET Checkout session from stripe and send it as response
// @route   GET /api/v1/orders/checkout-session/cartId
// @access  Private/User
exports.checkoutSession = asyncHandler(async (req, res, next) => {

    const taxPrice = 0
    const shippingPrice = 0

    // 1- Get Cart based on cartId
    const cart = await Cart.findById(req.params.cartId)
    if (!cart) {

        return next(new ApiError(`There is no cart with this id ${req.params.cartId}`, 404))
    }

    // 2- Get Order Price based on cartPrice + Check if coupon applied
    const cartPrice = cart.totalPriceAfterDiscount ? cart.totalPriceAfterDiscount : cart.totalCartPrice
    const totalOrderPrice = cartPrice + taxPrice + shippingPrice

    // 3- Create Stripe checkout Session
    const session = await stripe.checkout.sessions.create({

        line_items: [{
            price_data: {

                currency: "usd",
                product_data: {

                    name: req.user.name
                },
                unit_amount: Math.round(totalOrderPrice * 100)
            },
            quantity: 1
        }],

        mode: 'payment',
        success_url: `${req.protocol}://${req.get("host")}/orders`,
        cancel_url: `${req.protocol}://${req.get("host")}/cart`,
        customer_email: req.user.email,
        client_reference_id: req.params.cartId,
        metadata: req.body.shippingAddress,
    })


    // 4- Send Session to response
    res.status(200).json({ status: "Success", session})
})


const createCardOrder = async (session) => {

    const cartId = session.client_reference_id
    const shippingAddress = session.metadata
    const orderPrice = session.amount_total / 100

    const cart = await Cart.findById(cartId)
    const user = await User.findOne({ email: session.customer_email})

    // Create order with default paymentMethodType cart
    const order = await Order.create({

        user: user._id, 
        cartItems: cart.cartItems,
        shippingAddress,
        totalOrderPrice: orderPrice,
        isPaid: true,
        paidAt: Date.now(),
        paymentMethodType: 'card'
    })

    // After Creating Order, decrement product quantity and increment product sold
    if (order) {

        const bulkOptions = cart.cartItems.map((item) => ({

            updateOne: {

                filter: { _id: item.product},
                update: { $inc: { quantity: -item.quantity, sold: +item.quantity}}
            }
        }))
        await Product.bulkWrite(bulkOptions, {})

        // 5- Clear Cart based on cartId
        await Cart.findByIdAndDelete(cartId)
    }
}


// @desc    This webhook with run when stripe payment success paid
// @route   POST /webhook-checkout
// @access  Private/User
exports.webHookCheckout = asyncHandler(async (req, res, next) => {

    const sig = req.headers['stripe-signature']

    let event

    try {
        
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET)

    } catch (error) {
        
        return res.status(400).send(`Webhook Error: ${error.message}`)
    }

    if (event.type === 'checkout.session.completed') {

        // Create Order
        await createCardOrder(event.data.object)
    }

    res.status(200).json({ received: true})
})