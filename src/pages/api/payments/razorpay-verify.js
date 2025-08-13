import crypto from 'crypto';
import dbConnect from '@/utils/dbConnect';
import Order from '@/models/Order';
import Product from '@/models/Product';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    await dbConnect();
    
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature 
    } = req.body;

    // Verify signature
    const generatedSignature = crypto
      .createHmac('sha256', "rALopF5UNAcI64OY8A3p8dqH") // Replace with your actual secret key
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');
    
    if (generatedSignature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature'
      });
    }

    // Find the order
    const order = await Order.findOne({ razorpayOrderId: razorpay_order_id });
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Skip stock update if the order is already paid
    if (order.isPaid) {
      return res.status(200).json({
        success: true,
        message: 'Payment already verified',
        orderId: order._id
      });
    }

    // Update product stock - reduce inventory for each item in the order
    try {
      // Process each order item and update product stock
      const updatePromises = order.orderItems.map(async (item) => {
        // Find the product
        const product = await Product.findById(item.product);
        
        if (!product) {
          throw new Error(`Product not found: ${item.product}`);
        }
        
        // Check if enough stock is available
        if (product.countInStock < item.quantity) {
          throw new Error(`Insufficient stock for ${product.name}. Available: ${product.countInStock}, Requested: ${item.quantity}`);
        }
        
        // Reduce stock
        product.countInStock = Math.max(0, product.countInStock - item.quantity);
        
        // Save product with updated stock
        return product.save();
      });
      
      // Wait for all product updates to complete
      await Promise.all(updatePromises);
      
      console.log(`Stock updated for order ${order._id}`);
    } catch (stockError) {
      console.error('Error updating stock:', stockError);
      // We'll still continue with the order update but log the error
    }

    // Update order - Set paid status and automatically set status to 'Processing'
    order.isPaid = true;
    order.paidAt = Date.now();
    order.status = 'Processing'; // Automatically move to Processing after payment (no distributor approval needed)
    order.paymentResult = {
      id: razorpay_payment_id,
      status: 'Completed',
      update_time: Date.now(),
      email_address: req.body.email || '',
    };

    const updatedOrder = await order.save();

    return res.status(200).json({
      success: true,
      message: 'Payment verified successfully',
      orderId: updatedOrder._id
    });
  } catch (error) {
    console.error('Error verifying payment:', error);
    return res.status(500).json({
      success: false,
      message: 'Error verifying payment',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
} 