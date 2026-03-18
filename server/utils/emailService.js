const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

const logEmailToFile = (to, subject, htmlContent) => {
    const logPath = path.join(__dirname, '../email_logs.txt');
    const logEntry = `
========================================
TIMESTAMP: ${new Date().toISOString()}
TO: ${to}
SUBJECT: ${subject}
CONTENT:
${htmlContent}
========================================
\n`;
    fs.appendFileSync(logPath, logEntry);
    console.log(`Email details logged to ${logPath}`);
};

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: (process.env.EMAIL_PORT == 465), // true for 465, false for other ports
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    },
    tls: {
        rejectUnauthorized: false
    }
});

const sendEmail = async (to, subject, htmlContent, attachments = []) => {
    // Always log to file first for debugging purposes
    logEmailToFile(to, subject, htmlContent);
    
    try {
        const mailOptions = {
            from: `"Good Will Process" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            html: htmlContent,
            attachments
        };
        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent: %s', info.messageId);
        return info;
    } catch (error) {
        console.error('Error sending email:', error.message);
        // We don't throw to avoid crashing the main request flow
    }
};

const sendQuoteStatusEmail = async (user, quote, status, adminRemarks) => {
    if (!user || !user.email) {
        console.warn('Cannot send email: User or email not found');
        return;
    }

    let subject = 'Your Quote Status Update – Good Will Process';
    if (status === 'ACCEPTED') subject = 'Your Quote Request Has Been Accepted – Good Will Process';
    if (status === 'REJECTED') subject = 'Your Quote Request Has Been Rejected – Good Will Process';
    
    const htmlContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
            <h2 style="color: #6d28d9;">Quote Status Update</h2>
            <p>Dear <strong>${user.name || 'Customer'}</strong>,</p>
            <p>Your quote request status has been updated to <span style="font-weight: bold; color: ${status === 'ACCEPTED' ? '#059669' : (status === 'REJECTED' ? '#dc2626' : '#2563eb')}">${status}</span>.</p>
            
            <div style="background-color: #f9fafb; padding: 15px; border-radius: 8px; margin: 15px 0;">
                <h3 style="margin-top: 0; font-size: 16px;">Request Details:</h3>
                <ul style="list-style: none; padding: 0;">
                    <li><strong>Service:</strong> ${quote.serviceType || 'Standard'}</li>
                    <li><strong>Fabric Type / Material:</strong> ${quote.material || 'N/A'}</li>
                    <li><strong>Color code:</strong> ${quote.color || 'N/A'}</li>
                    <li><strong>Quantity:</strong> ${quote.quantity} ${quote.unit || ''}</li>
                </ul>
            </div>

            ${adminRemarks ? `
            <div style="background-color: #fef2f2; padding: 15px; border-radius: 8px; border-left: 4px solid #ef4444; margin: 15px 0;">
                <p style="margin: 0;"><strong>Admin Remarks:</strong> ${adminRemarks}</p>
            </div>` : ''}
            
            <p>Thank you for choosing Good Will Process.</p>
            <hr style="border: 0; border-top: 1px solid #e0e0e0; margin: 20px 0;">
            <p style="font-size: 12px; color: #6b7280; text-align: center;">This is an automated notification. Please do not reply to this email.</p>
        </div>
    `;
    return sendEmail(user.email, subject, htmlContent);
};

const sendOrderStatusEmail = async (user, order, status, note) => {
    if (!user || !user.email) {
        console.warn('Cannot send email: User or email not found');
        return;
    }

    let subject = 'Your Order Status Update – Good Will Process';
    if (status === 'confirmed') subject = 'Your Dyeing Order Has Been Confirmed';

    let productDetails = '';
    if (order.items && order.items.length > 0) {
        productDetails = `
            <div style="background-color: #f9fafb; padding: 15px; border-radius: 8px; margin: 15px 0;">
                <h3 style="margin-top: 0; font-size: 16px;">Order Details:</h3>
                <ul style="list-style: none; padding: 0;">
                    <li><strong>Fabric Type / Service:</strong> ${order.items[0].productName}</li>
                    <li><strong>Quantity:</strong> ${order.items[0].quantity}</li>
                </ul>
            </div>
        `;
    }

    const htmlContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
            <h2 style="color: #6d28d9;">Order Status Update</h2>
            <p>Dear <strong>${user.name || 'Customer'}</strong>,</p>
            <p>Your order status has been updated to <strong style="text-transform: uppercase;">${status}</strong>.</p>
            
            ${productDetails}

            ${note ? `
            <div style="background-color: #f0f9ff; padding: 15px; border-radius: 8px; border-left: 4px solid #0ea5e9; margin: 15px 0;">
                <p style="margin: 0;"><strong>Admin Remarks/Note:</strong> ${note}</p>
            </div>` : ''}
            
            <p>Thank you for choosing Good Will Process.</p>
            <hr style="border: 0; border-top: 1px solid #e0e0e0; margin: 20px 0;">
            <p style="font-size: 12px; color: #6b7280; text-align: center;">This is an automated notification. Please do not reply to this email.</p>
        </div>
    `;
    return sendEmail(user.email, subject, htmlContent);
};

module.exports = {
    sendEmail,
    sendQuoteStatusEmail,
    sendOrderStatusEmail
};
