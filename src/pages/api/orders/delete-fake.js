import { isAuthenticated } from '@/middleware/auth';
import dbConnect from '@/utils/dbConnect';
import Order from '@/models/Order';
import User from '@/models/User';

export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  await isAuthenticated(req, res, async (req, res) => {
    try {
      await dbConnect();
      const { user } = req;
      
      // Only allow admins to delete orders
      if (!user.isAdmin && user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to perform this action'
        });
      }

      // Find Marvin's user ID if it exists
      let marvinUserId = null;
      const marvinUser = await User.findOne({ 
        $or: [
          { name: { $regex: 'marvin', $options: 'i' } },
          { email: { $regex: 'marvin', $options: 'i' } }
        ]
      });
      
      if (marvinUser) {
        marvinUserId = marvinUser._id;
      }

      // Delete orders that match criteria for fake/test orders
      const deleteQuery = { 
        $or: [
          // Specific user named marvin
          ...(marvinUserId ? [{ user: marvinUserId }] : []),
          // Traditional fake order criteria
          { 'shippingAddress.address': { $regex: 'test', $options: 'i' } },
          { 'shippingAddress.fullName': { $regex: 'marvin', $options: 'i' } },
          { 'user.email': { $regex: 'test|marvin', $options: 'i' } },
          { isPaid: false, createdAt: { $lt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } // Unpaid orders older than 7 days
        ]
      };
      
      // Execute the delete operation
      const result = await Order.deleteMany(deleteQuery);
      
      return res.status(200).json({
        success: true,
        message: `Successfully deleted ${result.deletedCount} fake orders`,
        deletedCount: result.deletedCount
      });
    } catch (error) {
      console.error('Error deleting fake orders:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  });
} 