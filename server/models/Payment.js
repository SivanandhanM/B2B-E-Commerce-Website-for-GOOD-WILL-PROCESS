const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: true
    },
    buyer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    status: {
        type: String,
        enum: ['pending', 'completed', 'failed', 'refunded', 'cancelled'],
        default: 'pending',
        index: true
    },
    method: {
        type: String,
        enum: ['razorpay', 'stripe', 'cod', 'wallet', 'bank_transfer', 'other'],
        required: true
    },
    transactionId: {
        type: String,
        unique: true,
        sparse: true // Allows multiple null values
    },
    razorpayOrderId: {
        type: String
    },
    razorpayPaymentId: {
        type: String
    },
    razorpaySignature: {
        type: String
    },
    metadata: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },
    failureReason: {
        type: String
    },
    refundAmount: {
        type: Number,
        default: 0
    },
    refundReason: {
        type: String
    },
    paidAt: {
        type: Date
    },
    refundedAt: {
        type: Date
    },
    createdAt: {
        type: Date,
        default: Date.now,
        index: true
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update timestamp on save
PaymentSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    if (typeof next === 'function') {
        next();
    }
});

// Indexes for efficient querying
PaymentSchema.index({ buyer: 1, createdAt: -1 });
PaymentSchema.index({ status: 1, createdAt: -1 });
PaymentSchema.index({ method: 1, createdAt: -1 });

module.exports = mongoose.model('Payment', PaymentSchema);
