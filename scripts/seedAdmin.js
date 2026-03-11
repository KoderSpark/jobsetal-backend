const mongoose = require('mongoose');
const Admin = require('../models/Admin');
require('dotenv').config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const adminExists = await Admin.findOne({ email: 'admin@jobsetal.com' });

    if (adminExists) {
      console.log('Admin user already exists');
      process.exit(0);
    }

    const admin = new Admin({
      name: 'Admin User',
      email: 'admin@jobsetal.com',
      password: 'admin123',
    });

    await admin.save();
    console.log('Admin user created successfully');
    console.log('Email: admin@jobsetal.com');
    console.log('Password: admin123');

    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedAdmin();