const Order = require('../models/Order');
const Shop = require('../models/Shop');
const Payment = require('../models/Payment');
const { startOfDay, subDays, format } = require('date-fns');

exports.getStats = async (req, res) => {
  try {
    const companyId = req.companyId;

    // 1. Asosiy ko'rsatkichlar
    const shops = await Shop.find({ companyId });
    const orders = await Order.find({ companyId });
    const payments = await Payment.find({ companyId });

    const totalDebt = shops.reduce((acc, s) => acc + s.totalDebt, 0);
    const totalSales = orders.reduce((acc, o) => acc + o.totalAmount, 0);
    const totalPayments = payments.reduce((acc, p) => acc + p.amount, 0);

    // 2. Grafika uchun oxirgi 7 kunlik ma'lumot
    const chartData = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const start = startOfDay(date);
      const end = new Date(start);
      end.setDate(end.getDate() + 1);

      const dailyOrders = orders.filter(o => o.date >= start && o.date < end);
      const dailyPayments = payments.filter(p => p.date >= start && p.date < end);

      chartData.push({
        name: format(date, 'eee'), // Dush, Sesh...
        sales: dailyOrders.reduce((acc, o) => acc + o.totalAmount, 0),
        debt: dailyOrders.reduce((acc, o) => acc + o.totalAmount, 0) - dailyPayments.reduce((acc, p) => acc + p.amount, 0)
      });
    }

    res.status(200).json({
      totalDebt,
      totalSales,
      activeShops: shops.length,
      orderCount: orders.length,
      chartData
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
