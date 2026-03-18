const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const crypto = require('crypto');
const { verifyToken, verifyUser } = require('../middlewares/auth');
const Quote = require('../models/Quote');
const Order = require('../models/Order');
const Payment = require('../models/Payment');

// Initialize Razorpay (only used when real keys are set)
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'placeholder'
});

// ─────────────────────────────────────────────
// GET /api/payment/quote/:quoteId
// Fetches quote details for display on the payment page
// (does NOT call Razorpay — safe to call on page load)
// ─────────────────────────────────────────────
router.get('/quote/:quoteId', verifyToken, verifyUser, async (req, res) => {
    try {
        const quote = await Quote.findById(req.params.quoteId);
        if (!quote) {
            return res.status(404).json({ success: false, message: 'Quote not found' });
        }
        if (quote.userId.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }
        if (quote.status !== 'ACCEPTED') {
            return res.status(400).json({ success: false, message: 'Only accepted quotes can proceed to payment' });
        }
        res.json({
            success: true,
            quote: {
                _id: quote._id,
                serviceType: quote.serviceType,
                material: quote.material,
                quantity: quote.quantity,
                color: quote.color,
                adminPrice: quote.adminPrice,
                expectedPrice: quote.expectedPrice,
                createdAt: quote.createdAt
            }
        });
    } catch (err) {
        console.error('Fetch quote error:', err);
        res.status(500).json({ success: false, message: 'Failed to fetch quote details' });
    }
});

// ─────────────────────────────────────────────
// POST /api/payment/create-order
// Creates a Razorpay order from a quote
// ─────────────────────────────────────────────
router.post('/create-order', verifyToken, verifyUser, async (req, res) => {
    try {
        const { quoteId } = req.body;

        if (!quoteId) {
            return res.status(400).json({ success: false, message: 'Quote ID is required' });
        }

        const quote = await Quote.findById(quoteId);
        if (!quote) {
            return res.status(404).json({ success: false, message: 'Quote not found' });
        }

        if (quote.userId.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }

        if (quote.status !== 'ACCEPTED') {
            return res.status(400).json({ success: false, message: 'Only accepted quotes can be paid for' });
        }

        const amount = quote.adminPrice || quote.expectedPrice || 0;
        if (amount <= 0) {
            return res.status(400).json({ success: false, message: 'Invalid quote amount' });
        }

        // Create Razorpay order (amount in paise)
        const razorpayOrder = await razorpay.orders.create({
            amount: Math.round(amount * 100),
            currency: 'INR',
            receipt: `quote_${quoteId}`,
            notes: {
                quoteId: quoteId.toString(),
                userId: req.user.id,
                serviceType: quote.serviceType
            }
        });

        res.json({
            success: true,
            orderId: razorpayOrder.id,
            amount: razorpayOrder.amount,
            currency: razorpayOrder.currency,
            keyId: process.env.RAZORPAY_KEY_ID,
            quote: {
                _id: quote._id,
                serviceType: quote.serviceType,
                material: quote.material,
                quantity: quote.quantity,
                color: quote.color,
                adminPrice: quote.adminPrice,
                expectedPrice: quote.expectedPrice,
                createdAt: quote.createdAt
            }
        });
    } catch (err) {
        console.error('Create Razorpay order error:', err);
        res.status(500).json({ success: false, message: 'Failed to create payment order' });
    }
});

