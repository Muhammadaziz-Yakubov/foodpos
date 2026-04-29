const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'Avtorizatsiyadan o\'ting' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key');
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ message: 'Foydalanuvchi topilmadi' });
    }
    
    req.user = user;
    req.companyId = user.companyId;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token haqiqiy emas yoki muddati o\'tgan' });
  }
};

module.exports = auth;