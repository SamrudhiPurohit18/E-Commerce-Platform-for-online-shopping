import dbConnect from '@/utils/dbConnect';
import Product from '@/models/Product';
import { isAuthenticated, isDistributor } from '@/middleware/auth';

export default async function handler(req, res) {
  try {
    console.log('Distributor products API called with method:', req.method);
    
    await isDistributor(req, res, async (req, res) => {
      try {
        console.log('Distributor authentication successful, connecting to database...');
        await dbConnect();
        console.log('Database connected, proceeding with request');

        switch (req.method) {
          case 'GET':
            await getDistributorProducts(req, res);
            break;
          default:
            res.status(405).json({ success: false, message: 'Method not allowed' });
        }
      } catch (error) {
        console.error('Error in distributor products API after authentication:', error);
        res.status(500).json({
          success: false,
          message: 'Server error after authentication',
          error: process.env.NODE_ENV === 'development' ? error.message : undefined,
        });
      }
    });
  } catch (error) {
    console.error('Error in distributor products API:', error);
    res.status(500).json({
      success: false,
      message: 'Server error in API handler',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}

// Get distributor's products
async function getDistributorProducts(req, res) {
  try {
    const { user } = req;
    console.log('Fetching products for distributor, user ID:', user._id);
    console.log('User role:', user.role);

    // Get all products of the distributor
    console.log('Querying products for distributor ID:', user._id);
    const products = await Product.find({ distributor: user._id })
      .sort({ createdAt: -1 })
      .lean();
    
    console.log(`Found ${products.length} products for this distributor`);

    res.status(200).json({
      success: true,
      data: products,
    });
  } catch (error) {
    console.error('Error fetching distributor products:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
} 