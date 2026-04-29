const mongoose = require('mongoose');

const shopSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Do\'kon nomi kiritilishi shart'],
    trim: true,
  },
  phone: {
    type: String,
    trim: true,
  },
  totalDebt: {
    type: Number,
    default: 0,
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Shop', shopSchema);
