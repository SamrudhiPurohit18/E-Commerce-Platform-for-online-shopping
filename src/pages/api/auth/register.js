import dbConnect from '@/utils/dbConnect';
import User from '@/models/User';
import { generateToken, setTokenCookie } from '@/utils/auth';

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await dbConnect();

    const { name, email, password, role, authProvider = 'local', providerId = '', avatar = '' } = req.body;

    // Validate user input
    if (!name || !email || (!password && authProvider === 'local')) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
      });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists',
      });
    }

    // Validate role if provided
    const validRoles = ['customer', 'distributor'];
    const userRole = role && validRoles.includes(role) ? role : 'customer';

    // Create new user with OAuth info if provided
    const user = await User.create({
      name,
      email,
      password,
      role: userRole,
      authProvider,
      providerId,
      avatar,
      isEmailVerified: authProvider !== 'local', // Auto-verify for OAuth users
    });

    // Generate JWT token
    const token = generateToken(user._id);

    // Set token in cookie
    setTokenCookie(res, token);

    // Return user data (without password)
    return res.status(201).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        authProvider: user.authProvider,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
} 