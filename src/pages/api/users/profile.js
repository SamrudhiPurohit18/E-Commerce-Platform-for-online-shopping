import dbConnect from '@/utils/dbConnect';
import User from '@/models/User';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { verifyToken } from '@/utils/auth';

export default async function handler(req, res) {
  const { method } = req;
  
  await dbConnect();
  
  // Check authentication
  let userId = null;
  
  // First try to get user from NextAuth session
  const session = await getServerSession(req, res, authOptions);
  if (session) {
    userId = session.user.id;
  } else {
    // If no session, try to get user from JWT token
    const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
    if (token) {
      try {
        const decoded = verifyToken(token);
        userId = decoded.id;
      } catch (error) {
        return res.status(401).json({ success: false, message: 'Invalid token' });
      }
    }
  }
  
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Not authenticated' });
  }
  
  switch (method) {
    case 'GET':
      try {
        const user = await User.findById(userId).select('-password');
        if (!user) {
          return res.status(404).json({ success: false, message: 'User not found' });
        }
        
        return res.status(200).json({ success: true, data: user });
      } catch (error) {
        console.error('Error getting user profile:', error);
        return res.status(500).json({ success: false, message: 'Server error' });
      }
      
    case 'PUT':
      try {
        const {
          name,
          businessName,
          businessPhone,
          businessAddress,
          businessWebsite,
          taxId,
          businessDescription,
          shippingPolicy,
          role
        } = req.body;
        
        // Find the user
        const user = await User.findById(userId);
        if (!user) {
          return res.status(404).json({ success: false, message: 'User not found' });
        }
        
        // Update fields
        if (name) user.name = name;
        
        // Handle distributor business information
        if (role === 'distributor' || user.role === 'distributor') {
          // Make sure we mark user as distributor if not already
          if (user.role !== 'distributor') {
            user.role = 'distributor';
          }
          
          if (businessName) user.businessName = businessName;
          if (businessPhone) user.businessPhone = businessPhone;
          if (businessAddress) user.businessAddress = businessAddress;
          if (businessWebsite) user.businessWebsite = businessWebsite;
          if (taxId) user.taxId = taxId;
          if (businessDescription) user.businessDescription = businessDescription;
          if (shippingPolicy) user.shippingPolicy = shippingPolicy;
          
          // Update verification status - in a production app, you'd typically
          // have a more complex verification process
          if (
            businessName && 
            businessPhone && 
            businessAddress?.street && 
            businessAddress?.city && 
            businessAddress?.country && 
            taxId
          ) {
            // Mark as having completed profile (but not fully verified yet)
            user.hasCompletedProfile = true;
          }
        }
        
        // Save the updated user
        await user.save();
        
        // Return the updated user without password
        const updatedUser = await User.findById(userId).select('-password');
        return res.status(200).json({ success: true, data: updatedUser });
      } catch (error) {
        console.error('Error updating user profile:', error);
        return res.status(500).json({ success: false, message: 'Server error' });
      }
      
    default:
      return res.status(405).json({ success: false, message: 'Method not allowed' });
  }
} 