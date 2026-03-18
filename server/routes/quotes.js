const express = require('express');
const router = express.Router();
const Quote = require('../models/Quote');
const Order = require('../models/Order');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { verifyToken, verifyAdmin, verifyUser } = require('../middlewares/auth');
const { sendEmailNotification, generateEmailTemplate } = require('../utils/emailService');

// ============================================
// USER ROUTES
// ============================================

// Create Quote Request (User)
router.post('/', verifyToken, verifyUser, async (req, res) => {
    try {
        const { serviceType, quantity, unit, expectedPrice, notes, material, color } = req.body;

        // Validation
        if (!serviceType || !quantity || !unit) {
            return res.status(400).json({
                message: 'Missing required fields: serviceType, quantity, unit'
            });
        }

        if (quantity <= 0) {
            return res.status(400).json({ message: 'Quantity must be greater than 0' });
        }

        if (quantity < 1) {
            return res.status(400).json({ message: 'Minimum quantity is 1 kg' });
        }

        const newQuote = new Quote({
            userId: req.user.id,
            serviceType: serviceType.trim(),
            quantity,
            unit,
            expectedPrice: expectedPrice || null,
            notes: notes?.trim() || '',
            material: material?.trim() || '',
            color: color?.trim() || '',
            timeline: [
                {
                    action: 'Quote Submitted',
                    performedBy: req.user.id
                }
            ]
        });

        const savedQuote = await newQuote.save();
        await savedQuote.populate('userId', 'name email phone companyName');

        // Notify Admin
        if (req.io) {
            req.io.to('admin_room').emit('quote_update', {
                type: 'NEW_QUOTE',
                quote: savedQuote
            });
        }

        res.status(201).json({
            message: 'Quote request submitted successfully',
            quote: savedQuote
        });
    } catch (error) {
        console.error('Error creating quote:', error);
        res.status(500).json({
            message: 'Failed to create quote',
            error: error.message
        });
    }
});

// Get User's Own Quotes
router.get('/user/my-quotes', verifyToken, verifyUser, async (req, res) => {
    try {
        const quotes = await Quote.find({ userId: req.user.id })
            .populate('userId', 'name email phone')
            .populate('reviewedBy', 'name email')
            .populate('linkedOrderId', 'totalAmount orderStatus')
            .sort({ createdAt: -1 });

        res.json(quotes);
    } catch (error) {
        console.error('Error fetching quotes:', error);
        res.status(500).json({
            message: 'Failed to fetch quotes',
            error: error.message
        });
    }
});

// Get User's Quotes by Status
router.get('/user/by-status/:status', verifyToken, verifyUser, async (req, res) => {
    try {
        const { status } = req.params;
        const allowedStatuses = ['PENDING', 'ACCEPTED', 'REJECTED'];

        if (!allowedStatuses.includes(status.toUpperCase())) {
            return res.status(400).json({
                message: `Invalid status. Allowed: ${allowedStatuses.join(', ')}`
            });
        }

        const quotes = await Quote.find({ 
            userId: req.user.id,
            status: status.toUpperCase()
        })
            .populate('userId', 'name email phone')
            .populate('reviewedBy', 'name email')
            .populate('linkedOrderId', 'totalAmount orderStatus')
            .sort({ createdAt: -1 });

        res.json(quotes);
    } catch (error) {
        console.error('Error fetching quotes by status:', error);
        res.status(500).json({
            message: 'Failed to fetch quotes',
            error: error.message
        });
    }
});

// Get Single Quote (User - own only)
router.get('/:id/user', verifyToken, verifyUser, async (req, res) => {
    try {
        const quote = await Quote.findById(req.params.id)
            .populate('userId', 'name email phone')
            .populate('reviewedBy', 'name email')
            .populate('timeline.performedBy', 'name email');

        if (!quote) {
            return res.status(404).json({ message: 'Quote not found' });
        }

        // Check ownership
        if (quote.userId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to view this quote' });
        }

        res.json(quote);
    } catch (error) {
        console.error('Error fetching quote:', error);
        res.status(500).json({
            message: 'Failed to fetch quote',
            error: error.message
        });
    }
});

// ============================================
// ADMIN ROUTES
// ============================================

