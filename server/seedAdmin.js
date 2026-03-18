const mongoose = require('mongoose');
const bcryptjs = require('bcryptjs');
require('dotenv').config();

const seedAdmin = async () => {
  try {
    const User = require('./models/User');
    const email = 'admin@ecommerce.com';
    
    const adminExists = await User.findOne({ email });
    if (adminExists) {
      console.log('✓ Admin user already exists');
      return;
    }

    console.log('Creating admin user...');
    
    // Hash password directly
    const salt = await bcryptjs.genSalt(10);
    const hashedPassword = await bcryptjs.hash('Admin@123456', salt);
    
    // Create admin directly without triggering pre-save hooks
    const adminUser = await User.create({
      name: 'Admin',
      email: email,
      password: hashedPassword,
      phone: '9999999999',
      role: 'admin',
      status: 'active'
    });

    console.log('✓ Admin user created successfully');
    console.log('Admin credentials:');
    console.log('  Email: admin@ecommerce.com');
    console.log('  Password: Admin@123456');
  } catch (error) {
    console.error('Error seeding admin:', error.message);
    console.error('Stack:', error.stack);
  }
};

module.exports = seedAdmin;