// ─────────────────────────────────────────────
// POST /api/payment/verify
// Verifies Razorpay signature, saves payment, creates order
// ─────────────────────────────────────────────
router.post('/verify', verifyToken, verifyUser, async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            quoteId
        } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !quoteId) {
            return res.status(400).json({ success: false, message: 'Missing payment verification data' });
        }

        // Verify Razorpay signature
        const expectedSig = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest('hex');

        if (expectedSig !== razorpay_signature) {
            return res.status(400).json({ success: false, message: 'Payment signature verification failed' });
        }

        const quote = await Quote.findById(quoteId);
        if (!quote) {
            return res.status(404).json({ success: false, message: 'Quote not found' });
        }

        const amount = quote.adminPrice || quote.expectedPrice || 0;

        let order;
        if (quote.linkedOrderId) {
            // Update existing order
            order = await Order.findById(quote.linkedOrderId);
            if (order) {
                order.paymentStatus = 'completed';
                order.paymentMethod = 'razorpay';
                order.orderStatus = 'confirmed';
                order.timeline.push({
                    status: 'confirmed',
                    timestamp: new Date(),
                    note: 'Payment received via Razorpay'
                });
                await order.save();
            }
        }

        if (!order) {
            // Create Order in DB if not already created by admin
            order = new Order({
                userId: req.user.id,
                linkedQuoteId: quoteId,
                items: [{
                    productName: quote.material || quote.serviceType,
                    quantity: quote.quantity,
                    price: amount,
                    subtotal: amount
                }],
                totalAmount: amount,
                shippingAddress: {
                    street: 'To be confirmed',
                    city: 'To be confirmed',
                    state: 'Tamil Nadu',
                    zipCode: '000000',
                    country: 'India'
                },
                paymentMethod: 'razorpay',
                paymentStatus: 'completed',
                orderStatus: 'confirmed',
                timeline: [
                    { status: 'confirmed', note: 'Payment received via Razorpay', timestamp: new Date() }
                ],
                notes: `Quote ID: ${quoteId} | Razorpay Payment: ${razorpay_payment_id}`
            });
            await order.save();
        }

        // Save Payment record
        const payment = new Payment({
            order: order._id,
            buyer: req.user.id,
            amount,
            status: 'completed',
            method: 'razorpay',
            transactionId: razorpay_payment_id,
            razorpayOrderId: razorpay_order_id,
            razorpayPaymentId: razorpay_payment_id,
            razorpaySignature: razorpay_signature,
            paidAt: new Date(),
            metadata: { quoteId }
        });

        await payment.save();

        if (!quote.linkedOrderId) {
            quote.linkedOrderId = order._id;
        }
        
        quote.timeline.push({
            action: 'ORDER_PLACED — Payment completed via Razorpay',
            timestamp: new Date()
        });
        await quote.save();

        res.json({
            success: true,
            message: 'Payment verified and order created/updated successfully',
            orderId: order._id
        });
    } catch (err) {
        console.error('Payment verification error:', err);
        res.status(500).json({ success: false, message: 'Payment verification failed' });
    }
});

// ─────────────────────────────────────────────
// POST /api/payment/cod
// Places an order via Cash on Delivery (no Razorpay)
// ─────────────────────────────────────────────
router.post('/cod', verifyToken, verifyUser, async (req, res) => {
    try {
        const { quoteId } = req.body;

        if (!quoteId) {
            return res.status(400).json({ success: false, message: 'Quote ID is required' });
        }

        const quote = await Quote.findById(quoteId);
        if (!quote) {
            return res.status(404).json({ success: false, message: 'Quote not found' });
        }

        if (quote.userId.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }

        if (quote.status !== 'ACCEPTED') {
            return res.status(400).json({ success: false, message: 'Only accepted quotes can be ordered' });
        }

        const amount = quote.adminPrice || quote.expectedPrice || 0;

        let order;
        if (quote.linkedOrderId) {
            // Update existing order to COD
            order = await Order.findById(quote.linkedOrderId);
            if (order) {
                order.paymentMethod = 'cod';
                order.paymentStatus = 'pending';
                order.orderStatus = 'confirmed';
                order.timeline.push({
                    status: 'confirmed',
                    timestamp: new Date(),
                    note: 'Order updated to Cash on Delivery'
                });
                await order.save();
            }
        }

        if (!order) {
            // Create Order if not exists
            order = new Order({
                userId: req.user.id,
                linkedQuoteId: quoteId,
                items: [{
                    productName: quote.material || quote.serviceType,
                    quantity: quote.quantity,
                    price: amount,
                    subtotal: amount
                }],
                totalAmount: amount,
                shippingAddress: {
                    street: 'To be confirmed',
                    city: 'To be confirmed',
                    state: 'Tamil Nadu',
                    zipCode: '000000',
                    country: 'India'
                },
                paymentMethod: 'cod',
                paymentStatus: 'pending',
                orderStatus: 'confirmed',
                timeline: [
                    { status: 'confirmed', note: 'Order placed — Cash on Delivery', timestamp: new Date() }
                ],
                notes: `Quote ID: ${quoteId} | Payment: Cash on Delivery`
            });
            await order.save();
        }

        // Save Payment record (pending, method: cod)
        const payment = new Payment({
            order: order._id,
            buyer: req.user.id,
            amount,
            status: 'pending',
            method: 'cod',
            transactionId: `COD-${order._id}-${Date.now()}`,
            metadata: { quoteId, paymentType: 'cash_on_delivery' }
        });

        await payment.save();

        // Link quote to order if not already
        if (!quote.linkedOrderId) {
            quote.linkedOrderId = order._id;
        }
        
        quote.timeline.push({
            action: 'ORDER_PLACED — Cash on Delivery selected',
            timestamp: new Date()
        });
        await quote.save();

        res.json({
            success: true,
            message: 'Order placed successfully! Pay on delivery.',
            orderId: order._id
        });
    } catch (err) {
        console.error('COD order error:', err);
        res.status(500).json({ success: false, message: 'Failed to place Cash on Delivery order' });
    }
});


router.post('/failure', verifyToken, verifyUser, async (req, res) => {
    try {
        const { quoteId, reason } = req.body;
        console.warn(`Payment failed for quote ${quoteId}: ${reason}`);
        res.json({ success: true, message: 'Failure recorded' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
