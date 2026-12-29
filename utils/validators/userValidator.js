const { check, body } = require("express-validator");
const validatorMiddleware = require('../../middlewares/validatorMiddleware')
const slugify = require("slugify")
const User = require("../../models/userModel")
const bcrypt = require("bcryptjs")


exports.createUserValidator = [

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

    // isMobilePhone(["ar-IQ", "ar-SA"]) for multiple country
    check("phone").optional().isMobilePhone("ar-IQ").withMessage("Invalid Phone Number. Only Accept IQ"),

    check("profileImg").optional(),
    check("role").optional(),

    validatorMiddleware
]

exports.getUserValidator = [

    check("id").isMongoId().withMessage("Invalid User ID Format"),
    validatorMiddleware
]

exports.updateUserValidator = [

    check("id").isMongoId().withMessage("Invalid User ID Format"),
    body("name").optional().custom((val, { req}) => {

        req.body.slug = slugify(val);
        return true;
    }),

    check("email").notEmpty().withMessage("Email Required").isEmail().withMessage("Invalid email address")
    .custom((val) => User.findOne({ email: val}).then((user) => {

        if (user) {

            return Promise.reject(new Error("Email Alread in use"))
        }
    })),

    // isMobilePhone(["ar-IQ", "ar-SA"]) for multiple country
    check("phone").optional().isMobilePhone("ar-IQ").withMessage("Invalid Phone Number. Only Accept IQ"),

    check("profileImg").optional(),
    check("role").optional(),

    validatorMiddleware
]

exports.changeUserPasswordValidator = [

    check("id").isMongoId().withMessage("Invalid User ID Format"),

    body("currentPassword").notEmpty().withMessage("You have to set up your current password"),
    body("passwordConfirm").notEmpty().withMessage("You have to enter password confirmation"),
    body("password").notEmpty().withMessage("You have to enter a new password")
    .custom(async (val, { req}) => {

        // 1- Verify Curr Password
        const user = await User.findById(req.params.id)
        if (!user) {

            throw new Error("There is no User For this Id")
        }

        const isCorrectPasswd = await bcrypt.compare(req.body.currentPassword, user.password)

        if (!isCorrectPasswd) {

            throw new Error("Incorrect Current Password")
        }

        // 2- Verify Password Confirm
        if (val !== req.body.passwordConfirm) {

            throw new Error("Password Confirmation Incorrect")
        }

        return true
    }),

    validatorMiddleware
]

exports.deleteUserValidator = [

    check("id").isMongoId().withMessage("Invalid User ID Format"),
    validatorMiddleware
]

exports.updatedLoggedUserDataValidator = [

    body("name").optional().custom((val, { req}) => {

        req.body.slug = slugify(val);
        return true;
    }),

    check("email").notEmpty().withMessage("Email Required").isEmail().withMessage("Invalid email address")
    .custom((val) => User.findOne({ email: val}).then((user) => {

        if (user) {

            return Promise.reject(new Error("Email Alread in use"))
        }
    })),

    // isMobilePhone(["ar-IQ", "ar-SA"]) for multiple country
    check("phone").optional().isMobilePhone("ar-IQ").withMessage("Invalid Phone Number. Only Accept IQ"),

    validatorMiddleware
]