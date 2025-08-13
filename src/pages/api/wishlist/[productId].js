import dbConnect from '@/utils/dbConnect';
import Wishlist from '@/models/Wishlist';
import { isAuthenticated } from '@/middleware/auth';

export default async function handler(req, res) {
  await isAuthenticated(req, res, async (req, res) => {
    await dbConnect();
    const { productId } = req.query;

    switch (req.method) {
      case 'DELETE':
        await removeFromWishlist(req, res, productId);
        break;
      default:
        res.status(405).json({ success: false, message: 'Method not allowed' });
    }
  });
}

// Remove product from wishlist
async function removeFromWishlist(req, res, productId) {
  try {
    const { user } = req;
    
    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required',
      });
    }
    
    // Find user's wishlist
    const wishlist = await Wishlist.findOne({ user: user._id });
    
    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: 'Wishlist not found',
      });
    }
    
    // Remove product from wishlist
    wishlist.products = wishlist.products.filter(
      (id) => id.toString() !== productId
    );
    
    await wishlist.save();
    
    res.status(200).json({
      success: true,
      message: 'Product removed from wishlist',
    });
  } catch (error) {
    console.error('Error removing from wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
} 