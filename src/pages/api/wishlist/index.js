import dbConnect from '@/utils/dbConnect';
import Wishlist from '@/models/Wishlist';
import { isAuthenticated } from '@/middleware/auth';

export default async function handler(req, res) {
  await isAuthenticated(req, res, async (req, res) => {
    await dbConnect();

    switch (req.method) {
      case 'GET':
        await getWishlist(req, res);
        break;
      case 'POST':
        await addToWishlist(req, res);
        break;
      default:
        res.status(405).json({ success: false, message: 'Method not allowed' });
    }
  });
}

// Get user's wishlist
async function getWishlist(req, res) {
  try {
    const { user } = req;
    
    let wishlist = await Wishlist.findOne({ user: user._id }).populate({
      path: 'products',
      select: 'name description price brand category images countInStock'
    });
    
    if (!wishlist) {
      wishlist = { products: [] };
    }
    
    res.status(200).json({
      success: true,
      data: wishlist.products,
    });
  } catch (error) {
    console.error('Error fetching wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}

// Add product to wishlist
async function addToWishlist(req, res) {
  try {
    const { user } = req;
    const { productId } = req.body;
    
    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required',
      });
    }
    
    // Find or create wishlist
    let wishlist = await Wishlist.findOne({ user: user._id });
    
    if (!wishlist) {
      wishlist = await Wishlist.create({
        user: user._id,
        products: [productId],
      });
    } else {
      // Check if product already in wishlist
      if (wishlist.products.includes(productId)) {
        return res.status(400).json({
          success: false,
          message: 'Product already in wishlist',
        });
      }
      
      // Add product to wishlist
      wishlist.products.push(productId);
      await wishlist.save();
    }
    
    res.status(200).json({
      success: true,
      message: 'Product added to wishlist',
    });
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
} 