import dbConnect from '@/utils/dbConnect';
import User from '@/models/User';
import { isAuthenticated, isAdmin } from '@/middleware/auth';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  // Only admins can promote other users to admin
  await isAdmin(req, res, async (req, res) => {
    try {
      await dbConnect();
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email is required'
        });
      }

      // Find the user by email
      const user = await User.findOne({ email });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Check if user is already an admin
      if (user.role === 'admin') {
        return res.status(400).json({
          success: false,
          message: 'User is already an admin'
        });
      }

      // Update user role to admin
      user.role = 'admin';
      await user.save();

      return res.status(200).json({
        success: true,
        message: 'User successfully promoted to admin',
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    } catch (error) {
      console.error('Error promoting user to admin:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  });
} 