import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { 
  FaShoppingBag, FaTruck, FaArrowLeft, FaSearch,
  FaCheckCircle, FaBox, FaMapMarkerAlt, FaClipboardCheck, 
  FaQuestionCircle, FaSortAmountDown, FaSortAmountUp,
  FaShippingFast, FaEdit, FaTimesCircle, FaTimes
} from 'react-icons/fa';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import { motion } from 'framer-motion';

// Animation variants
const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.5 } }
};

const slideUp = {
  hidden: { y: 30, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.6, ease: "easeOut" } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1
    }
  }
};

export default function DistributorOrders() {
  const router = useRouter();
  const { isAuthenticated, loading, isDistributor, user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [sortDirection, setSortDirection] = useState('desc'); // 'asc' or 'desc'
  const [sortField, setSortField] = useState('createdAt');
  const [filterStatus, setFilterStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState({
    status: '',
    trackingNumber: '',
    trackingUrl: ''
  });

  // Protect this page
  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (!isDistributor) {
        router.push('/dashboard');
      }
    }
  }, [isAuthenticated, isDistributor, loading, router]);

  // Fetch orders
  useEffect(() => {
    const fetchOrders = async () => {
      if (isAuthenticated && isDistributor) {
        try {
          setIsLoadingOrders(true);
          const { data } = await axios.get('/api/orders/distributor', {
            withCredentials: true
          });
          
          if (data.success) {
            setOrders(data.data);
          } else {
            toast.error(data.message || 'Failed to fetch orders');
          }
        } catch (error) {
          console.error('Error fetching orders:', error);
          toast.error('Error loading orders. Please try again.');
        } finally {
          setIsLoadingOrders(false);
        }
      }
    };

    if (isAuthenticated && isDistributor) {
      fetchOrders();
    }
  }, [isAuthenticated, isDistributor]);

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
        
        // Search filter (by order ID or customer name)
        if (searchTerm) {
          const searchLower = searchTerm.toLowerCase();
          const customerName = order.shippingAddress?.fullName?.toLowerCase() || '';
          return order._id.toLowerCase().includes(searchLower) || customerName.includes(searchLower);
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

  // Open order update modal
  const openOrderModal = (order) => {
    setSelectedOrder(order);
    setUpdateData({
      status: order.status,
      trackingNumber: order.trackingNumber || '',
      trackingUrl: order.trackingUrl || ''
    });
    setOrderModalOpen(true);
  };

  // Close order update modal
  const closeOrderModal = () => {
    setSelectedOrder(null);
    setOrderModalOpen(false);
  };

  // Handle update order
  const handleUpdateOrder = async () => {
    if (!selectedOrder) return;
    
    try {
      setIsUpdating(true);
      const { data } = await axios.put(`/api/orders/${selectedOrder._id}`, updateData, {
        withCredentials: true
      });
      
      if (data.success) {
        // Update the orders list with the updated order
        setOrders(orders.map(order => 
          order._id === selectedOrder._id ? data.data : order
        ));
        
        // Show appropriate success message based on the action
        if (updateData.status === 'Cancelled') {
          toast.success('Order cancelled successfully');
        } else if (updateData.status === 'Shipped') {
          toast.success('Order marked as shipped and tracking information added');
        } else if (updateData.status === 'Delivered') {
          toast.success('Order marked as delivered successfully');
        } else {
          toast.success('Order updated successfully');
        }
        
        closeOrderModal();
      } else {
        toast.error(data.message || 'Failed to update order');
      }
    } catch (error) {
      console.error('Error updating order:', error);
      
      // Provide more detailed error messages
      if (error.response?.status === 403) {
        toast.error('You are not authorized to update this order');
      } else if (error.response?.status === 400) {
        toast.error(error.response.data.message || 'Invalid update request');
      } else {
        toast.error('Error updating order. Please try again.');
      }
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading || isLoadingOrders) {
    return (
      <div className="flex justify-center items-center min-h-[80vh]">
        <div className="spinner-glow"></div>
        <p className="ml-3 text-white">Loading orders...</p>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Manage Orders | Distributor Dashboard | SwapCart</title>
        <meta name="description" content="Manage customer orders on SwapCart" />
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
              <h1 className="text-3xl md:text-4xl font-bold mb-2 text-white">Manage Orders</h1>
              <p className="text-gray-400">View and manage customer orders</p>
            </div>
            <Link 
              href="/dashboard/distributor"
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
                <label className="block text-sm font-medium text-gray-400 mb-2">Search by Order ID or Customer</label>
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
                <h3 className="text-xl font-medium text-white mb-2">No Orders Found</h3>
                <p className="text-gray-400 mb-6">There are no customer orders to display.</p>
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
                        Customer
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
                        Payment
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
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                          {order.shippingAddress?.fullName || 'N/A'}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-300">
                          <div className="max-w-xs">
                            {order.orderItems
                              .map((item, index) => (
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
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            order.isPaid ? 'bg-green-900/30 text-green-400' : 'bg-yellow-900/30 text-yellow-400'
                          }`}>
                            {order.isPaid ? 'Paid' : 'Pending'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openOrderModal(order)}
                              className="btn btn-sm btn-primary flex items-center gap-1"
                            >
                              <FaEdit className="text-xs" /> Update
                            </button>
                            <Link 
                              href={`/track/${order._id}`}
                              target="_blank" 
                              className="btn btn-sm btn-outline text-primary-light"
                            >
                              View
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

          {/* Order Status Guide */}
          <motion.div 
            variants={slideUp}
            className="glass-card p-6 mb-8"
          >
            <h2 className="text-xl font-semibold mb-4 text-white">Order Status Guide</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-800/80 p-4 rounded-lg">
                <h3 className="font-medium text-blue-400 flex items-center gap-2 mb-2">
                  <FaBox /> Processing
                </h3>
                <p className="text-gray-400 text-sm">
                  Order is confirmed and payment received. Items are being prepared for shipping.
                </p>
              </div>
              <div className="bg-slate-800/80 p-4 rounded-lg">
                <h3 className="font-medium text-cyan-400 flex items-center gap-2 mb-2">
                  <FaTruck /> Shipped
                </h3>
                <p className="text-gray-400 text-sm">
                  Order has been dispatched to the courier service. Add tracking information at this stage.
                </p>
              </div>
              <div className="bg-slate-800/80 p-4 rounded-lg">
                <h3 className="font-medium text-green-400 flex items-center gap-2 mb-2">
                  <FaCheckCircle /> Delivered
                </h3>
                <p className="text-gray-400 text-sm">
                  Order has been delivered to the customer. This status is automatically updated if tracking shows delivery.
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Order Update Modal */}
      {orderModalOpen && selectedOrder && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-lg max-w-xl w-full shadow-2xl overflow-hidden border border-slate-700">
            <div className="p-6 border-b border-slate-700">
              <h2 className="text-xl font-semibold text-white">
                Update Order #{selectedOrder._id.substring(selectedOrder._id.length - 8).toUpperCase()}
              </h2>
            </div>
            <div className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Order Status
                </label>
                <select
                  value={updateData.status}
                  onChange={(e) => setUpdateData({...updateData, status: e.target.value})}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-primary-light focus:border-transparent"
                >
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled - No refund required</option>
                </select>
                
                {updateData.status === 'Cancelled' && (
                  <div className="mt-3 bg-red-900/30 border border-red-900/50 rounded-lg p-3 text-red-300 text-sm">
                    <p className="font-semibold mb-1">Warning: Cancellation Info</p>
                    <p>Cancelling an order will permanently stop it from being processed further.</p>
                    <p className="mt-2">- If payment was made, you may need to process a refund separately</p>
                    <p>- The customer will be notified of the cancellation</p>
                  </div>
                )}
              </div>

              {updateData.status === 'Shipped' && (
                <>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Tracking Number
                    </label>
                    <input
                      type="text"
                      value={updateData.trackingNumber}
                      onChange={(e) => setUpdateData({...updateData, trackingNumber: e.target.value})}
                      placeholder="Enter tracking number"
                      className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-primary-light focus:border-transparent"
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Tracking URL (Optional)
                    </label>
                    <input
                      type="text"
                      value={updateData.trackingUrl}
                      onChange={(e) => setUpdateData({...updateData, trackingUrl: e.target.value})}
                      placeholder="Enter tracking URL"
                      className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-primary-light focus:border-transparent"
                    />
                  </div>
                </>
              )}

              <div className="mt-6 bg-slate-700/50 p-4 rounded-lg">
                <h3 className="font-medium text-white mb-2">Order Details</h3>
                <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                  <div>
                    <p className="text-gray-400">Customer:</p>
                    <p className="text-white">{selectedOrder.shippingAddress?.fullName}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Date:</p>
                    <p className="text-white">{new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Total Amount:</p>
                    <p className="text-white">₹{selectedOrder.totalPrice.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Payment Status:</p>
                    <p className={selectedOrder.isPaid ? 'text-green-400' : 'text-yellow-400'}>
                      {selectedOrder.isPaid ? 'Paid' : 'Pending'}
                    </p>
                  </div>
                </div>
                
                {/* Order Items Section */}
                <div className="border-t border-slate-600 pt-3 mt-3">
                  <h4 className="font-medium text-white mb-2">Order Items</h4>
                  <div className="max-h-48 overflow-y-auto pr-2 space-y-2">
                    {selectedOrder.orderItems.map((item, index) => (
                      <div key={index} className="flex justify-between items-center bg-slate-800/70 p-2 rounded-lg">
                        <div className="flex items-center">
                          {item.image ? (
                            <img src={item.image} alt={item.name} className="h-10 w-10 rounded-md object-cover mr-3" />
                          ) : (
                            <div className="h-10 w-10 bg-slate-700 rounded-md flex items-center justify-center mr-3">
                              <FaBox className="text-gray-500" />
                            </div>
                          )}
                          <span className="text-white">{item.name}</span>
                        </div>
                        <div className="text-right">
                          <div className="text-gray-300">₹{item.price.toFixed(2)}</div>
                          <div className="text-xs text-gray-500">Qty: {item.quantity}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-900/50 flex justify-end gap-3 border-t border-slate-700">
              <button
                onClick={closeOrderModal}
                className="btn btn-outline"
                disabled={isUpdating}
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateOrder}
                className={`btn flex items-center gap-2 ${updateData.status === 'Cancelled' ? 'btn-danger' : 'btn-primary'}`}
                disabled={isUpdating}
              >
                {isUpdating ? (
                  <>
                    <div className="spinner-sm"></div> Updating...
                  </>
                ) : updateData.status === 'Cancelled' ? (
                  <>
                    <FaTimes /> Cancel Order
                  </>
                ) : (
                  <>
                    <FaEdit /> Update Order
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