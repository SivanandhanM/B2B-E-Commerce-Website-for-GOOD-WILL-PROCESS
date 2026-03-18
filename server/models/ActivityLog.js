const mongoose = require('mongoose');

const ActivityLogSchema = new mongoose.Schema({
    admin: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    action: {
        type: String,
        required: true,
        enum: [
            'LOGIN',
            'LOGOUT',
            'CREATE_USER',
            'UPDATE_USER',
            'DELETE_USER',
            'ACTIVATE_USER',
            'DEACTIVATE_USER',
            'CREATE_QUOTE',
            'UPDATE_QUOTE',
            'DELETE_QUOTE',
            'APPROVE_QUOTE',
            'REJECT_QUOTE',
            'CREATE_ORDER',
            'UPDATE_ORDER',
            'DELETE_ORDER',
            'UPDATE_ORDER_STATUS',
            'CREATE_SERVICE',
            'UPDATE_SERVICE',
            'DELETE_SERVICE',
            'UPDATE_PAYMENT',
            'CHANGE_PASSWORD',
            'UPDATE_SETTINGS',
            'EXPORT_DATA',
            'OTHER'
        ]
    },
    targetModel: {
        type: String,
        enum: ['User', 'Quote', 'Order', 'Service', 'Payment', 'Settings', 'None'],
        default: 'None'
    },
    targetId: {
        type: mongoose.Schema.Types.ObjectId,
        default: null
    },
    details: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },
    ipAddress: {
        type: String
    },
    userAgent: {
        type: String
    },
    timestamp: {
        type: Date,
        default: Date.now,
        index: true
    }
});

// Index for efficient querying
ActivityLogSchema.index({ admin: 1, timestamp: -1 });
ActivityLogSchema.index({ action: 1, timestamp: -1 });

module.exports = mongoose.model('ActivityLog', ActivityLogSchema);
