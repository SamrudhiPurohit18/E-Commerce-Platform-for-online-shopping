import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { FaCheckCircle, FaShoppingBag, FaHome, FaBox, FaTruck, FaMapMarkerAlt, FaClipboardCheck, FaQuestionCircle } from 'react-icons/fa';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import { motion } from 'framer-motion';

export default function TrackOrder() {
  const router = useRouter();
  const { id } = router.query;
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
      if (!id) return;
      
      try {
        setIsLoading(true);
        const { data } = await axios.get(`/api/orders/${id}`);
        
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

    if (isAuthenticated && id) {
      fetchOrder();
    }
  }, [isAuthenticated, id]);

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
        <div className="spinner-glow"></div>
        <p className="ml-3 text-white">Loading order details...</p>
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
        <title>Track Order | SwapCart</title>
        <meta name="description" content="Track your SwapCart order status and shipping" />
      </Head>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Header Section */}
          <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Track Your Order</h1>
              <p className="text-gray-400">Order #{order._id.substring(order._id.length - 8).toUpperCase()}</p>
            </div>
            <div className="mt-4 md:mt-0">
              <Link 
                href="/dashboard/customer" 
                className="text-primary-light hover:text-primary-light/80 transition-colors font-medium flex items-center"
              >
                <FaHome className="mr-2" /> Back to Dashboard
              </Link>
            </div>
          </div>

          {/* Order Status Card */}
          <div className="glass-card mb-8 overflow-hidden">
            <div className={`px-6 py-4 text-white ${
              order.status === 'Delivered' 
                ? 'bg-gradient-to-r from-green-600 to-green-800' 
                : order.status === 'Cancelled'
                ? 'bg-gradient-to-r from-red-600 to-red-800'
                : order.status === 'Shipped'
                ? 'bg-gradient-to-r from-cyan-600 to-cyan-800'
                : 'bg-gradient-to-r from-blue-600 to-blue-800'
            }`}>
              <div className="flex flex-wrap items-center justify-between">
                <div>
                  <h2 className="text-lg font-medium mb-1">Current Status</h2>
                  <div className="flex items-center">
                    {order.status === 'Delivered' && <FaCheckCircle className="mr-2" />}
                    {order.status === 'Shipped' && <FaTruck className="mr-2" />}
                    {order.status === 'Processing' && <FaBox className="mr-2" />}
                    {order.status === 'Pending' && <FaClipboardCheck className="mr-2" />}
                    {order.status === 'Cancelled' && <FaQuestionCircle className="mr-2" />}
                    <span className="text-2xl font-bold">{order.status}</span>
                  </div>
                </div>
                <div className="mt-4 md:mt-0">
                  <div className="text-sm">Order Date: {new Date(order.createdAt).toLocaleDateString()}</div>
                  {order.isDelivered && (
                    <div className="text-sm">Delivered: {new Date(order.deliveredAt).toLocaleDateString()}</div>
                  )}
                </div>
              </div>
            </div>

            {/* Tracking Progress Bar */}
            <div className="p-8">
              {order.status === 'Cancelled' ? (
                <div className="bg-red-900/30 border border-red-700/30 rounded-lg p-4 mb-6">
                  <div className="flex items-center text-red-400">
                    <FaQuestionCircle className="mr-2 text-xl" />
                    <div>
                      <p className="font-medium text-lg">Order Cancelled</p>
                      <p className="text-sm text-gray-400 mt-1">This order has been cancelled and will not be processed.</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="relative mb-8">
                  {/* Progress Bar */}
                  <div className="hidden md:block absolute top-1/2 left-0 w-full h-2 bg-slate-700 -translate-y-1/2 z-0 rounded-full overflow-hidden">
                    {/* Filled Progress */}
                    <div 
                      className={`h-full ${
                        order.status === 'Delivered' 
                          ? 'bg-green-500' 
                          : order.status === 'Shipped'
                          ? 'bg-cyan-500'
                          : 'bg-blue-500'
                      }`}
                      style={{ 
                        width: order.status === 'Pending' 
                          ? '25%' 
                          : order.status === 'Processing' 
                          ? '50%' 
                          : order.status === 'Shipped' 
                          ? '75%' 
                          : '100%' 
                      }}
                    ></div>
                  </div>
                  
                  {/* Mobile Progress Bar (vertical) */}
                  <div className="md:hidden absolute top-0 left-12 h-full w-2 bg-slate-700 z-0 rounded-full overflow-hidden">
                    <div 
                      className={`w-full ${
                        order.status === 'Delivered' 
                          ? 'bg-green-500' 
                          : order.status === 'Shipped'
                          ? 'bg-cyan-500'
                          : 'bg-blue-500'
                      }`}
                      style={{ 
                        height: order.status === 'Pending' 
                          ? '25%' 
                          : order.status === 'Processing' 
                          ? '50%' 
                          : order.status === 'Shipped' 
                          ? '75%' 
                          : '100%' 
                      }}
                    ></div>
                  </div>
                  
                  {/* Steps */}
                  <div className="flex flex-col md:flex-row justify-between relative z-10">
                    {/* Step 1: Order Confirmed */}
                    <div className="flex md:flex-col items-center md:items-center mb-10 md:mb-0">
                      <div className={`flex items-center justify-center w-16 h-16 rounded-full mb-2 border-2 z-10 ${
                        getStepStatus('Pending', order.status) === 'completed' 
                          ? 'bg-green-500 border-green-500 text-white' 
                          : getStepStatus('Pending', order.status) === 'current'
                          ? 'bg-blue-500 border-blue-500 text-white'
                          : 'bg-slate-800 border-slate-600 text-gray-400'
                      }`}>
                        <FaClipboardCheck className="text-2xl" />
                      </div>
                      <div className="ml-4 md:ml-0 md:text-center">
                        <p className={`font-medium text-lg ${
                          getStepStatus('Pending', order.status) === 'completed' 
                            ? 'text-green-400' 
                            : getStepStatus('Pending', order.status) === 'current'
                            ? 'text-blue-400'
                            : 'text-gray-400'
                        }`}>Confirmed</p>
                        <p className="text-xs text-gray-500">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    
                    {/* Step 2: Processing */}
                    <div className="flex md:flex-col items-center md:items-center mb-10 md:mb-0">
                      <div className={`flex items-center justify-center w-16 h-16 rounded-full mb-2 border-2 z-10 ${
                        getStepStatus('Processing', order.status) === 'completed' 
                          ? 'bg-green-500 border-green-500 text-white' 
                          : getStepStatus('Processing', order.status) === 'current'
                          ? 'bg-blue-500 border-blue-500 text-white'
                          : 'bg-slate-800 border-slate-600 text-gray-400'
                      }`}>
                        <FaBox className="text-2xl" />
                      </div>
                      <div className="ml-4 md:ml-0 md:text-center">
                        <p className={`font-medium text-lg ${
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
                    <div className="flex md:flex-col items-center md:items-center mb-10 md:mb-0">
                      <div className={`flex items-center justify-center w-16 h-16 rounded-full mb-2 border-2 z-10 ${
                        getStepStatus('Shipped', order.status) === 'completed' 
                          ? 'bg-green-500 border-green-500 text-white' 
                          : getStepStatus('Shipped', order.status) === 'current'
                          ? 'bg-blue-500 border-blue-500 text-white'
                          : 'bg-slate-800 border-slate-600 text-gray-400'
                      }`}>
                        <FaTruck className="text-2xl" />
                      </div>
                      <div className="ml-4 md:ml-0 md:text-center">
                        <p className={`font-medium text-lg ${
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
                      <div className={`flex items-center justify-center w-16 h-16 rounded-full mb-2 border-2 z-10 ${
                        getStepStatus('Delivered', order.status) === 'completed' 
                          ? 'bg-green-500 border-green-500 text-white' 
                          : getStepStatus('Delivered', order.status) === 'current'
                          ? 'bg-blue-500 border-blue-500 text-white'
                          : 'bg-slate-800 border-slate-600 text-gray-400'
                      }`}>
                        <FaMapMarkerAlt className="text-2xl" />
                      </div>
                      <div className="ml-4 md:ml-0 md:text-center">
                        <p className={`font-medium text-lg ${
                          getStepStatus('Delivered', order.status) === 'completed' 
                            ? 'text-green-400' 
                            : getStepStatus('Delivered', order.status) === 'current'
                            ? 'text-blue-400'
                            : 'text-gray-400'
                        }`}>Delivered</p>
                        <p className="text-xs text-gray-500">
                          {order.isDelivered ? new Date(order.deliveredAt).toLocaleDateString() : 'Estimated delivery date'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Tracking Information */}
              {order.trackingNumber && (
                <div className="mt-8 p-4 rounded-lg bg-slate-800">
                  <h3 className="text-xl font-medium mb-4 text-white">Shipping Information</h3>
                  <div className="flex flex-col md:flex-row justify-between">
                    <div className="mb-4 md:mb-0">
                      <p className="text-gray-400 text-sm mb-1">Tracking Number:</p>
                      <p className="text-white font-medium">{order.trackingNumber}</p>
                    </div>
                    <div className="mb-4 md:mb-0">
                      <p className="text-gray-400 text-sm mb-1">Shipping Address:</p>
                      <p className="text-white">
                        {order.shippingAddress.fullName}<br />
                        {order.shippingAddress.address}<br />
                        {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
                      </p>
                    </div>
                    {order.trackingUrl && (
                      <div className="self-end">
                        <a 
                          href={order.trackingUrl} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="btn btn-primary text-sm px-4 py-2 flex items-center"
                        >
                          <FaTruck className="mr-2" /> Track with Courier
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Order Items */}
          <div className="glass-card mb-8">
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-4 text-white">Order Items</h2>
              <div className="divide-y divide-slate-700/50">
                {order.orderItems.map((item) => (
                  <div key={item._id} className="py-4 flex items-center">
                    <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-md bg-slate-700">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center">
                          <span className="text-gray-500 text-xs">No image</span>
                        </div>
                      )}
                    </div>
                    <div className="ml-6 flex-1">
                      <h3 className="text-white font-medium">{item.name}</h3>
                      <p className="text-gray-400 mt-1">Quantity: {item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-medium">₹{item.price.toFixed(2)}</p>
                      <p className="text-gray-400 mt-1">₹{(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col md:flex-row gap-4 mt-8">
            <Link 
              href={`/order-confirmation?orderId=${order._id}`}
              className="btn btn-outline flex-1 flex items-center justify-center"
            >
              <FaClipboardCheck className="mr-2" /> View Order Details
            </Link>
            <Link 
              href="/dashboard/customer"
              className="btn btn-primary flex-1 flex items-center justify-center"
            >
              <FaShoppingBag className="mr-2" /> Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    </>
  );
} 