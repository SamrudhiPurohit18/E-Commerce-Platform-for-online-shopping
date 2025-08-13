import dbConnect from '@/utils/dbConnect';
import User from '@/models/User';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { verifyToken } from '@/utils/auth';

// Access the active verifications from send-otp.js
// This is for demo purposes. In a real app, you would store verifications in a database
// eslint-disable-next-line import/no-anonymous-default-export
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }
  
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
  
  try {
    const { phone, otp, verificationId } = req.body;
    
    if (!phone || !otp || !verificationId) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }
    
    // Import activeVerifications from send-otp.js
    // In a real app, you would fetch from a database instead
    const activeVerifications = require('./send-otp').activeVerifications;
    
    // Find the verification
    const verification = activeVerifications.get(verificationId);
    
    if (!verification) {
      return res.status(404).json({ success: false, message: 'Verification not found' });
    }
    
    // Check if verification belongs to this user
    if (verification.userId !== userId) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    
    // Check if verification is expired
    if (verification.expiresAt < Date.now()) {
      activeVerifications.delete(verificationId);
      return res.status(400).json({ success: false, message: 'Verification code expired' });
    }
    
    // Check if the phone number matches
    if (verification.phone !== phone) {
      return res.status(400).json({ success: false, message: 'Phone number does not match' });
    }
    
    // Increment attempts
    verification.attempts += 1;
    
    // Check for too many attempts
    if (verification.attempts > 5) {
      activeVerifications.delete(verificationId);
      return res.status(400).json({ success: false, message: 'Too many failed attempts' });
    }
    
    // Check if OTP matches
    if (verification.otp !== otp) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid verification code',
        attemptsLeft: 5 - verification.attempts 
      });
    }
    
    // If we get here, the OTP is valid
    // Mark the user's phone as verified in the database
    const user = await User.findById(userId);
    if (user) {
      user.businessPhone = phone;
      user.isPhoneVerified = true;
      user.phoneVerifiedAt = new Date();
      await user.save();
    }
    
    // Remove the verification
    activeVerifications.delete(verificationId);
    
    return res.status(200).json({ 
      success: true, 
      message: 'Phone number verified successfully' 
    });
    
  } catch (error) {
    console.error('Error verifying OTP:', error);
    return res.status(500).json({ success: false, message: 'Error verifying code' });
  }
} 