import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { FaCheckCircle, FaShoppingBag, FaHome, FaBox, FaTruck, FaMapMarkerAlt, FaClipboardCheck } from 'react-icons/fa';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import { motion } from 'framer-motion';

export default function OrderConfirmation() {
  const router = useRouter();
  const { orderId } = router.query;
  const { isAuthenticated, loading } = useAuth();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Redirect if not authenticated
    if (!loading && !isAuthenticated) {
      router.push('/login');
    }
  }, [loading, isAuthenticated, router]);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!orderId) return;
      
      try {
        setIsLoading(true);
        const { data } = await axios.get(`/api/orders/${orderId}`);
        
        if (data.success) {
          setOrder(data.data);
        } else {
          setError('Failed to load order details');
        }
      } catch (err) {
        console.error('Error fetching order:', err);
        setError('Error loading order details');
      } finally {
        setIsLoading(false);
      }
    };

    if (isAuthenticated && orderId) {
      fetchOrder();
    }
  }, [isAuthenticated, orderId]);

  // Helper function to determine step completion
  const getStepStatus = (step, currentStatus) => {
    const statusOrder = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    const currentIndex = statusOrder.indexOf(currentStatus);
    const stepIndex = statusOrder.indexOf(step);
    
    if (currentStatus === 'Cancelled') {
      return step === 'Cancelled' ? 'current' : 'incomplete';
    }
    
    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'current';
    return 'incomplete';
  };

  if (loading || isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[80vh]">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <div className="max-w-2xl mx-auto glass-card p-8">
          <h1 className="text-2xl font-bold mb-4 text-white">Order Not Found</h1>
          <p className="text-gray-300 mb-6">{error || 'The order information could not be retrieved.'}</p>
          <Link href="/" className="btn btn-primary">
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Order Confirmation | SwapCart</title>
        <meta name="description" content="Your order has been placed successfully" />
      </Head>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto glass-card overflow-hidden">
          <div className="bg-gradient-to-r from-green-600 to-teal-600 p-6 text-white text-center">
            <FaCheckCircle className="text-6xl mx-auto mb-4" />
            <h1 className="text-3xl font-bold mb-2">Order Confirmed!</h1>
            <p className="text-lg">Thank you for shopping with SwapCart</p>
            <p className="text-lg font-medium mt-2">Order #{order._id.substring(order._id.length - 8)}</p>
          </div>
          
          {/* Order Tracking Section */}
          <div className="p-6 border-b border-slate-700/70 bg-slate-800/50">
            <h2 className="text-xl font-semibold mb-6 text-white">Track Your Order</h2>
            
            {order.status === 'Cancelled' ? (
              <div className="bg-red-900/30 border border-red-700/30 rounded-lg p-4 mb-6">
                <div className="flex items-center text-red-400">
                  <FaCheckCircle className="mr-2" />
                  <p className="font-medium">This order has been cancelled</p>
                </div>
              </div>
            ) : (
              <div className="relative">
                {/* Progress Bar */}
                <div className="hidden md:block absolute top-1/2 left-0 w-full h-1 bg-slate-700 -translate-y-1/2 z-0"></div>
                
                {/* Mobile Progress Bar (vertical) */}
                <div className="md:hidden absolute top-0 left-12 h-full w-1 bg-slate-700 z-0"></div>
                
                {/* Steps */}
                <div className="flex flex-col md:flex-row justify-between relative z-10">
                  {/* Step 1: Order Confirmed */}
                  <div className="flex md:flex-col items-center md:items-center mb-8 md:mb-0">
                    <div className={`flex items-center justify-center w-14 h-14 rounded-full mb-2 border-2 z-10 ${
                      getStepStatus('Pending', order.status) === 'completed' 
                        ? 'bg-green-500 border-green-500 text-white' 
                        : getStepStatus('Pending', order.status) === 'current'
                        ? 'bg-blue-500 border-blue-500 text-white'
                        : 'bg-slate-800 border-slate-600 text-gray-400'
                    }`}>
                      <FaClipboardCheck className="text-2xl" />
                    </div>
                    <div className="ml-4 md:ml-0 md:text-center">
                      <p className={`font-medium ${
                        getStepStatus('Pending', order.status) === 'completed' 
                          ? 'text-green-400' 
                          : getStepStatus('Pending', order.status) === 'current'
                          ? 'text-blue-400'
                          : 'text-gray-400'
                      }`}>Order Confirmed</p>
                      <p className="text-xs text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  {/* Step 2: Processing */}
                  <div className="flex md:flex-col items-center md:items-center mb-8 md:mb-0">
                    <div className={`flex items-center justify-center w-14 h-14 rounded-full mb-2 border-2 z-10 ${
                      getStepStatus('Processing', order.status) === 'completed' 
                        ? 'bg-green-500 border-green-500 text-white' 
                        : getStepStatus('Processing', order.status) === 'current'
                        ? 'bg-blue-500 border-blue-500 text-white'
                        : 'bg-slate-800 border-slate-600 text-gray-400'
                    }`}>
                      <FaBox className="text-2xl" />
                    </div>
                    <div className="ml-4 md:ml-0 md:text-center">
                      <p className={`font-medium ${
                        getStepStatus('Processing', order.status) === 'completed' 
                          ? 'text-green-400' 
                          : getStepStatus('Processing', order.status) === 'current'
                          ? 'text-blue-400'
                          : 'text-gray-400'
                      }`}>Processing</p>
                      <p className="text-xs text-gray-500">
                        {getStepStatus('Processing', order.status) !== 'incomplete' 
                          ? order.isPaid ? 'Order is being prepared' : 'Awaiting payment' 
                          : '-'}
                      </p>
                    </div>
                  </div>
                  
                  {/* Step 3: Shipped */}
                  <div className="flex md:flex-col items-center md:items-center mb-8 md:mb-0">
                    <div className={`flex items-center justify-center w-14 h-14 rounded-full mb-2 border-2 z-10 ${
                      getStepStatus('Shipped', order.status) === 'completed' 
                        ? 'bg-green-500 border-green-500 text-white' 
                        : getStepStatus('Shipped', order.status) === 'current'
                        ? 'bg-blue-500 border-blue-500 text-white'
                        : 'bg-slate-800 border-slate-600 text-gray-400'
                    }`}>
                      <FaTruck className="text-2xl" />
                    </div>
                    <div className="ml-4 md:ml-0 md:text-center">
                      <p className={`font-medium ${
                        getStepStatus('Shipped', order.status) === 'completed' 
                          ? 'text-green-400' 
                          : getStepStatus('Shipped', order.status) === 'current'
                          ? 'text-blue-400'
                          : 'text-gray-400'
                      }`}>Shipped</p>
                      <p className="text-xs text-gray-500">
                        {getStepStatus('Shipped', order.status) !== 'incomplete' 
                          ? order.trackingNumber ? `Tracking: ${order.trackingNumber}` : 'Your order is on the way'
                          : '-'}
                      </p>
                    </div>
                  </div>
                  
                  {/* Step 4: Delivered */}
                  <div className="flex md:flex-col items-center md:items-center">
                    <div className={`flex items-center justify-center w-14 h-14 rounded-full mb-2 border-2 z-10 ${
                      getStepStatus('Delivered', order.status) === 'completed' 
                        ? 'bg-green-500 border-green-500 text-white' 
                        : getStepStatus('Delivered', order.status) === 'current'
                        ? 'bg-blue-500 border-blue-500 text-white'
                        : 'bg-slate-800 border-slate-600 text-gray-400'
                    }`}>
                      <FaMapMarkerAlt className="text-2xl" />
                    </div>
                    <div className="ml-4 md:ml-0 md:text-center">
                      <p className={`font-medium ${
                        getStepStatus('Delivered', order.status) === 'completed' 
                          ? 'text-green-400' 
                          : getStepStatus('Delivered', order.status) === 'current'
                          ? 'text-blue-400'
                          : 'text-gray-400'
                      }`}>Delivered</p>
                      <p className="text-xs text-gray-500">
                        {order.isDelivered ? new Date(order.deliveredAt).toLocaleDateString() : '-'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Tracking Information */}
            {order.trackingNumber && (
              <div className="mt-8 p-4 rounded-lg bg-blue-900/20 border border-blue-700/30">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                  <div>
                    <p className="text-blue-400 font-medium mb-1">Tracking Number:</p>
                    <p className="text-white">{order.trackingNumber}</p>
                  </div>
                  {order.trackingUrl && (
                    <a 
                      href={order.trackingUrl} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="mt-2 md:mt-0 btn btn-primary text-sm px-4 py-2"
                    >
                      Track Shipment
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
          
          <div className="p-6 md:p-8">
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4 text-white">Order Summary</h2>
              <div className="space-y-4 text-gray-300">
                <div className="flex justify-between py-2 border-b border-slate-700/50">
                  <span className="text-gray-400">Order Date:</span>
                  <span className="font-medium text-white">{new Date(order.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-700/50">
                  <span className="text-gray-400">Payment Method:</span>
                  <span className="font-medium text-white">Razorpay</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-700/50">
                  <span className="text-gray-400">Payment Status:</span>
                  <span className={`font-medium ${order.isPaid ? 'text-green-400' : 'text-yellow-400'}`}>
                    {order.isPaid ? 'Paid' : 'Pending'}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-700/50">
                  <span className="text-gray-400">Shipping Address:</span>
                  <span className="font-medium text-right text-white">
                    {order.shippingAddress.fullName}<br />
                    {order.shippingAddress.address}<br />
                    {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}<br />
                    {order.shippingAddress.country}<br />
                    Phone: {order.shippingAddress.phone}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4 text-white">Order Items</h2>
              <div className="divide-y divide-slate-700/50">
                {order.orderItems.map((item) => (
                  <div key={item._id} className="py-3 flex justify-between items-center">
                    <div className="flex items-center">
                      <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-md bg-slate-700">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center">
                            <span className="text-gray-500 text-xs">No image</span>
                          </div>
                        )}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-white">{item.name}</div>
                        <div className="text-sm text-gray-400">Qty: {item.quantity}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-white">₹{item.price.toFixed(2)}</div>
                      <div className="text-sm font-bold text-white">₹{(item.price * item.quantity).toFixed(2)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4 text-white">Price Details</h2>
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b border-slate-700/50">
                  <span className="text-gray-400">Items Total:</span>
                  <span className="font-medium text-white">₹{order.itemsPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-700/50">
                  <span className="text-gray-400">Shipping:</span>
                  <span className="font-medium text-white">₹{order.shippingPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-700/50">
                  <span className="text-gray-400">Tax:</span>
                  <span className="font-medium text-white">₹{order.taxPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-2 font-bold text-lg">
                  <span className="text-white">Total:</span>
                  <span className="text-white">₹{order.totalPrice.toFixed(2)}</span>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col md:flex-row gap-4">
              <Link 
                href="/"
                className="btn btn-outline flex-1 flex items-center justify-center"
              >
                <FaHome className="mr-2" /> Continue Shopping
              </Link>
              <Link 
                href="/dashboard/customer"
                className="btn btn-primary flex-1 flex items-center justify-center"
              >
                <FaShoppingBag className="mr-2" /> View My Orders
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
} 