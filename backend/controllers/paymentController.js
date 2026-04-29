const Payment = require('../models/Payment');
const Order = require('../models/Order');
const Shop = require('../models/Shop');

exports.createPayment = async (req, res) => {
  try {
    const { shopId, orderId, amount, note, date } = req.body;

    const payment = new Payment({
      shopId,
      orderId: orderId || undefined,
      amount,
      note,
      date: date || Date.now(),
      companyId: req.companyId,
    });

    await payment.save();

    // If linked to an order, update order status
    if (orderId) {
      const order = await Order.findOne({ _id: orderId, companyId: req.companyId });
      if (order) {
        order.paidAmount += amount;
        if (order.paidAmount >= order.totalAmount) {
          order.status = 'paid';
        } else if (order.paidAmount > 0) {
          order.status = 'partially_paid';
        }
        await order.save();
      }
    }

    // Update shop debt
    await Shop.findByIdAndUpdate(shopId, { $inc: { totalDebt: -amount } });

    res.status(201).json(payment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ companyId: req.companyId })
      .populate('shopId', 'name')
      .sort({ date: -1 });
    res.status(200).json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
