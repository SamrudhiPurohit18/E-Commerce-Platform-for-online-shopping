import { isAuthenticated } from '@/middleware/auth';
import dbConnect from '@/utils/dbConnect';
import Order from '@/models/Order';
import Razorpay from 'razorpay';

export default async function handler(req, res) {
  // Only allow POST method
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    // Authenticate user
    await isAuthenticated(req, res, async (req, res) => {
      try {
        await dbConnect();
        const { user } = req;
        const { amount, currency, receipt, items, shippingAddress } = req.body;

        // Initialize Razorpay
        const instance = new Razorpay({
          // Use hardcoded test credentials temporarily
          key_id: "rzp_test_xhhHfrdPz8kElq", // Replace with your actual test key
          key_secret: "rALopF5UNAcI64OY8A3p8dqH" // Replace with your actual secret key
        });

        // Create Razorpay order
        const order = await instance.orders.create({
          amount,
          currency,
          receipt,
          notes: {
            userId: user._id.toString()
          }
        });

        if (!order) {
          return res.status(500).json({
            success: false,
            message: 'Error creating Razorpay order'
          });
        }

        // Calculate order details
        const orderItems = items.map(item => ({
          product: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          image: item.image
        }));

        const totalAmount = items.reduce(
          (sum, item) => sum + item.price * item.quantity, 
          0
        );

        // Save order to database
        const newOrder = await Order.create({
          user: user._id,
          orderItems,
          shippingAddress: {
            fullName: shippingAddress.name,
            address: shippingAddress.address,
            city: shippingAddress.city,
            state: shippingAddress.state,
            postalCode: shippingAddress.pincode,
            country: 'India', // Default for now
            phone: shippingAddress.phone
          },
          paymentMethod: 'Razorpay',
          paymentResult: {
            orderId: order.id,
            status: 'Pending'
          },
          itemsPrice: totalAmount,
          taxPrice: 0, // Can be calculated if needed
          shippingPrice: 0, // Free shipping
          totalPrice: totalAmount,
          isPaid: false,
          razorpayOrderId: order.id
        });

        // Return success with order details
        return res.status(200).json({
          success: true,
          order,
          orderId: newOrder._id
        });
      } catch (error) {
        console.error('Error creating order:', error);
        return res.status(500).json({
          success: false,
          message: 'Server error',
          error: process.env.NODE_ENV === 'development' ? error.message : undefined,
        });
      }
    });
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(401).json({
      success: false,
      message: 'Authentication error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
} 