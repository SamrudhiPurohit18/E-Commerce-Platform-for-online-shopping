import { isAuthenticated } from '@/middleware/auth';
import dbConnect from '@/utils/dbConnect';
import Order from '@/models/Order';
import Product from '@/models/Product';

export default async function handler(req, res) {
  const { id } = req.query;

  // Handle GET request - Get order details
  if (req.method === 'GET') {
    await isAuthenticated(req, res, async (req, res) => {
      try {
        await dbConnect();
        const { user } = req;
        
        // Find the order by ID
        const order = await Order.findById(id);
        
        if (!order) {
          return res.status(404).json({
            success: false,
            message: 'Order not found'
          });
        }
        
        // Make sure the user is authorized to view this order
        // Check if the requesting user is the order owner, admin, or distributor
        if (order.user.toString() !== user._id.toString() && 
            user.role !== 'admin' &&
            user.role !== 'distributor') {
          return res.status(403).json({
            success: false,
            message: 'Not authorized to access this order'
          });
        }
        
        return res.status(200).json({
          success: true,
          data: order
        });
      } catch (error) {
        console.error('Error fetching order:', error);
        return res.status(500).json({
          success: false,
          message: 'Server error',
          error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
      }
    });
  } 
  // Handle PUT request - Update order status
  else if (req.method === 'PUT') {
    await isAuthenticated(req, res, async (req, res) => {
      try {
        await dbConnect();
        const { user } = req;
        const { status, trackingNumber, trackingUrl } = req.body;
        
        // Find the order
        const order = await Order.findById(id);
        
        if (!order) {
          return res.status(404).json({
            success: false,
            message: 'Order not found'
          });
        }

        // Keep track of original status to identify changes
        const originalStatus = order.status;

        // Authorization checks
        if (user.role === 'customer') {
          // Customers can only update their own orders and only to cancel them
          if (order.user.toString() !== user._id.toString()) {
            return res.status(403).json({
              success: false,
              message: 'Not authorized to update this order'
            });
          }
          
          // Customers can only change status to 'Cancelled'
          if (status !== 'Cancelled') {
            return res.status(403).json({
              success: false,
              message: 'Customers can only cancel orders'
            });
          }
          
          // Only allow cancellation of orders in Pending or Processing state
          if (order.status !== 'Pending' && order.status !== 'Processing') {
            return res.status(400).json({
              success: false,
              message: 'Only orders in Pending or Processing state can be cancelled'
            });
          }
        } 
        // Distributor/Admin authorization
        else if (user.role !== 'admin' && user.role !== 'distributor') {
          return res.status(403).json({
            success: false,
            message: 'Not authorized to update orders'
          });
        }
        
        // Check if we're changing status to "Cancelled" and order is already paid
        // Only restore stock for paid orders that are being cancelled
        if (status === 'Cancelled' && originalStatus !== 'Cancelled' && order.isPaid) {
          try {
            // Process each order item and restore product stock
            const updatePromises = order.orderItems.map(async (item) => {
              // Find the product
              const product = await Product.findById(item.product);
              
              if (!product) {
                console.error(`Product not found for restoration: ${item.product}`);
                return null;
              }
              
              // Add stock back
              product.countInStock += item.quantity;
              
              // Save product with restored stock
              return product.save();
            });
            
            // Wait for all product updates to complete
            await Promise.all(updatePromises.filter(p => p !== null));
            
            console.log(`Stock restored for cancelled order ${order._id}`);
          } catch (stockError) {
            console.error('Error restoring stock:', stockError);
            // We'll still continue with the order update but log the error
          }
        }
        
        // Update order status and tracking info if provided
        if (status) {
          order.status = status;
          
          // Automatically update delivery status based on order status
          if (status === 'Delivered') {
            order.isDelivered = true;
            order.deliveredAt = Date.now();
          }
        }
        
        if (trackingNumber) {
          order.trackingNumber = trackingNumber;
        }
        
        if (trackingUrl) {
          order.trackingUrl = trackingUrl;
        }
        
        const updatedOrder = await order.save();
        
        return res.status(200).json({
          success: true,
          message: 'Order updated successfully',
          data: updatedOrder
        });
      } catch (error) {
        console.error('Error updating order:', error);
        return res.status(500).json({
          success: false,
          message: 'Server error',
          error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
      }
    });
  } else {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }
} 