// Get All Quotes (Admin only)
router.get('/', verifyToken, verifyAdmin, async (req, res) => {
    try {
        const { status } = req.query;
        
        let query = {};
        if (status) {
            query.status = status.toUpperCase();
        }

        const quotes = await Quote.find(query)
            .populate('userId', 'name email phone companyName')
            .populate('reviewedBy', 'name email')
            .populate('timeline.performedBy', 'name email')
            .sort({ createdAt: -1 });

        res.json(quotes);
    } catch (error) {
        console.error('Error fetching quotes:', error);
        res.status(500).json({
            message: 'Failed to fetch quotes',
            error: error.message
        });
    }
});

// Get Quote by ID (Admin)
router.get('/:id', verifyToken, verifyAdmin, async (req, res) => {
    try {
        const quote = await Quote.findById(req.params.id)
            .populate('userId', 'name email phone companyName')
            .populate('reviewedBy', 'name email')
            .populate('timeline.performedBy', 'name email');

        if (!quote) {
            return res.status(404).json({ message: 'Quote not found' });
        }

        res.json(quote);
    } catch (error) {
        console.error('Error fetching quote:', error);
        res.status(500).json({
            message: 'Failed to fetch quote',
            error: error.message
        });
    }
});

// Accept Quote (Admin only)
router.put('/:id/accept', verifyToken, verifyAdmin, async (req, res) => {
    try {
        const { adminPrice, adminRemarks, shippingAddress, paymentMethod } = req.body;

        if (!adminPrice || adminPrice < 0) {
            return res.status(400).json({
                message: 'Valid admin price is required'
            });
        }

        const quote = await Quote.findById(req.params.id);
        if (!quote) {
            return res.status(404).json({ message: 'Quote not found' });
        }

        if (quote.status !== 'PENDING') {
            return res.status(400).json({
                message: `Cannot accept quote with status ${quote.status}`
            });
        }

        // Get user details
        const user = await User.findById(quote.userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Update quote
        quote.status = 'ACCEPTED';
        quote.adminPrice = adminPrice;
        quote.adminRemarks = adminRemarks || '';
        quote.reviewedBy = req.user.id;
        quote.reviewedAt = new Date();
        quote.acceptedAt = new Date();
        quote.timeline.push({
            action: 'Quote Accepted',
            performedBy: req.user.id
        });

        await quote.save();
        await quote.populate('userId', 'name email phone');
        await quote.populate('reviewedBy', 'name email');

        // Create Order from Quote
        const order = new Order({
            userId: quote.userId,
            linkedQuoteId: quote._id,
            items: [{
                productName: quote.serviceType,
                quantity: quote.quantity,
                price: adminPrice,
                subtotal: adminPrice * quote.quantity
            }],
            totalAmount: adminPrice * quote.quantity,
            shippingAddress: shippingAddress || {
                street: user.address?.street || 'Not provided',
                city: user.address?.city || 'Not provided',
                state: user.address?.state || 'Not provided',
                zipCode: user.address?.zipCode || '000000',
                country: user.address?.country || 'India'
            },
            paymentMethod: paymentMethod || 'bank_transfer',
            orderStatus: 'confirmed',
            timeline: [
                {
                    status: 'confirmed',
                    note: 'Order created from accepted quote'
                }
            ]
        });

        await order.save();
        quote.linkedOrderId = order._id;
        await quote.save();

        // Create Notification for User
        const emailTemplate = generateEmailTemplate('QUOTE_ACCEPTED', {
            quoteId: quote._id,
            userName: user.name,
            serviceType: quote.serviceType,
            quantity: quote.quantity,
            unit: quote.unit,
            adminPrice: adminPrice,
            adminRemarks: quote.adminRemarks
        });

        const notification = new Notification({
            userId: quote.userId,
            type: 'QUOTE_ACCEPTED',
            title: `Quote Accepted - ${quote.serviceType}`,
            message: `Your quote request has been accepted! Price: ₹${adminPrice}. Check your orders in progress.`,
            reference: {
                quoteId: quote._id,
                orderId: order._id
            },
            emailAddress: user.email,
            emailSent: true
        });

        await notification.save();

        // Send Email
        await sendEmailNotification({
            to: user.email,
            subject: emailTemplate.subject,
            message: emailTemplate.message,
            type: 'QUOTE_ACCEPTED',
            userName: user.name,
            actionDetails: {
                quoteId: quote._id,
                price: adminPrice
            }
        });

        // Notify User via Socket
        if (req.io) {
            req.io.to(`user_${quote.userId}`).emit('quote_update', {
                type: 'QUOTE_ACCEPTED',
                quote,
                order,
                notification
            });
        }

        res.json({
            message: 'Quote accepted successfully and order created',
            quote,
            order,
            notification
        });
    } catch (error) {
        console.error('Error accepting quote:', error);
        res.status(500).json({
            message: 'Failed to accept quote',
            error: error.message
        });
    }
});

// Reject Quote (Admin only)
router.put('/:id/reject', verifyToken, verifyAdmin, async (req, res) => {
    try {
        const { adminRemarks } = req.body;

        if (!adminRemarks || !adminRemarks.trim()) {
            return res.status(400).json({
                message: 'Rejection remarks are required'
            });
        }

        const quote = await Quote.findById(req.params.id);
        if (!quote) {
            return res.status(404).json({ message: 'Quote not found' });
        }

        if (quote.status !== 'PENDING') {
            return res.status(400).json({
                message: `Cannot reject quote with status ${quote.status}`
            });
        }

        // Get user details
        const user = await User.findById(quote.userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Update quote
        quote.status = 'REJECTED';
        quote.adminRemarks = adminRemarks.trim();
        quote.reviewedBy = req.user.id;
        quote.reviewedAt = new Date();
        quote.rejectedAt = new Date();
        quote.timeline.push({
            action: 'Quote Rejected',
            performedBy: req.user.id
        });

        await quote.save();
        await quote.populate('userId', 'name email phone');
        await quote.populate('reviewedBy', 'name email');

        // Create Notification for User
        const emailTemplate = generateEmailTemplate('QUOTE_REJECTED', {
            quoteId: quote._id,
            userName: user.name,
            serviceType: quote.serviceType,
            quantity: quote.quantity,
            unit: quote.unit,
            adminRemarks: adminRemarks
        });

        const notification = new Notification({
            userId: quote.userId,
            type: 'QUOTE_REJECTED',
            title: `Quote Request - ${quote.serviceType}`,
            message: `Your quote request has been reviewed. Reason: ${adminRemarks}`,
            reference: {
                quoteId: quote._id
            },
            emailAddress: user.email,
            emailSent: true
        });

        await notification.save();

        // Send Email
        await sendEmailNotification({
            to: user.email,
            subject: emailTemplate.subject,
            message: emailTemplate.message,
            type: 'QUOTE_REJECTED',
            userName: user.name,
            actionDetails: {
                quoteId: quote._id,
                reason: adminRemarks
            }
        });

        // Notify User via Socket
        if (req.io) {
            req.io.to(`user_${quote.userId}`).emit('quote_update', {
                type: 'QUOTE_REJECTED',
                quote,
                notification
            });
        }

        res.json({
            message: 'Quote rejected successfully',
            quote,
            notification
        });
    } catch (error) {
        console.error('Error rejecting quote:', error);
        res.status(500).json({
            message: 'Failed to reject quote',
            error: error.message
        });
    }
});

// Update Quote Details (Admin only) - before acceptance
router.put('/:id', verifyToken, verifyAdmin, async (req, res) => {
    try {
        const { adminPrice, adminRemarks } = req.body;

        const quote = await Quote.findById(req.params.id);
        if (!quote) {
            return res.status(404).json({ message: 'Quote not found' });
        }

        if (quote.status !== 'PENDING') {
            return res.status(400).json({
                message: 'Can only edit quotes with PENDING status'
            });
        }

        if (adminPrice !== undefined && adminPrice >= 0) {
            quote.adminPrice = adminPrice;
        }
        if (adminRemarks !== undefined) {
            quote.adminRemarks = adminRemarks.trim();
        }

        quote.updatedAt = new Date();
        await quote.save();
        await quote.populate('userId', 'name email');

        res.json({
            message: 'Quote updated successfully',
            quote
        });
    } catch (error) {
        console.error('Error updating quote:', error);
        res.status(500).json({
            message: 'Failed to update quote',
            error: error.message
        });
    }
});

module.exports = router;
