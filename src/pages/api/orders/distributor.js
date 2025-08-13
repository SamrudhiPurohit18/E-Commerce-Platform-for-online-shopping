import { isAuthenticated } from '@/middleware/auth';
import dbConnect from '@/utils/dbConnect';
import Order from '@/models/Order';
import Product from '@/models/Product';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  await isAuthenticated(req, res, async (req, res) => {
    try {
      await dbConnect();
      const { user } = req;
      
      // Only allow distributors and admins to access this endpoint
      if (user.role !== 'distributor' && user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to access this resource'
        });
      }
      
      // For distributors, we need to get only the orders that contain their products
      let orders = [];
      
      if (user.role === 'admin') {
        // Admins can see all orders
        orders = await Order.find().sort({ createdAt: -1 });
      } else {
        // Distributors can only see orders with their products
        // First get all products from this distributor
        const distributorProducts = await Product.find({ distributor: user._id }).select('_id');
        const productIds = distributorProducts.map(product => product._id);
        
        // Then find orders that contain any of these products
        orders = await Order.find({
          'orderItems.product': { $in: productIds }
        }).sort({ createdAt: -1 });
      }
      
      // Convert orders to plain objects to modify
      const ordersWithDetails = JSON.parse(JSON.stringify(orders));
      
      // For each order, populate product names from the database
      for (let order of ordersWithDetails) {
        // For each order item, fetch the product name if not already present
        for (let item of order.orderItems) {
          if (!item.name) {
            try {
              const product = await Product.findById(item.product);
              if (product) {
                item.name = product.name;
                item.image = product.image;
              }
            } catch (productError) {
              console.error(`Error fetching product ${item.product}:`, productError);
              // Continue even if one product fails
              item.name = 'Product unavailable';
            }
          }
        }
      }
      
      return res.status(200).json({
        success: true,
        data: ordersWithDetails
      });
    } catch (error) {
      console.error('Error fetching distributor orders:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  });
} 