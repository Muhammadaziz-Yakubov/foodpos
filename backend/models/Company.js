const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Kompaniya nomi shart'],
    trim: true,
  },
  subscriptionStatus: {
    type: String,
    enum: ['active', 'trial', 'expired'],
    default: 'trial',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Company', companySchema);
