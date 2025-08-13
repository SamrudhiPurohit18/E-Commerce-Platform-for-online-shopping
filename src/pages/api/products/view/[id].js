import dbConnect from '@/utils/dbConnect';
import Product from '@/models/Product';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  const { id } = req.query;
  const { userId, sessionId } = req.body;

  if (!id) {
    return res.status(400).json({ success: false, message: 'Product ID is required' });
  }

  try {
    await dbConnect();

    // Find the product
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Add view to history
    const newView = {
      timestamp: new Date(),
      sessionId: sessionId || 'anonymous',
    };

    // If user is logged in, add user to view
    if (userId) {
      newView.user = userId;
    }

    product.viewHistory.push(newView);
    
    // Increment view count
    product.viewCount = (product.viewCount || 0) + 1;
    
    await product.save();

    return res.status(200).json({
      success: true,
      message: 'View recorded successfully'
    });
  } catch (error) {
    console.error('Error recording product view:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
} 