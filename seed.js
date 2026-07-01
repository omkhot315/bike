// Seed script to create initial admin user
require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('./models/Admin');
const connectDB = require('./config/db');

const seedAdmin = async () => {
  try {
    await connectDB();

    // Check if admin exists
    const existingAdmin = await Admin.findOne();
    if (existingAdmin) {
      console.log('Admin already exists');
      process.exit(0);
    }

    // Create admin from env variables
    const admin = await Admin.create({
      email: process.env.ADMIN_EMAIL || 'admin@motoverse.com',
      password: process.env.ADMIN_PASSWORD || 'admin123',
      name: 'Admin',
    });

    console.log('Admin created successfully:', admin.email);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();
