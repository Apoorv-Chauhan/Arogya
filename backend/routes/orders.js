const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const auth = require('../middleware/auth');

// Place order
router.post('/', auth, async (req, res) => {
  try {
    const {
      items, address, total,
      razorpayPaymentId, razorpayOrderId, razorpaySignature,
      paymentMethod,
    } = req.body;

    if (paymentMethod === 'cod') {
      const order = await Order.create({
        user: req.user.id,
        items,
        address,
        total,
        paymentMethod: 'cod',
        paymentStatus: 'pending',
        status: 'Pending',
      });
      await Cart.findOneAndUpdate({ user: req.user.id }, { items: [] });
      return res.status(201).json(order);
    }

    // Razorpay: verify signature
    const generated = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    if (generated !== razorpaySignature)
      return res.status(400).json({ message: 'Payment verification failed' });

    const order = await Order.create({
      user: req.user.id,
      items,
      address,
      total,
      razorpayPaymentId,
      razorpayOrderId,
      paymentMethod: 'razorpay',
      paymentStatus: 'paid',
    });

    await Cart.findOneAndUpdate({ user: req.user.id }, { items: [] });
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get user's orders
router.get('/', auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single order
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user.id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Cancel order (only Pending or Processing)
router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user.id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (!['Pending', 'Processing'].includes(order.status))
      return res.status(400).json({ message: 'Order cannot be cancelled at this stage' });
    order.status = 'Cancelled';
    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
