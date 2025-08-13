import dbConnect from '@/utils/dbConnect';
import User from '@/models/User';
import bcrypt from 'bcryptjs';
import { isAuthenticated, isAdmin } from '@/middleware/auth';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await dbConnect();

    // Check if this is the first admin user (no existing admins)
    const adminCount = await User.countDocuments({ role: 'admin' });
    const isFirstAdmin = adminCount === 0;

    // If it's not the first admin, require authentication and admin privileges
    if (!isFirstAdmin) {
      return await isAdmin(req, res, async (req, res) => {
        return await createAdminUser(req, res);
      });
    } else {
      // For the first admin user, no auth required (initial setup)
      return await createAdminUser(req, res);
    }
  } catch (error) {
    console.error('Error in create-admin endpoint:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

async function createAdminUser(req, res) {
  try {
    const { name, email, password } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: name, email, password'
      });
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      // Option to promote existing user to admin
      if (req.body.promoteIfExists && existingUser.role !== 'admin') {
        existingUser.role = 'admin';
        await existingUser.save();
        
        return res.status(200).json({
          success: true,
          message: 'Existing user promoted to admin',
          data: {
            _id: existingUser._id,
            name: existingUser.name,
            email: existingUser.email,
            role: existingUser.role
          }
        });
      }
      
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Create new admin user
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const adminUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'admin'
    });

    return res.status(201).json({
      success: true,
      message: 'Admin user created successfully',
      data: {
        _id: adminUser._id,
        name: adminUser.name,
        email: adminUser.email,
        role: adminUser.role
      }
    });
  } catch (error) {
    console.error('Error creating admin user:', error);
    return res.status(500).json({
      success: false,
      message: 'Error creating admin user',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
} 