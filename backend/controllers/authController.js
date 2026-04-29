const User = require('../models/User');
const Company = require('../models/Company');
const jwt = require('jsonwebtoken');

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'secret_key', {
    expiresIn: '30d',
  });
};

exports.register = async (req, res) => {
  try {
    const { name, email, password, companyName } = req.body;

    // Create company first
    const company = await Company.create({ name: companyName });

    const user = await User.create({
      name,
      email,
      password,
      role: 'admin',
      companyId: company._id,
    });

    const token = signToken(user._id);

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyId: user.companyId,
      },
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email va parolni kiriting' });
    }

    const user = await User.findOne({ email }).select('+password').populate('companyId');

    if (!user || !(await user.comparePassword(password, user.password))) {
      return res.status(401).json({ message: 'Email yoki parol xato' });
    }

    const token = signToken(user._id);

    res.status(200).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        company: user.companyId,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
