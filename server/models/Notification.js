const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User ID is required']
    },
    type: {
        type: String,
        enum: ['QUOTE_ACCEPTED', 'QUOTE_REJECTED', 'ORDER_READY', 'ORDER_SHIPPED', 'ORDER_DELIVERED', 'PAYMENT_RECEIVED', 'SYSTEM'],
        required: [true, 'Notification type is required']
    },
    title: {
        type: String,
        required: [true, 'Title is required']
    },
    message: {
        type: String,
        required: [true, 'Message is required']
    },
    reference: {
        quoteId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Quote'
        },
        orderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Order'
        },
        paymentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Payment'
        }
    },
    isRead: {
        type: Boolean,
        default: false
    },
    emailSent: {
        type: Boolean,
        default: false
    },
    emailAddress: {
        type: String
    },
    emailSentAt: Date,
    emailError: String,
    createdAt: {
        type: Date,
        default: Date.now,
        index: true
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

// Index for faster queries
NotificationSchema.index({ userId: 1, createdAt: -1 });
NotificationSchema.index({ type: 1, createdAt: -1 });
NotificationSchema.index({ isRead: 1, userId: 1 });

module.exports = mongoose.model('Notification', NotificationSchema);
