const { check } = require("express-validator")
const validatorMiddleware = require('../../middlewares/validatorMiddleware')
const slugify = require("slugify")
const User = require("../../models/userModel")


exports.signUpValidator = [

    check("name").notEmpty().withMessage("User Required")
    .isLength({ min: 3}).withMessage("User name must be at least 3 characters")
    .custom((val, { req}) => {

        req.body.slug = slugify(val);
        return true;
    }),
    
    check("email").notEmpty().withMessage("Email Required").isEmail().withMessage("Invalid email address")
    .custom((val) => User.findOne({ email: val}).then((user) => {

        if (user) {

            return Promise.reject(new Error("Email Alread in use"))
        }
    })),

    check("password").notEmpty().withMessage("Password required")
    .isLength({ min: 6}).withMessage("Password must be at least 6 characters")
    .custom((password, { req}) => {

        if (password !== req.body.passwordConfirm) {

            throw new Error("Password Confirmation Incorrect")
        }
        return true
    }),

    check("passwordConfirm").notEmpty().withMessage("Password Confirmation Required"),

    validatorMiddleware
]

exports.loginValidator = [
    
    check("email").notEmpty().withMessage("Email Required").isEmail().withMessage("Invalid email address"),

    check("password").notEmpty().withMessage("Password required")
    .isLength({ min: 6}).withMessage("Password must be at least 6 characters"),

    validatorMiddleware
]