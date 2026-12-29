// @desc this class is responsible for operational errors that can be handled gracefully and are expected to happen in the application.
class ApiError extends Error {

    constructor(message, statusCode) {
        
        super(message)
        this.statusCode = statusCode
        this.status = `${statusCode}`.startsWith(4) ? 'fail' : 'error'
        // isOperational mean that the error is expected and can be handled gracefully.
        this.isOperational = true
    }
}


module.exports = ApiError