import jwt from 'jsonwebtoken';
import User from '@/models/User';
import dbConnect from '@/utils/dbConnect';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

// Middleware to check if user is authenticated
export async function isAuthenticated(req, res, next) {
  try {
    console.log('Running isAuthenticated middleware');
    await dbConnect();
    console.log('Database connected in auth middleware');
    
    // First, try to get the session from NextAuth
    const session = await getServerSession(req, res, authOptions);
    
    // Check for role override header
    const roleHeader = req.headers['x-user-role'];
    let userRoleOverride = null;
    
    if (roleHeader && (roleHeader === 'distributor' || roleHeader === 'customer' || roleHeader === 'admin')) {
      console.log('Found role override header:', roleHeader);
      userRoleOverride = roleHeader;
    }
    
    if (session && session.user) {
      console.log('Found valid NextAuth session for user ID:', session.user.id);
      console.log('Session user role:', session.user.role);
      
      // Get user from database using NextAuth session ID
      const user = await User.findById(session.user.id).select('-password');
      
      if (user) {
        console.log('User found from NextAuth session:', user._id, 'Role:', user.role);
        
        // Make sure the role is properly set from the database
        if (user.role !== session.user.role) {
          console.log('Role mismatch - database:', user.role, 'session:', session.user.role);
          console.log('Using database role for authentication');
        }
        
        // Apply role override if present
        if (userRoleOverride) {
          console.log(`Applying role override from header: ${userRoleOverride}`);
          user.role = userRoleOverride;
        }
        
        // Attach user to request
        req.user = user;
        // Call the next function
        console.log('NextAuth authentication successful, proceeding to next middleware/handler');
        return next(req, res);
      }
    }
    
    // If no NextAuth session, fall back to JWT token
    const token = req.cookies.token;
    console.log('Cookie token present:', !!token);

    if (!token) {
      console.log('No token found in cookies and no NextAuth session');
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.',
      });
    }

    try {
      // Verify token
      console.log('Verifying JWT token');
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('Token verification successful, user ID:', decoded.id);
      
      // Get user from database
      console.log('Finding user in database');
      const user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
        console.log('User not found in database despite valid token');
        return res.status(401).json({
          success: false,
          message: 'Invalid token. User not found.',
        });
      }

      console.log('User found:', user._id, 'Role:', user.role);

      // Attach user to request
      req.user = user;
      
      // Call the next function
      console.log('Authentication successful, proceeding to next middleware/handler');
      return next(req, res);
    } catch (error) {
      console.error('JWT verification error:', error);
      
      if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          message: 'Invalid token. Please log in again.',
        });
      }
      
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token expired. Please log in again.',
        });
      }
      
      throw error; // Re-throw for the outer catch block
    }
  } catch (error) {
    console.error('Authentication error:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Server error during authentication',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}

// Middleware to check if user is admin
export async function isAdmin(req, res, next) {
  try {
    console.log('Running isAdmin middleware');
    await isAuthenticated(req, res, (req, res) => {
      console.log('Checking admin role, user role:', req.user.role);
      if (req.user.role !== 'admin') {
        console.log('Access denied - user is not an admin');
        return res.status(403).json({
          success: false,
          message: 'Access denied. Admin privileges required.',
        });
      }
      
      console.log('Admin authentication successful');
      return next(req, res);
    });
  } catch (error) {
    console.error('Admin auth error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during admin authentication',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}

// Middleware to check if user is distributor
export async function isDistributor(req, res, next) {
  try {
    console.log('Running isDistributor middleware');
    await isAuthenticated(req, res, async (req, res) => {
      console.log('Checking distributor role, user role:', req.user.role);
      
      // Force update role check from database
      try {
        const refreshedUser = await User.findById(req.user._id);
        if (refreshedUser && refreshedUser.role === 'distributor') {
          console.log('Database confirmed user is a distributor');
          req.user.role = 'distributor'; // Ensure role is correctly set
        }
      } catch (refreshError) {
        console.error('Error refreshing user role:', refreshError);
      }
      
      if (req.user.role !== 'distributor') {
        console.log('Access denied - user is not a distributor');
        return res.status(403).json({
          success: false,
          message: 'Access denied. Distributor account required.',
        });
      }
      
      console.log('Distributor authentication successful');
      return next(req, res);
    });
  } catch (error) {
    console.error('Distributor auth error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during distributor authentication',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
} 