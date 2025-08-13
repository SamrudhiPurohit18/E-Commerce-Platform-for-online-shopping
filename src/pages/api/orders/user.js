import { isAuthenticated } from '@/middleware/auth';
import dbConnect from '@/utils/dbConnect';
import Order from '@/models/Order';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  await isAuthenticated(req, res, async (req, res) => {
    try {
      await dbConnect();
      const { user } = req;
      
      // Get all orders for this user, sorted by creation date (newest first)
      const orders = await Order.find({ user: user._id })
        .sort({ createdAt: -1 })
        .lean();
      
      return res.status(200).json({
        success: true,
        data: orders
      });
    } catch (error) {
      console.error('Error fetching user orders:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  });
} 