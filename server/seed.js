const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

// Load environment configuration
dotenv.config();

const seedAdmin = async () => {
  try {
    // Connect to database
    console.log('Connecting to database for seeding...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connection established.');

    // Check if admin user already exists
    const adminExists = await User.findOne({ email: 'admin@demo.com' });
    
    if (adminExists) {
      console.log('Admin user admin@demo.com already exists. Seeding skipped.');
      process.exit(0);
    }

    // Create admin user
    const avatar = `https://api.dicebear.com/7.x/bottts/svg?seed=DemoAdmin`;
    await User.create({
      name: 'Demo Admin',
      email: 'admin@demo.com',
      password: 'admin123', // password is hashed automatically by UserSchema hooks
      role: 'admin',
      avatar: avatar
    });

    console.log('Successfully seeded admin user:');
    console.log('Email: admin@demo.com');
    console.log('Password: admin123');
    console.log('Role: admin');

    process.exit(0);
  } catch (error) {
    console.error('Seeding failed with error:', error.message);
    process.exit(1);
  }
};

seedAdmin();
