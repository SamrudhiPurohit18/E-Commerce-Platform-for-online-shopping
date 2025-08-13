import dbConnect from '@/utils/dbConnect';
import User from '@/models/User';

export default async function handler(req, res) {
  await dbConnect();
  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ success: false, message: 'User ID is required' });
  }

  try {
    switch (req.method) {
      case 'GET':
        // Get user/distributor details
        const user = await User.findById(id).select('-password -resetPasswordToken -resetPasswordExpire -verificationToken -verificationTokenExpire');
        
        if (!user) {
          return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Return limited information for security
        return res.status(200).json({
          success: true,
          data: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            avatar: user.avatar,
            businessName: user.businessName,
            isVerifiedDistributor: user.isVerifiedDistributor
          }
        });

      default:
        return res.status(405).json({ success: false, message: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Error handling user request:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
} 