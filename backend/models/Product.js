const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Mahsulot nomi kiritilishi shart'],
    trim: true,
  },
  price: {
    type: Number,
    required: [true, 'Narxi kiritilishi shart'],
  },
  unit: {
    type: String,
    enum: ['kg', 'dona', 'litr', 'metr'],
    default: 'dona',
  },
  stock: {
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

module.exports = mongoose.model('Product', productSchema);
