const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const { verifyToken, verifyAdmin, verifyUser } = require('../middlewares/auth');
const { sendOrderStatusEmail, sendEmail } = require('../utils/emailService');
const { generateInvoicePDF } = require('../services/pdfService');

// CREATE ORDER (User only)
router.post('/', verifyToken, verifyUser, async (req, res) => {
  try {
    const { items, totalAmount, shippingAddress, paymentMethod } = req.body;

    // Validation
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Order must contain items' });
    }

    if (!totalAmount || !shippingAddress || !paymentMethod) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // Check stock availability
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product || product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product?.name || 'product'}`
        });
      }
    }

    // Create order
    const order = new Order({
      userId: req.user.id,
      items,
      totalAmount,
      shippingAddress,
      paymentMethod,
      orderStatus: 'pending',
      timeline: [{ status: 'pending', note: 'Order placed successfully' }]
    });

    await order.save();

    // Update product stock
    for (const item of items) {
      await Product.findByIdAndUpdate(
        item.productId,
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
    }

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      order
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ success: false, message: 'Error creating order' });
  }
});

// GET USER'S ORDERS
router.get('/user/my-orders', verifyToken, verifyUser, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id })
      .populate('items.productId', 'name price')
      .sort({ createdAt: -1 });

    res.json({ success: true, orders });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ success: false, message: 'Error fetching orders' });
  }
});

// GET ALL ORDERS (Admin only)
router.get('/', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    let filter = {};
    if (status) {
      filter.orderStatus = status;
    }

    const total = await Order.countDocuments(filter);
    const orders = await Order.find(filter)
      .populate('userId', 'name email phone')
      .populate('items.productId', 'name')
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      orders,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ success: false, message: 'Error fetching orders' });
  }
});

// GET SINGLE ORDER
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('userId', 'name email phone')
      .populate('items.productId', 'name price');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Check authorization
    if (order.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
    }

    res.json({ success: true, order });
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ success: false, message: 'Error fetching order' });
  }
});

// UPDATE ORDER STATUS (Admin only)
router.put('/:id/status', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { orderStatus, note } = req.body;

    if (!orderStatus) {
      return res.status(400).json({ success: false, message: 'Order status is required' });
    }

    const order = await Order.findById(req.params.id).populate('userId');
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Add to timeline
    order.timeline.push({
      status: orderStatus,
      note: note || `Status updated to ${orderStatus}`,
      timestamp: new Date()
    });

    order.orderStatus = orderStatus;
    order.updatedAt = new Date();

    await order.save();

    if (orderStatus) {
      sendOrderStatusEmail(order.userId, order, orderStatus, note).catch(err => console.error(err));
    }

    // Trigger invoice and email if order is completed
    if (orderStatus === 'completed') {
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

    res.json({
      success: true,
      message: 'Order status updated',
      order
    });
  } catch (error) {
    console.error('Error updating order:', error);
    res.status(500).json({ success: false, message: 'Error updating order' });
  }
});

// UPDATE PAYMENT STATUS (Admin only)
router.put('/:id/payment', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { paymentStatus } = req.body;

    if (!paymentStatus) {
      return res.status(400).json({ success: false, message: 'Payment status is required' });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { paymentStatus, updatedAt: new Date() },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.json({
      success: true,
      message: 'Payment status updated',
      order
    });
  } catch (error) {
    console.error('Error updating payment:', error);
    res.status(500).json({ success: false, message: 'Error updating payment' });
  }
});

module.exports = router;
