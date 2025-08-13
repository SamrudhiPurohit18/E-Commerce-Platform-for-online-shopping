import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { 
  FaShoppingBag, FaTruck, FaArrowLeft, FaSearch,
  FaCheckCircle, FaBox, FaMapMarkerAlt, FaClipboardCheck, 
  FaQuestionCircle, FaSortAmountDown, FaSortAmountUp,
  FaTimes, FaExclamationTriangle
} from 'react-icons/fa';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

// Animation variants
const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.5 } }
};

const slideUp = {
  hidden: { y: 30, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.6, ease: "easeOut" } }
};

export default function Orders() {
  const router = useRouter();
  const { isAuthenticated, loading, isCustomer } = useAuth();
  const [orders, setOrders] = useState([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [sortDirection, setSortDirection] = useState('desc'); // 'asc' or 'desc'
  const [sortField, setSortField] = useState('createdAt');
  const [filterStatus, setFilterStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Cancellation states
  const [orderToCancelId, setOrderToCancelId] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  // Protect this page
  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (!isCustomer) {
        router.push('/dashboard');
      }
    }
  }, [isAuthenticated, isCustomer, loading, router]);

  // Fetch orders
  useEffect(() => {
    if (isAuthenticated && isCustomer) {
      const fetchOrders = async () => {
        try {
          setIsLoadingOrders(true);
          const { data } = await axios.get('/api/orders/user', { 
            withCredentials: true 
          });
          
          if (data.success) {
            setOrders(data.data);
          }
        } catch (error) {
          console.error('Error fetching orders:', error);
        } finally {
          setIsLoadingOrders(false);
        }
      };

      fetchOrders();
    }
  }, [isAuthenticated, isCustomer]);

  // Handle sorting
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc'); // Default to desc when changing fields
    }
  };

  // Get status color class
  const getStatusClass = (status) => {
    switch (status) {
      case 'Delivered':
        return 'bg-green-900/30 text-green-400';
      case 'Shipped':
        return 'bg-cyan-900/30 text-cyan-400';
      case 'Processing':
        return 'bg-blue-900/30 text-blue-400';
      case 'Pending':
        return 'bg-yellow-900/30 text-yellow-400';
      case 'Cancelled':
        return 'bg-red-900/30 text-red-400';
      default:
        return 'bg-gray-900/30 text-gray-400';
    }
  };

  // Get icon for status
  const getStatusIcon = (status) => {
    switch (status) {
      case 'Delivered':
        return <FaCheckCircle />;
      case 'Shipped':
        return <FaTruck />;
      case 'Processing':
        return <FaBox />;
      case 'Pending':
        return <FaClipboardCheck />;
      case 'Cancelled':
        return <FaQuestionCircle />;
      default:
        return <FaClipboardCheck />;
    }
  };

  // Filter and sort orders
  const filteredAndSortedOrders = () => {
    return [...orders]
      .filter(order => {
        // Status filter
        if (filterStatus && order.status !== filterStatus) return false;
        
        // Search filter (by order ID)
        if (searchTerm) {
          const searchLower = searchTerm.toLowerCase();
          return order._id.toLowerCase().includes(searchLower);
        }
        
        return true;
      })
      .sort((a, b) => {
        // Handle date sorting
        if (sortField === 'createdAt') {
          const dateA = new Date(a.createdAt);
          const dateB = new Date(b.createdAt);
          return sortDirection === 'asc' ? dateA - dateB : dateB - dateA;
        }
        
        // Handle price sorting
        if (sortField === 'totalPrice') {
          return sortDirection === 'asc' 
            ? a.totalPrice - b.totalPrice 
            : b.totalPrice - a.totalPrice;
        }
        
        // Handle status sorting
        if (sortField === 'status') {
          const statusOrder = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
          const indexA = statusOrder.indexOf(a.status);
          const indexB = statusOrder.indexOf(b.status);
          return sortDirection === 'asc' ? indexA - indexB : indexB - indexA;
        }
        
        // Default sorting
        return 0;
      });
  };

  // Handle order cancellation
  const openCancelModal = (orderId) => {
    setOrderToCancelId(orderId);
    setShowCancelModal(true);
  };

  const closeCancelModal = () => {
    setOrderToCancelId(null);
    setShowCancelModal(false);
  };

  const handleCancelOrder = async () => {
    if (!orderToCancelId) return;
    
    try {
      setIsCancelling(true);
      
      // Call API to cancel the order
      const { data } = await axios.put(`/api/orders/${orderToCancelId}`, 
        { status: 'Cancelled' },
        { withCredentials: true }
      );
      
      if (data.success) {
        // Update local orders list with the cancelled order
        setOrders(orders.map(order => 
          order._id === orderToCancelId ? { ...order, status: 'Cancelled' } : order
        ));
        
        // Show success toast
        toast.success('Order cancelled successfully');
        closeCancelModal();
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      
      // Show error toast with appropriate message
      if (error.response?.status === 403) {
        toast.error('You are not authorized to cancel this order');
      } else if (error.response?.status === 400) {
        toast.error(error.response.data.message || 'Only Pending or Processing orders can be cancelled');
      } else {
        toast.error('Failed to cancel order. Please try again.');
      }
    } finally {
      setIsCancelling(false);
    }
  };

  if (loading || isLoadingOrders) {
    return (
      <div className="flex justify-center items-center min-h-[80vh]">
        <div className="spinner-glow"></div>
        <p className="ml-3 text-white">Loading your orders...</p>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>My Orders | SwapCart</title>
        <meta name="description" content="View and track your orders on SwapCart" />
      </Head>

      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 min-h-screen py-8">
        {/* Background elements */}
        <div className="fixed inset-0 overflow-hidden z-0 opacity-20">
          <div className="absolute -left-20 top-20 h-60 w-60 bg-purple-700 rounded-full blur-3xl animate-pulse-slow"></div>
          <div className="absolute right-40 bottom-40 h-80 w-80 bg-blue-800 rounded-full blur-3xl animate-pulse-slow" style={{animationDelay: '2s'}}></div>
          <div className="absolute left-1/3 top-1/2 h-40 w-40 bg-indigo-800 rounded-full blur-2xl animate-pulse-slow" style={{animationDelay: '1s'}}></div>
        </div>

        <motion.div 
          initial="hidden"
          animate="visible"
          variants={fadeIn}
          className="container mx-auto px-4 relative z-10"
        >
          {/* Header */}
          <motion.div 
            variants={slideUp}
            className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4"
          >
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2 text-white">My Orders</h1>
              <p className="text-gray-400">View and track all your orders</p>
            </div>
            <Link 
              href="/dashboard/customer"
              className="btn btn-outline flex items-center gap-2"
            >
              <FaArrowLeft /> Back to Dashboard
            </Link>
          </motion.div>

          {/* Filters and Search */}
          <motion.div 
            variants={slideUp}
            className="glass-card p-4 md:p-6 mb-8"
          >
            <div className="flex flex-col md:flex-row gap-4 justify-between">
              {/* Status Filter */}
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-400 mb-2">Filter by Status</label>
                <select 
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-primary-light focus:border-transparent"
                >
                  <option value="">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              {/* Search */}
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-400 mb-2">Search by Order ID</label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search orders..."
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-primary-light focus:border-transparent"
                  />
                  <FaSearch className="absolute left-3.5 top-3.5 text-gray-500" />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Orders Table */}
          <motion.div 
            variants={slideUp}
            className="glass-card overflow-hidden mb-8"
          >
            {orders.length === 0 ? (
              <div className="p-8 text-center">
                <FaShoppingBag className="text-4xl text-gray-500 mx-auto mb-4" />
                <h3 className="text-xl font-medium text-white mb-2">No Orders Yet</h3>
                <p className="text-gray-400 mb-6">You haven't placed any orders yet.</p>
                <Link href="/" className="btn btn-primary">
                  Start Shopping
                </Link>
              </div>
            ) : filteredAndSortedOrders().length === 0 ? (
              <div className="p-8 text-center">
                <FaSearch className="text-4xl text-gray-500 mx-auto mb-4" />
                <h3 className="text-xl font-medium text-white mb-2">No Orders Found</h3>
                <p className="text-gray-400 mb-6">No orders match your current filters.</p>
                <button 
                  onClick={() => {
                    setFilterStatus('');
                    setSearchTerm('');
                  }}
                  className="btn btn-primary"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-700/50">
                  <thead className="bg-slate-800/50">
                    <tr>
                      <th 
                        className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer"
                        onClick={() => handleSort('_id')}
                      >
                        <div className="flex items-center">
                          Order ID
                          {sortField === '_id' && (
                            sortDirection === 'asc' ? <FaSortAmountUp className="ml-2" /> : <FaSortAmountDown className="ml-2" />
                          )}
                        </div>
                      </th>
                      <th 
                        className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer"
                        onClick={() => handleSort('createdAt')}
                      >
                        <div className="flex items-center">
                          Date
                          {sortField === 'createdAt' && (
                            sortDirection === 'asc' ? <FaSortAmountUp className="ml-2" /> : <FaSortAmountDown className="ml-2" />
                          )}
                        </div>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                        Items
                      </th>
                      <th 
                        className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer"
                        onClick={() => handleSort('totalPrice')}
                      >
                        <div className="flex items-center">
                          Total
                          {sortField === 'totalPrice' && (
                            sortDirection === 'asc' ? <FaSortAmountUp className="ml-2" /> : <FaSortAmountDown className="ml-2" />
                          )}
                        </div>
                      </th>
                      <th 
                        className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer"
                        onClick={() => handleSort('status')}
                      >
                        <div className="flex items-center">
                          Status
                          {sortField === 'status' && (
                            sortDirection === 'asc' ? <FaSortAmountUp className="ml-2" /> : <FaSortAmountDown className="ml-2" />
                          )}
                        </div>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                        Tracking
                      </th>
                      <th className="px-6 py-4 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700/50">
                    {filteredAndSortedOrders().map((order) => (
                      <tr key={order._id} className="hover:bg-slate-700/20 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                          #{order._id.substring(order._id.length - 8).toUpperCase()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-300">
                          <div className="max-w-xs">
                            {order.orderItems.map((item, index) => (
                              <div key={index} className="truncate">
                                {item.name} {item.quantity > 1 && <span className="text-gray-500">×{item.quantity}</span>}
                              </div>
                            )).slice(0, 2)}
                            {order.orderItems.length > 2 && (
                              <div className="text-xs text-gray-500">+{order.orderItems.length - 2} more</div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                          ₹{order.totalPrice.toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 inline-flex items-center gap-1 text-xs leading-5 font-semibold rounded-full ${getStatusClass(order.status)}`}>
                            {getStatusIcon(order.status)}
                            {order.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {order.trackingNumber ? (
                            order.trackingUrl ? (
                              <a 
                                href={order.trackingUrl} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="text-primary-light hover:underline font-medium inline-flex items-center"
                              >
                                <FaTruck className="mr-1" /> Track Package
                              </a>
                            ) : (
                              <span className="text-cyan-400">{order.trackingNumber}</span>
                            )
                          ) : (
                            <span className="text-gray-500">-</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right">
                          <div className="flex justify-end gap-2">
                            {(order.status === 'Pending' || order.status === 'Processing') && (
                              <button 
                                onClick={() => openCancelModal(order._id)} 
                                className="btn btn-sm btn-outline text-red-400 border-red-400 hover:bg-red-900/30"
                              >
                                Cancel
                              </button>
                            )}
                            <Link 
                              href={`/track/${order._id}`} 
                              className="btn btn-sm btn-outline text-primary-light"
                            >
                              Track Order
                            </Link>
                            <Link 
                              href={`/order-confirmation?orderId=${order._id}`} 
                              className="btn btn-sm btn-primary"
                            >
                              View Details
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>

          {/* Help Section */}
          <motion.div 
            variants={slideUp}
            className="glass-card p-6 text-center"
          >
            <h2 className="text-xl font-semibold mb-4 text-white">Need Help With Your Order?</h2>
            <p className="text-gray-400 mb-6 max-w-2xl mx-auto">
              If you have any questions about your orders or need assistance with tracking, returns, or exchanges, 
              our customer support team is here to help.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link 
                href="/contact" 
                className="btn btn-outline flex items-center justify-center gap-2"
              >
                Contact Support
              </Link>
              <Link 
                href="/faq" 
                className="btn btn-primary flex items-center justify-center gap-2"
              >
                View FAQs
              </Link>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Cancel Order Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-lg max-w-md w-full shadow-2xl overflow-hidden border border-slate-700">
            <div className="p-6 border-b border-slate-700">
              <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                <FaExclamationTriangle className="text-yellow-400" /> Cancel Order
              </h2>
            </div>
            <div className="p-6">
              <p className="text-gray-300 mb-4">
                Are you sure you want to cancel this order? This action cannot be undone.
              </p>
              <div className="bg-slate-700/50 p-4 rounded-lg text-sm text-yellow-300 mb-4">
                <p>Note: If payment has already been processed, refunds may take 5-7 business days to appear in your account.</p>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-900/50 flex justify-end gap-3 border-t border-slate-700">
              <button
                onClick={closeCancelModal}
                className="btn btn-outline"
                disabled={isCancelling}
              >
                Keep Order
              </button>
              <button
                onClick={handleCancelOrder}
                className="btn btn-danger flex items-center gap-2"
                disabled={isCancelling}
              >
                {isCancelling ? (
                  <>
                    <div className="spinner-sm"></div> Cancelling...
                  </>
                ) : (
                  <>
                    <FaTimes /> Cancel Order
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
} 