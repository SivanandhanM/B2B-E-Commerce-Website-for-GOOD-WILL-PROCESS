const mongoose = require('mongoose');

const QuoteSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User ID is required']
    },
    serviceType: {
        type: String,
        required: [true, 'Service type is required'],
        trim: true
    },
    quantity: {
        type: Number,
        required: [true, 'Quantity is required'],
        min: [0.1, 'Quantity must be greater than 0']
    },
    unit: {
        type: String,
        enum: ['kg', 'meter', 'batch', 'piece'],
        required: [true, 'Unit is required']
    },
    expectedPrice: {
        type: Number,
        min: [0, 'Price cannot be negative']
    },
    adminPrice: {
        type: Number,
        min: [0, 'Admin price cannot be negative']
    },
    status: {
        type: String,
        enum: ['PENDING', 'REVIEWED', 'ACCEPTED', 'REJECTED'],
        default: 'PENDING'
    },
    adminRemarks: {
        type: String,
        trim: true
    },
    notes: {
        type: String,
        trim: true
    },
    linkedOrderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order'
    },
    material: {
        type: String,
        trim: true
    },
    color: {
        type: String,
        trim: true
    },
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    reviewedAt: Date,
    acceptedAt: Date,
    rejectedAt: Date,
    timeline: [
        {
            action: String,
            timestamp: { type: Date, default: Date.now },
            performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
        }
    ],
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Index for faster queries
QuoteSchema.index({ userId: 1, createdAt: -1 });
QuoteSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Quote', QuoteSchema);
