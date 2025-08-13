import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import dbConnect from '@/utils/dbConnect';
import User from '@/models/User';

export default async function handler(req, res) {
  // Only allow PUT method
  if (req.method !== 'PUT') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }
  
  try {
    console.log('Update role API called');
    
    // Get session to verify user is authenticated
    const session = await getServerSession(req, res, authOptions);
    
    if (!session || !session.user) {
      console.log('No valid session found');
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }
    
    console.log('Session user:', session.user.email, 'Current role:', session.user.role);
    
    // Connect to database
    await dbConnect();
    
    const { role } = req.body;
    console.log('Requested role update to:', role);
    
    // Validate role
    if (!role || (role !== 'customer' && role !== 'distributor')) {
      console.log('Invalid role specified:', role);
      return res.status(400).json({ success: false, message: 'Invalid role specified' });
    }
    
    // Find user by ID
    const user = await User.findById(session.user.id);
    
    if (!user) {
      console.log('User not found in database');
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    console.log('Found user in database:', user.email, 'Current role:', user.role);
    
    // Update user's role
    user.role = role;
    await user.save();
    console.log('User role updated in database to:', role);
    
    // Session is automatically updated on next request via jwt callback in [...nextauth].js
    
    // Return success
    return res.status(200).json({
      success: true,
      message: `Role updated to ${role}`,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
    
  } catch (error) {
    console.error('Update role error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
} 