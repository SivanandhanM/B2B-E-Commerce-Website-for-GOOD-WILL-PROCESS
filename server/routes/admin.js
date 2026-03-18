const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Quote = require('../models/Quote');
const Order = require('../models/Order');
const Service = require('../models/Service');
const Payment = require('../models/Payment');
const ActivityLog = require('../models/ActivityLog');
const adminAuth = require('../middlewares/adminAuth');
const { sendQuoteStatusEmail, sendOrderStatusEmail, sendEmail } = require('../utils/emailService');
const { generateInvoicePDF } = require('../services/pdfService');

// Helper function to log admin activity
const logActivity = async (adminId, action, targetModel = 'None', targetId = null, details = {}, req = null) => {
    try {
        const log = new ActivityLog({
            admin: adminId,
            action,
            targetModel,
            targetId,
            details,
            ipAddress: req?.ip || req?.connection?.remoteAddress,
            userAgent: req?.get('user-agent')
        });
        await log.save();
    } catch (err) {
        console.error('Error logging activity:', err);
    }
};

// ============ AUTHENTICATION ROUTES ============

/**
 * @route   POST /api/admin/auth/login
 * @desc    Admin login
 * @access  Public
 */
router.post('/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide email and password' });
        }

        // Find user
        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Check if user is admin
        if (user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
        }

        // Check if account is active
        if (user.status === 'inactive') {
            return res.status(403).json({ message: 'Account is inactive. Please contact support.' });
        }

        // Verify password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Update last login
        user.lastLogin = new Date();
        await user.save();

        // Create JWT
        const payload = {
            user: {
                id: user.id,
                role: user.role
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: '8h' }, // 8 hour expiry for admin sessions
            async (err, token) => {
                if (err) throw err;

                // Log admin login
                await logActivity(user.id, 'LOGIN', 'None', null, { email }, req);

                res.json({
                    token,
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        role: user.role
                    }
                });
            }
        );
    } catch (err) {
        console.error('Admin login error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

/**
 * @route   POST /api/admin/auth/logout
 * @desc    Admin logout (log activity)
 * @access  Private (Admin)
 */
router.post('/auth/logout', adminAuth, async (req, res) => {
    try {
        await logActivity(req.user.id, 'LOGOUT', 'None', null, {}, req);
        res.json({ message: 'Logged out successfully' });
    } catch (err) {
        console.error('Logout error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

/**
 * @route   POST /api/admin/auth/change-password
 * @desc    Change admin password
 * @access  Private (Admin)
 */
router.post('/auth/change-password', adminAuth, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ message: 'Please provide current and new password' });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({ message: 'Password must be at least 8 characters long' });
        }

        const user = await User.findById(req.user.id);

        // Verify current password
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Current password is incorrect' });
        }

        // Hash new password
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        await user.save();

        await logActivity(req.user.id, 'CHANGE_PASSWORD', 'None', null, {}, req);

        res.json({ message: 'Password changed successfully' });
    } catch (err) {
        console.error('Change password error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

/**
 * @route   GET /api/admin/auth/verify
 * @desc    Verify admin token and get user info
 * @access  Private (Admin)
 */
router.get('/auth/verify', adminAuth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json({ user });
    } catch (err) {
        console.error('Verify token error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// ============ DASHBOARD STATISTICS ============

/**
 * @route   GET /api/admin/dashboard/stats
 * @desc    Get dashboard overview statistics
 * @access  Private (Admin)
 */
router.get('/dashboard/stats', adminAuth, async (req, res) => {
    try {
        // Get counts
        const totalUsers = await User.countDocuments({ role: 'user' });
        const activeUsers = await User.countDocuments({ role: 'user', status: 'active' });
        const totalQuotes = await Quote.countDocuments();
        const pendingQuotes = await Quote.countDocuments({ status: 'PENDING' });
        const totalOrders = await Order.countDocuments();
        // Active Orders (Not yet completed and NOT yet paid)
        const pendingOrders = await Order.countDocuments({ 
            orderStatus: { $nin: ['completed', 'delivered', 'cancelled'] },
            paymentStatus: { $ne: 'completed' }
        });
        // Completed Orders (Either marked as completed/delivered OR payment successful)
        const completedOrders = await Order.countDocuments({ 
            $or: [
                { orderStatus: { $in: ['completed', 'delivered'] } },
                { paymentStatus: 'completed' }
            ]
        });

        // Get recent activity (last 10)
        const recentActivity = await ActivityLog.find()
            .sort({ timestamp: -1 })
            .limit(10)
            .populate('admin', 'name email')
            .lean();

        // Calculate revenue (from confirmed orders)
        const revenueData = await Order.aggregate([
            { $match: { orderStatus: { $nin: ['pending', 'cancelled'] } } },
            { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ]);
        const totalRevenue = revenueData.length > 0 ? revenueData[0].total : 0;

        // Get recent quotes and orders
        const recentQuotes = await Quote.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('userId', 'name email companyName')
            .lean();

        const recentOrders = await Order.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('userId', 'name email companyName')
            .lean();

        res.json({
            stats: {
                totalUsers,
                activeUsers,
                totalQuotes,
                pendingQuotes,
                totalOrders,
                pendingOrders,
                completedOrders,
                totalRevenue
            },
            recentActivity,
            recentQuotes,
            recentOrders
        });
    } catch (err) {
        console.error('Dashboard stats error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// ============ USER MANAGEMENT ============

/**
 * @route   GET /api/admin/users
 * @desc    Get all users with pagination and filters
 * @access  Private (Admin)
 */
router.get('/users', adminAuth, async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '', status = '', role = 'user' } = req.query;

        // Build query
        const query = { role }; // Default to users only

        if (status) {
            query.status = status;
        }

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { companyName: { $regex: search, $options: 'i' } }
            ];
        }

        const users = await User.find(query)
            .select('-password')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .lean();

        const total = await User.countDocuments(query);

        res.json({
            users,
            totalPages: Math.ceil(total / limit),
            currentPage: parseInt(page),
            total
        });
    } catch (err) {
        console.error('Get users error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

/**
 * @route   GET /api/admin/users/:id
 * @desc    Get single user details
 * @access  Private (Admin)
 */
router.get('/users/:id', adminAuth, async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password').lean();

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Get user's quotes and orders
        const quotes = await Quote.find({ userId: req.params.id }).sort({ createdAt: -1 }).lean();
        const orders = await Order.find({ userId: req.params.id }).sort({ createdAt: -1 }).lean();

        res.json({ user, quotes, orders });
    } catch (err) {
        console.error('Get user error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

/**
 * @route   PUT /api/admin/users/:id/status
 * @desc    Update user status (activate/deactivate)
 * @access  Private (Admin)
 */
router.put('/users/:id/status', adminAuth, async (req, res) => {
    try {
        const { status } = req.body;

        if (!['active', 'inactive'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.status = status;
        await user.save();

        const action = status === 'active' ? 'ACTIVATE_USER' : 'DEACTIVATE_USER';
        await logActivity(req.user.id, action, 'User', user._id, { status }, req);

        res.json({ message: `User ${status}d successfully`, user });
    } catch (err) {
        console.error('Update user status error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

/**
 * @route   GET /api/admin/users/export/csv
 * @desc    Export users as CSV data
 * @access  Private (Admin)
 */
router.get('/users/export/csv', adminAuth, async (req, res) => {
    try {
        const users = await User.find({ role: 'user' })
            .select('-password')
            .sort({ createdAt: -1 })
            .lean();

        await logActivity(req.user.id, 'EXPORT_DATA', 'User', null, { type: 'CSV', count: users.length }, req);

        res.json({ users });
    } catch (err) {
        console.error('Export users error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// ============ QUOTE MANAGEMENT ============

/**
 * @route   GET /api/admin/quotes
 * @desc    Get all quotes with filters
 * @access  Private (Admin)
 */
router.get('/quotes', adminAuth, async (req, res) => {
    try {
        const { page = 1, limit = 10, status = '', search = '' } = req.query;

        const query = {};
        if (status) query.status = status.toUpperCase();

        const quotes = await Quote.find(query)
            .populate('userId', 'name email companyName phone')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .lean();

        const total = await Quote.countDocuments(query);

        res.json({
            quotes,
            totalPages: Math.ceil(total / limit),
            currentPage: parseInt(page),
            total
        });
    } catch (err) {
        console.error('Get quotes error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

/**
 * @route   PUT /api/admin/quotes/:id
 * @desc    Update quote (status, price, notes)
 * @access  Private (Admin)
 */
router.put('/quotes/:id', adminAuth, async (req, res) => {
    try {
        const { adminPrice, adminRemarks } = req.body;
        // Normalize status to UPPERCASE to match model enum
        const status = req.body.status ? req.body.status.toUpperCase() : undefined;

        const quote = await Quote.findById(req.params.id).populate('userId');
        if (!quote) {
            return res.status(404).json({ message: 'Quote not found' });
        }

        if (status) quote.status = status;
        if (adminPrice !== undefined) quote.adminPrice = adminPrice;
        if (adminRemarks !== undefined) quote.adminRemarks = adminRemarks;

        // Set review metadata
        if (status === 'REVIEWED' || status === 'ACCEPTED' || status === 'REJECTED') {
            quote.reviewedBy = req.user.id;
            quote.reviewedAt = new Date();
        }
        if (status === 'ACCEPTED') quote.acceptedAt = new Date();
        if (status === 'REJECTED') quote.rejectedAt = new Date();

        quote.updatedAt = Date.now();
        await quote.save();

        // Sync price with existing order if applicable
        if (quote.linkedOrderId) {
            try {
                const existingOrder = await Order.findById(quote.linkedOrderId);
                if (existingOrder && (existingOrder.orderStatus === 'confirmed' || existingOrder.orderStatus === 'pending')) {
                    const quotePrice = adminPrice || quote.adminPrice || quote.expectedPrice || 0;
                    existingOrder.totalAmount = quotePrice;
                    if (existingOrder.items && existingOrder.items.length > 0) {
                        existingOrder.items[0].price = quotePrice;
                        existingOrder.items[0].subtotal = quotePrice;
                    }
                    await existingOrder.save();
                }
            } catch (syncErr) {
                console.error('Error syncing quote price to order:', syncErr);
            }
        }

        // If quote is ACCEPTED, create an Order
        if (status === 'ACCEPTED' && !quote.linkedOrderId) {
            try {
                const quotePrice = adminPrice || quote.expectedPrice || 0;

                const newOrder = new Order({
                    userId: quote.userId._id,
                    linkedQuoteId: quote._id,
                    items: [{
                        productName: `${quote.serviceType} - ${quote.material || 'Standard'} (${quote.color || 'Natural'})`,
                        quantity: quote.quantity,
                        price: quotePrice
                    }],
                    totalAmount: quotePrice,
                    shippingAddress: {
                        street: 'To be updated by customer',
                        city: 'TBD',
                        state: 'TBD',
                        zipCode: '000000',
                        country: 'India'
                    },
                    paymentMethod: 'bank_transfer',
                    orderStatus: 'confirmed',
                    paymentStatus: 'pending',
                    notes: `Created from Quote #${quote._id}. Service: ${quote.serviceType}. Material: ${quote.material || 'N/A'}, Color: ${quote.color || 'N/A'}, Quantity: ${quote.quantity} ${quote.unit}`,
                    timeline: [{
                        status: 'confirmed',
                        timestamp: new Date(),
                        note: 'Order created from accepted quote'
                    }]
                });

                const savedOrder = await newOrder.save();
                quote.linkedOrderId = savedOrder._id;
                await quote.save();

                // Emit socket event to user
                if (req.io) {
                    req.io.to(`user_${quote.userId._id}`).emit('quote_accepted', {
                        quoteId: quote._id,
                        orderId: savedOrder._id,
                        message: 'Your quote has been accepted and converted to an order'
                    });
                }
            } catch (orderError) {
                console.error('Error creating order from accepted quote:', orderError);
            }
        } else if (status === 'REJECTED') {
            if (req.io) {
                req.io.to(`user_${quote.userId._id}`).emit('quote_rejected', {
                    quoteId: quote._id,
                    message: 'Your quote has been rejected',
                    remarks: adminRemarks
                });
            }
        } else if (status === 'PENDING' || status === 'REVIEWED') {
            if (req.io) {
                req.io.to(`user_${quote.userId._id}`).emit('quote_updated', {
                    quoteId: quote._id,
                    status: quote.status,
                    message: 'Your quote has been updated by admin'
                });
            }
        }

        if (status) {
            // Send email notification (non-blocking in the background or await, let's await to be safe or just trigger it)
            sendQuoteStatusEmail(quote.userId, quote, status, adminRemarks).catch(err => console.error(err));
        }

        await logActivity(req.user.id, 'UPDATE_QUOTE', 'Quote', quote._id, { status, adminPrice, adminRemarks }, req);

        res.json({ message: 'Quote updated successfully', quote });
    } catch (err) {
        console.error('Update quote error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// ============ ORDER MANAGEMENT ============

/**
 * @route   GET /api/admin/orders
 * @desc    Get all orders with filters
 * @access  Private (Admin)
 */
router.get('/orders', adminAuth, async (req, res) => {
    try {
        const { page = 1, limit = 10, status = '' } = req.query;

        const query = {};
        if (status) query.orderStatus = status;

        const orders = await Order.find(query)
            .populate('userId', 'name email companyName phone')
            .populate('linkedQuoteId')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .lean();

        const total = await Order.countDocuments(query);

        res.json({
            orders,
            totalPages: Math.ceil(total / limit),
            currentPage: parseInt(page),
            total
        });
    } catch (err) {
        console.error('Get orders error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

/**
 * @route   PUT /api/admin/orders/:id/status
 * @desc    Update order status
 * @access  Private (Admin)
 */
router.put('/orders/:id/status', adminAuth, async (req, res) => {
    try {
        // Accept both 'status' and 'orderStatus' from frontend for compatibility
        const newStatus = req.body.orderStatus || req.body.status;
        const note = req.body.note;

        const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled',
            'dyeing', 'washing', 'drying', 'quality_check', 'dispatched', 'completed'];
        if (!newStatus || !validStatuses.includes(newStatus)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const order = await Order.findById(req.params.id).populate('userId');
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        order.orderStatus = newStatus;
        order.timeline.push({
            status: newStatus,
            timestamp: new Date(),
            note: note || `Order status updated to ${newStatus}`
        });
        order.updatedAt = Date.now();
        await order.save();

        // Emit socket event to buyer
        if (req.io) {
            req.io.to(`user_${order.userId}`).emit('order_status_updated', {
                orderId: order._id,
                status: newStatus,
                message: `Your order status has been updated to ${newStatus}`
            });
        }

        // Send email notification
        if (newStatus) {
            sendOrderStatusEmail(order.userId, order, newStatus, note).catch(err => console.error(err));
        }

        // Trigger invoice and email if order is completed
        if (newStatus === 'completed') {
            try {
                const filePath = await generateInvoicePDF(order);
                const subject = "Your Dyeing Order is Completed – Invoice Attached | Good Will Process";
                const htmlContent = `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
                        <h2 style="color: #6d28d9;">Order Completed!</h2>
                        <p>Dear <strong>${order.userId.name || 'Customer'}</strong>,</p>
                        <p>Your dyeing order has been completed successfully.</p>
                        <p>Please find the attached invoice for your records.</p>
                        <p>Thank you for choosing Good Will Process.</p>
                        <hr style="border: 0; border-top: 1px solid #e0e0e0; margin: 20px 0;">
                        <p style="font-size: 12px; color: #6b7280; text-align: center;">This is an automated notification.</p>
                    </div>
                `;
                const attachments = [{
                    filename: `invoice_${order._id}.pdf`,
                    path: filePath
                }];
                await sendEmail(order.userId.email, subject, htmlContent, attachments);
            } catch (err) {
                console.error('Error generating or sending invoice:', err);
            }
        }

        await logActivity(req.user.id, 'UPDATE_ORDER_STATUS', 'Order', order._id, { status: newStatus, note }, req);

        res.json({ message: 'Order status updated successfully', order });
    } catch (err) {
        console.error('Update order status error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// ============ SERVICE MANAGEMENT ============

/**
 * @route   GET /api/admin/services
 * @desc    Get all services
 * @access  Private (Admin)
 */
router.get('/services', adminAuth, async (req, res) => {
    try {
        const services = await Service.find().sort({ createdAt: -1 }).lean();
        res.json({ services });
    } catch (err) {
        console.error('Get services error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

/**
 * @route   POST /api/admin/services
 * @desc    Create new service
 * @access  Private (Admin)
 */
router.post('/services', adminAuth, async (req, res) => {
    try {
        const { name, description, category, basePrice, unit, isActive, imageUrl } = req.body;

        const service = new Service({
            name,
            description,
            category,
            basePrice,
            unit,
            isActive: isActive !== undefined ? isActive : true,
            imageUrl
        });

        await service.save();

        await logActivity(req.user.id, 'CREATE_SERVICE', 'Service', service._id, { name }, req);

        res.status(201).json({ message: 'Service created successfully', service });
    } catch (err) {
        console.error('Create service error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

/**
 * @route   PUT /api/admin/services/:id
 * @desc    Update service
 * @access  Private (Admin)
 */
router.put('/services/:id', adminAuth, async (req, res) => {
    try {
        const service = await Service.findById(req.params.id);
        if (!service) {
            return res.status(404).json({ message: 'Service not found' });
        }

        const { name, description, category, basePrice, unit, isActive, imageUrl } = req.body;

        if (name !== undefined) service.name = name;
        if (description !== undefined) service.description = description;
        if (category !== undefined) service.category = category;
        if (basePrice !== undefined) service.basePrice = basePrice;
        if (unit !== undefined) service.unit = unit;
        if (isActive !== undefined) service.isActive = isActive;
        if (imageUrl !== undefined) service.imageUrl = imageUrl;

        await service.save();

        await logActivity(req.user.id, 'UPDATE_SERVICE', 'Service', service._id, req.body, req);

        res.json({ message: 'Service updated successfully', service });
    } catch (err) {
        console.error('Update service error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

/**
 * @route   DELETE /api/admin/services/:id
 * @desc    Delete service
 * @access  Private (Admin)
 */
router.delete('/services/:id', adminAuth, async (req, res) => {
    try {
        const service = await Service.findById(req.params.id);
        if (!service) {
            return res.status(404).json({ message: 'Service not found' });
        }

        await Service.findByIdAndDelete(req.params.id);

        await logActivity(req.user.id, 'DELETE_SERVICE', 'Service', service._id, { name: service.name }, req);

        res.json({ message: 'Service deleted successfully' });
    } catch (err) {
        console.error('Delete service error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// ============ PAYMENT MANAGEMENT ============

/**
 * @route   GET /api/admin/payments
 * @desc    Get all payments with filters
 * @access  Private (Admin)
 */
router.get('/payments', adminAuth, async (req, res) => {
    try {
        const { page = 1, limit = 10, status = '', method = '' } = req.query;

        const query = {};
        if (status) query.paymentStatus = status;
        if (method) query.paymentMethod = method;

        const orders = await Order.find(query)
            .populate('userId', 'name email companyName')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .lean();

        const payments = orders.map(order => ({
            _id: order._id.toString(),
            transactionId: order._id.toString().slice(-8).toUpperCase(),
            buyer: order.userId,
            amount: order.totalAmount || 0,
            method: order.paymentMethod || 'other',
            status: order.paymentStatus || 'pending',
            createdAt: order.createdAt,
            paidAt: order.updatedAt
        }));

        const total = await Order.countDocuments(query);

        res.json({
            payments,
            totalPages: Math.ceil(total / limit),
            currentPage: parseInt(page),
            total
        });
    } catch (err) {
        console.error('Get payments error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

/**
 * @route   GET /api/admin/payments/export
 * @desc    Export payments data
 * @access  Private (Admin)
 */
router.get('/payments/export', adminAuth, async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('userId', 'name email companyName')
            .sort({ createdAt: -1 })
            .lean();

        const payments = orders.map(order => ({
            _id: order._id.toString(),
            transactionId: order._id.toString().slice(-8).toUpperCase(),
            buyer: order.userId,
            amount: order.totalAmount || 0,
            method: order.paymentMethod || 'other',
            status: order.paymentStatus || 'pending',
            createdAt: order.createdAt,
            paidAt: order.updatedAt
        }));

        await logActivity(req.user.id, 'EXPORT_DATA', 'Payment', null, { type: 'CSV', count: payments.length }, req);

        res.json({ payments });
    } catch (err) {
        console.error('Export payments error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// ============ REPORTS & ANALYTICS ============

/**
 * @route   GET /api/admin/reports/daily
 * @desc    Get daily report
 * @access  Private (Admin)
 */
router.get('/reports/daily', adminAuth, async (req, res) => {
    try {
        const { date } = req.query;
        const targetDate = date ? new Date(date) : new Date();
        const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
        const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

        const newUsers = await User.countDocuments({
            role: 'buyer',
            createdAt: { $gte: startOfDay, $lte: endOfDay }
        });

        const newQuotes = await Quote.countDocuments({
            createdAt: { $gte: startOfDay, $lte: endOfDay }
        });

        const newOrders = await Order.countDocuments({
            createdAt: { $gte: startOfDay, $lte: endOfDay }
        });

        const revenueData = await Order.aggregate([
            {
                $match: {
                    orderStatus: { $nin: ['pending', 'cancelled'] },
                    updatedAt: { $gte: startOfDay, $lte: endOfDay }
                }
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: '$totalAmount' }
                }
            }
        ]);

        const dailyRevenue = revenueData.length > 0 ? revenueData[0].total : 0;

        res.json({
            date: startOfDay,
            newUsers,
            newQuotes,
            newOrders,
            dailyRevenue
        });
    } catch (err) {
        console.error('Daily report error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

/**
 * @route   GET /api/admin/reports/monthly
 * @desc    Get monthly report
 * @access  Private (Admin)
 */
router.get('/reports/monthly', adminAuth, async (req, res) => {
    try {
        const { month, year } = req.query;
        const targetDate = new Date(year || new Date().getFullYear(), (month || new Date().getMonth()), 1);
        const startOfMonth = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);
        const endOfMonth = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0, 23, 59, 59, 999);

        const newUsers = await User.countDocuments({
            role: 'buyer',
            createdAt: { $gte: startOfMonth, $lte: endOfMonth }
        });

        const newQuotes = await Quote.countDocuments({
            createdAt: { $gte: startOfMonth, $lte: endOfMonth }
        });

        const newOrders = await Order.countDocuments({
            createdAt: { $gte: startOfMonth, $lte: endOfMonth }
        });

        const revenueData = await Order.aggregate([
            {
                $match: {
                    orderStatus: { $nin: ['pending', 'cancelled'] },
                    updatedAt: { $gte: startOfMonth, $lte: endOfMonth }
                }
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: '$totalAmount' }
                }
            }
        ]);

        const monthlyRevenue = revenueData.length > 0 ? revenueData[0].total : 0;

        res.json({
            month: targetDate.getMonth() + 1,
            year: targetDate.getFullYear(),
            newUsers,
            newQuotes,
            newOrders,
            monthlyRevenue
        });
    } catch (err) {
        console.error('Monthly report error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

/**
 * @route   GET /api/admin/activity-logs
 * @desc    Get activity logs
 * @access  Private (Admin)
 */
router.get('/activity-logs', adminAuth, async (req, res) => {
    try {
        const { page = 1, limit = 20, action = '' } = req.query;

        const query = {};
        if (action) query.action = action;

        const logs = await ActivityLog.find(query)
            .populate('admin', 'name email')
            .sort({ timestamp: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .lean();

        const total = await ActivityLog.countDocuments(query);

        res.json({
            logs,
            totalPages: Math.ceil(total / limit),
            currentPage: parseInt(page),
            total
        });
    } catch (err) {
        console.error('Get activity logs error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

/**
 * @route   GET /api/admin/reports/users
 * @desc    Get detailed users report
 * @access  Private (Admin)
 */
router.get('/reports/users', adminAuth, async (req, res) => {
    try {
        const users = await User.find({ role: 'user' }).select('-password').sort({ createdAt: -1 });
        res.json({ success: true, data: users });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

/**
 * @route   GET /api/admin/reports/quotes
 * @desc    Get detailed quotes report
 * @access  Private (Admin)
 */
router.get('/reports/quotes', adminAuth, async (req, res) => {
    try {
        const quotes = await Quote.find().populate('userId', 'name email').sort({ createdAt: -1 });
        res.json({ success: true, data: quotes });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

/**
 * @route   GET /api/admin/reports/orders
 * @desc    Get detailed orders report
 * @access  Private (Admin)
 */
router.get('/reports/orders', adminAuth, async (req, res) => {
    try {
        const orders = await Order.find().populate('userId', 'name email').sort({ createdAt: -1 });
        res.json({ success: true, data: orders });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

/**
 * @route   GET /api/admin/reports/orders/completed
 * @desc    Get detailed completed orders report
 * @access  Private (Admin)
 */
router.get('/reports/orders/completed', adminAuth, async (req, res) => {
    try {
        const orders = await Order.find({ orderStatus: 'completed' }).populate('userId', 'name email').sort({ createdAt: -1 });
        res.json({ success: true, data: orders });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

/**
 * @route   GET /api/admin/reports/payments
 * @desc    Get detailed payments report
 * @access  Private (Admin)
 */
router.get('/reports/payments', adminAuth, async (req, res) => {
    try {
        const orders = await Order.find({ paymentStatus: 'completed' }).populate('userId', 'name email').sort({ updatedAt: -1 });
        const payments = orders.map(order => ({
            orderId: order._id,
            user: order.userId,
            paymentMethod: order.paymentMethod,
            amount: order.totalAmount,
            status: order.paymentStatus,
            date: order.updatedAt
        }));
        res.json({ success: true, data: payments });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

/**
 * @route   GET /api/admin/reports/revenue
 * @desc    Get detailed revenue report
 * @access  Private (Admin)
 */
router.get('/reports/revenue', adminAuth, async (req, res) => {
    try {
        const revenueData = await Order.aggregate([
            { $match: { orderStatus: 'completed' } },
            { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } }
        ]);
        res.json({ 
            success: true, 
            data: {
                totalRevenue: revenueData.length > 0 ? revenueData[0].total : 0,
                completedOrdersCount: revenueData.length > 0 ? revenueData[0].count : 0
            } 
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
