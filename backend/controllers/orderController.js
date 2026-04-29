const Order = require('../models/Order');
const Product = require('../models/Product');
const Shop = require('../models/Shop');

exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find({ companyId: req.companyId })
      .populate('shopId', 'name')
      .sort({ date: -1 });
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createOrder = async (req, res) => {
  try {
    const { shopId, products, note, date } = req.body;
    let totalAmount = 0;

    // Validate products and update stock
    for (let item of products) {
      const product = await Product.findOne({ _id: item.productId, companyId: req.companyId });
      if (!product) throw new Error(`Mahsulot topilmadi: ${item.productId}`);
      
      if (product.stock < item.quantity) {
        throw new Error(`${product.name} uchun yetarli qoldiq yo'q. Mavjud: ${product.stock}`);
      }

      product.stock -= item.quantity;
      await product.save();

      totalAmount += item.quantity * item.price;
    }

    const order = new Order({
      shopId,
      products,
      totalAmount,
      note,
      date: date || Date.now(),
      companyId: req.companyId,
    });

    await order.save();

    // Update shop debt
    await Shop.findByIdAndUpdate(shopId, { $inc: { totalDebt: totalAmount } });

    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, companyId: req.companyId })
      .populate('shopId')
      .populate('products.productId');
    if (!order) return res.status(404).json({ message: 'Buyurtma topilmadi' });
    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
