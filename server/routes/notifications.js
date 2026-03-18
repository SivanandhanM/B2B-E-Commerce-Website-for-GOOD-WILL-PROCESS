const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const { verifyToken, verifyAdmin, verifyUser } = require('../middlewares/auth');

// Get all notifications for user
router.get('/', verifyToken, verifyUser, async (req, res) => {
    try {
        const { limit = 20, skip = 0, unreadOnly = false } = req.query;
        
        let query = { userId: req.user.id };
        
        if (unreadOnly === 'true') {
            query.isRead = false;
        }

        const total = await Notification.countDocuments(query);
        const notifications = await Notification.find(query)
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .skip(parseInt(skip))
            .populate('reference.quoteId', 'serviceType quantity unit adminPrice')
            .populate('reference.orderId', 'totalAmount orderStatus');

        res.json({
            success: true,
            total,
            notifications
        });
    } catch (error) {
        console.error('Error fetching notifications:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch notifications',
            error: error.message
        });
    }
});

// Get unread notification count
router.get('/count/unread', verifyToken, verifyUser, async (req, res) => {
    try {
        const count = await Notification.countDocuments({
            userId: req.user.id,
            isRead: false
        });

        res.json({
            success: true,
            unreadCount: count
        });
    } catch (error) {
        console.error('Error getting unread count:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get unread count'
        });
    }
});

// Mark notification as read
router.put('/:id/read', verifyToken, verifyUser, async (req, res) => {
    try {
        const notification = await Notification.findById(req.params.id);

        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }

        if (notification.userId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        notification.isRead = true;
        await notification.save();

        res.json({
            success: true,
            message: 'Notification marked as read',
            notification
        });
    } catch (error) {
        console.error('Error marking notification as read:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to mark notification as read'
        });
    }
});

// Mark all notifications as read
router.put('/read/all', verifyToken, verifyUser, async (req, res) => {
    try {
        await Notification.updateMany(
            { userId: req.user.id, isRead: false },
            { isRead: true }
        );

        res.json({
            success: true,
            message: 'All notifications marked as read'
        });
    } catch (error) {
        console.error('Error marking all as read:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to mark all as read'
        });
    }
});

// Admin: Create notification for user
router.post('/admin/send', verifyToken, verifyAdmin, async (req, res) => {
    try {
        const { userId, type, title, message, reference } = req.body;

        const notification = new Notification({
            userId,
            type,
            title,
            message,
            reference,
            emailSent: true // Assuming email will be sent
        });

        await notification.save();

        // Notify user via socket
        if (req.io) {
            req.io.to(`user_${userId}`).emit('new_notification', {
                type: 'NOTIFICATION',
                notification
            });
        }

        res.json({
            success: true,
            message: 'Notification created and sent',
            notification
        });
    } catch (error) {
        console.error('Error creating notification:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create notification'
        });
    }
});

module.exports = router;
