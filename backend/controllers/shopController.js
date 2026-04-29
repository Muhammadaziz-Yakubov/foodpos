const Shop = require('../models/Shop');
const Order = require('../models/Order');

exports.getShops = async (req, res) => {
  try {
    const shops = await Shop.find({ companyId: req.companyId }).sort({ name: 1 });
    res.status(200).json(shops);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getShopById = async (req, res) => {
  try {
    const shop = await Shop.findOne({ _id: req.params.id, companyId: req.companyId });
    if (!shop) return res.status(404).json({ message: 'Do\'kon topilmadi' });
    
    const orders = await Order.find({ shopId: req.params.id, companyId: req.companyId }).sort({ date: -1 });
    res.status(200).json({ shop, orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createShop = async (req, res) => {
  try {
    const { name, phone } = req.body;
    const shop = new Shop({ 
      name, 
      phone, 
      companyId: req.companyId 
    });
    await shop.save();
    res.status(201).json(shop);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateShop = async (req, res) => {
  try {
    const shop = await Shop.findOneAndUpdate(
      { _id: req.params.id, companyId: req.companyId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!shop) return res.status(404).json({ message: 'Do\'kon topilmadi' });
    res.status(200).json(shop);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteShop = async (req, res) => {
  try {
    const shop = await Shop.findOneAndDelete({ _id: req.params.id, companyId: req.companyId });
    if (!shop) return res.status(404).json({ message: 'Do\'kon topilmadi' });
    
    // Delete orders associated with this shop
    await Order.deleteMany({ shopId: req.params.id, companyId: req.companyId });
    res.status(200).json({ message: 'Do\'kon o\'chirildi' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
