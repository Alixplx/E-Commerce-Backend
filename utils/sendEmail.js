const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
    const user = process.env.EMAIL_USER
    const password = process.env.EMAIL_PASSWORD
    const host = process.env.EMAIL_HOST || 'smtp.gmail.com'
    const port = Number(process.env.EMAIL_PORT || 465)

    if (!user || !password) {
        throw new Error('EMAIL_USER and EMAIL_PASSWORD must be configured to send email')
    }

    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error('EMAIL_PORT must be a valid port number')
    }

    const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: {
            user,
            pass: password
        }
    })

    const mailOptions = {
        from: process.env.EMAIL_FROM || user,
        to: options.email,
        subject: options.subject,
        text: options.message
    }

    await transporter.sendMail(mailOptions)
}

module.exports = sendEmail;