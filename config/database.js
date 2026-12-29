const mongoose = require('mongoose')


const dbConnection = () => {

    mongoose.connect(process.env.MONGO_DB_URL).then((conn) => {

        console.log(`Connected to MongoDB ${conn.connection.host}`)

    })
    .catch((error) => {

        console.error('Failed to connect to MongoDB:', error.message)
        // Exit the process with an error code
        process.exit(1) 
    })
}

module.exports = dbConnection