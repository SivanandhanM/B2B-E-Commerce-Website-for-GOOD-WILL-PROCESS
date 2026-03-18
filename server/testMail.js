require('dotenv').config();
const nodemailer = require('nodemailer');

async function main() {
    try {
        const transporter = nodemailer.createTransport({
            host: 'smtp.gmail.com',
            port: 587,
            secure: false,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            },
            tls: {
                // do not fail on invalid certs
                rejectUnauthorized: false
            }
        });

        console.log('Testing connection with host: smtp.gmail.com, port: 587...');

        const mailOptions = {
            from: `"Good Will Process" <${process.env.EMAIL_USER}>`,
            to: process.env.EMAIL_USER, // Send to self for testing
            subject: 'Test Email from Node (Port 587)',
            text: 'This is a test email sent from the Nodemailer setup using port 587.'
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('Message sent successfully!');
        console.log('Message ID:', info.messageId);
    } catch (err) {
        console.error('Error occurred:', err);
    }
}
main();
