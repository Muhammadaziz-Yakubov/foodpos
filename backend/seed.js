const mongoose = require('mongoose');
const User = require('./models/User');
const Company = require('./models/Company');

const seedAdmin = async () => {
  try {
    const adminEmail = 'muhammadazizyaqubov2@gmail.com';
    
    // Check if admin already exists
    const adminExists = await User.findOne({ email: adminEmail });
    if (adminExists) {
      console.log('Admin foydalanuvchisi allaqachon mavjud.');
      return;
    }

    // Create a default company
    let company = await Company.findOne({ name: 'FoodPos Central' });
    if (!company) {
      company = await Company.create({ name: 'FoodPos Central' });
    }

    // Create admin user
    const newUser = new User({
      name: 'Muhammadaziz Yaqubov',
      email: adminEmail,
      password: 'Azizbek0717',
      role: 'admin',
      companyId: company._id,
    });

    await newUser.save();

    console.log('Seed: Admin foydalanuvchisi muvaffaqiyatli yaratildi.');
  } catch (error) {
    console.error('Seed xatoligi:', error.message);
  }
};

module.exports = seedAdmin;
