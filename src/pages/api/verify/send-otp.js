import dbConnect from '@/utils/dbConnect';
import crypto from 'crypto';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { verifyToken } from '@/utils/auth';

// In a production app, you would use a proper SMS service like Twilio, MessageBird, etc.
// For this example, we'll mock the SMS sending functionality

// Store active verification sessions (in a real app, this would be in a database)
export const activeVerifications = new Map();

// Clean up expired verifications every hour
setInterval(() => {
  const now = Date.now();
  for (const [id, verification] of activeVerifications.entries()) {
    if (verification.expiresAt < now) {
      activeVerifications.delete(id);
    }
  }
}, 60 * 60 * 1000);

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
    const { phone, type = 'verification' } = req.body;

    // Validate phone number
    const phoneRegex = /^\+?[0-9]{10,15}$/;
    if (!phone || !phoneRegex.test(phone.replace(/\s/g, ''))) {
      return res.status(400).json({ success: false, message: 'Invalid phone number format' });
    }

    // Rate limiting - prevent too many requests for the same phone number
    const existingVerification = Array.from(activeVerifications.values())
      .find(v => v.phone === phone && v.userId === userId);
    
    if (existingVerification && existingVerification.lastSent > Date.now() - 30000) { // 30 seconds cooldown
      const timeLeft = Math.ceil((existingVerification.lastSent + 30000 - Date.now()) / 1000);
      return res.status(429).json({ 
        success: false, 
        message: `Please wait ${timeLeft} seconds before requesting another code`,
        timeLeft
      });
    }

    // Generate a random 6-digit OTP
    const otp = process.env.NODE_ENV === 'development' 
      ? '123456' // Fixed OTP for development
      : Math.floor(100000 + Math.random() * 900000).toString();
    
    // Generate a unique verification ID
    const verificationId = crypto.randomBytes(16).toString('hex');
    
    // Store verification details
    activeVerifications.set(verificationId, {
      userId,
      phone,
      otp,
      type,
      createdAt: Date.now(),
      lastSent: Date.now(),
      expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes expiry
      attempts: 0
    });

    // In a real app, send the SMS here
    // Example: await twilioClient.messages.create({ body: `Your verification code is: ${otp}`, to: phone, from: TWILIO_PHONE_NUMBER });
    
    console.log(`[DEV] Sending OTP ${otp} to ${phone}`);

    return res.status(200).json({ 
      success: true, 
      message: 'Verification code sent',
      verificationId,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString()
    });
    
  } catch (error) {
    console.error('Error sending OTP:', error);
    return res.status(500).json({ success: false, message: 'Error sending verification code' });
  }
} 