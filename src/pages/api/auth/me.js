import dbConnect from '@/utils/dbConnect';
import { isAuthenticated } from '@/middleware/auth';

export default async function handler(req, res) {
  // Only allow GET requests
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  await isAuthenticated(req, res, async (req, res) => {
    try {
      await dbConnect();
      
      // User is already attached to req by the isAuthenticated middleware
      return res.status(200).json({
        success: true,
        data: {
          _id: req.user._id,
          name: req.user.name,
          email: req.user.email,
          role: req.user.role,
          avatar: req.user.avatar,
          phoneNumber: req.user.phoneNumber,
          address: req.user.address,
          businessName: req.user.businessName,
          businessLicense: req.user.businessLicense,
          isVerifiedDistributor: req.user.isVerifiedDistributor,
          isEmailVerified: req.user.isEmailVerified,
          createdAt: req.user.createdAt,
        },
      });
    } catch (error) {
      console.error('Get current user error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  });
} 