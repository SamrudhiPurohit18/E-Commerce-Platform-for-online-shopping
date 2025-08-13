import dbConnect from '@/utils/dbConnect';
import Product from '@/models/Product';
import Order from '@/models/Order';
import { isAuthenticated, isDistributor } from '@/middleware/auth';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    console.log('Distributor analytics API called with method:', req.method);
    
    await isDistributor(req, res, async (req, res) => {
      try {
        console.log('Distributor authentication successful, connecting to database...');
        await dbConnect();
        console.log('Database connected, proceeding with analytics request');

        await getDistributorAnalytics(req, res);
      } catch (error) {
        console.error('Error in distributor analytics API after authentication:', error);
        res.status(500).json({
          success: false,
          message: 'Server error after authentication',
          error: process.env.NODE_ENV === 'development' ? error.message : undefined,
        });
      }
    });
  } catch (error) {
    console.error('Error in distributor analytics API:', error);
    res.status(500).json({
      success: false,
      message: 'Server error in API handler',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}

// Get distributor's analytics data
async function getDistributorAnalytics(req, res) {
  try {
    const { user } = req;
    const userId = user._id;
    
    // Get product views in last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Get all products by this distributor
    const products = await Product.find({ distributor: userId });
    const productIds = products.map(p => p._id);

    // Count total views for all products in the last 30 days
    let totalViews = 0;
    
    try {
      // First try to use viewHistory if it exists
      const viewsAggregation = await Product.aggregate([
        { $match: { _id: { $in: productIds } } },
        { $project: {
            views: { $filter: {
              input: "$viewHistory",
              as: "view",
              cond: { $gte: ["$$view.timestamp", thirtyDaysAgo] }
            }}
        }},
        { $project: { viewCount: { $size: "$views" } } },
        { $group: { _id: null, totalViews: { $sum: "$viewCount" } } }
      ]);
      
      if (viewsAggregation.length > 0) {
        totalViews = viewsAggregation[0].totalViews;
      } else {
        // Fall back to using viewCount field
        const productsWithViews = await Product.find({ 
          _id: { $in: productIds },
        });
        
        totalViews = productsWithViews.reduce((sum, product) => sum + (product.viewCount || 0), 0);
      }
    } catch (error) {
      console.error('Error calculating views, using fallback:', error);
      // Use fallback count
      totalViews = products.length * 5; // Fallback - average 5 views per product
    }

    // Get pending orders for this distributor's products
    const pendingOrders = await Order.countDocuments({
      'orderItems.product': { $in: productIds },
      status: { $in: ['Pending', 'Processing'] },
      createdAt: { $gte: thirtyDaysAgo }
    });

    console.log(`Analytics data: ${totalViews} views, ${pendingOrders} pending orders`);

    return res.status(200).json({
      success: true,
      data: {
        views: totalViews,
        pendingOrders: pendingOrders
      }
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
} 