const express = require('express')
const dotenv = require('dotenv')
const morgan = require('morgan')
const dns = require('dns')
const cors = require("cors")
const compression = require("compression")
// Database Connection
const dbConnection = require("./config/database")
// Routes
const mountRoutes = require("./routes")
// Error Handling
const ApiError = require('./utils/ApiError')
const globalError = require('./middlewares/errorMiddleware')
const path = require('path')


dotenv.config()

const dnsServers = process.env.MONGODB_DNS_SERVERS
if (dnsServers) {
    
    dns.setServers(dnsServers.split(',').map(server => server.trim()).filter(Boolean))
}

// Connect to the database


const app = express()

// Enable Cross Origin: Allows Other Domains to access our application
app.use(cors())

// Compress all response
app.use(compression())

app.use(express.json())
app.use(express.static(path.join(__dirname, 'uploads')))

if (process.env.NODE_ENV === 'development') {

    app.use(morgan('dev'))
    console.log(`Mode : ${process.env.NODE_ENV}`)
}

// Routes
mountRoutes(app)


// We use regular expressions /.*/ rather than * to match all routes, because * does not match the / character in the URL path.
app.all(/.*/, (req, res, next) => {

    // Create error and send it to error handling middleware
    next(new ApiError(`Can't find this route ${req.originalUrl} on this server!`, 404))
})

// Global Error handling middleware inside express
app.use(globalError)

const PORT = process.env.PORT || 8000

const startServer = async () => {

    await dbConnection()

    const server = app.listen(PORT, "0.0.0.0", () => {
        
        console.log(`Server is running on port ${PORT}`)
    })

    // Handle rejection outside express
    process.on("unhandledRejection", (err) => {

        console.error(`Unhandled Rejection: ${err.name} | ${err.message}`)
        server.close(() => {

            console.error("Shutting down...")
            process.exit(1) // 1 means failure
        })
    })
}

startServer()