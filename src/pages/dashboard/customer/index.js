import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { 
  FaShoppingBag, FaHeart, FaUser, FaHistory, FaShoppingCart, FaBox, 
  FaMapMarkerAlt, FaEnvelope, FaCreditCard, FaStore, FaArrowRight,
  FaClipboardList, FaBell, FaTags, FaGift, FaStar, FaChartLine,
  FaMoon, FaSun, FaRocket, FaShieldAlt, FaCrown, FaFire, FaBolt,
  FaCube, FaLayerGroup, FaGem, FaCode, FaTruck, FaTimes, FaExclamationTriangle
} from 'react-icons/fa';
import { useAuth } from '@/context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';

// Enhanced animation variants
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

const popIn = {
  hidden: { scale: 0.9, opacity: 0 },
  visible: { 
    scale: 1, 
    opacity: 1, 
    transition: { 
      type: "spring", 
      stiffness: 300, 
      damping: 20, 
      duration: 0.4 
    } 
  }
};

const slideInLeft = {
  hidden: { x: -30, opacity: 0 },
  visible: { x: 0, opacity: 1, transition: { duration: 0.5, ease: "easeOut" } }
};

const slideInRight = {
  hidden: { x: 30, opacity: 0 },
  visible: { x: 0, opacity: 1, transition: { duration: 0.5, ease: "easeOut" } }
};

// New 3D card effect
const cardHover = {
  rest: { 
    rotateY: 0, 
    rotateX: 0, 
    scale: 1,
    transition: { 
      duration: 0.5, 
      ease: "easeOut" 
    } 
  },
  hover: { 
    rotateY: 5, 
    rotateX: -5, 
    scale: 1.05,
    transition: { 
      duration: 0.4, 
      ease: "easeOut" 
    } 
  }
};

export default function CustomerDashboard() {
  const { user, loading, isAuthenticated, isCustomer } = useAuth();
  const router = useRouter();
  const [userStats, setUserStats] = useState({
    totalOrders: 0,
    wishlistItems: 0,
    savedAddresses: 0,
    recentViews: 0
  });
  const [orders, setOrders] = useState([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  
  // Cancellation states
  const [orderToCancelId, setOrderToCancelId] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  
  // Force dark mode only - no toggling
  useEffect(() => {
    // Always enforce dark mode
    document.documentElement.classList.add('dark');
    localStorage.setItem('theme', 'dark');
  }, []);
  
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

  // Fetch real user orders and stats
  useEffect(() => {
    if (isAuthenticated && isCustomer) {
      const fetchUserOrders = async () => {
        try {
          setIsLoadingOrders(true);
          const { data } = await axios.get('/api/orders/user', { 
            withCredentials: true 
          });
          
          if (data.success) {
            const userOrders = data.data;
            setOrders(userOrders);
            
            // Update stats with real data
            setUserStats(prev => ({
              ...prev,
              totalOrders: userOrders.length
            }));
          }
        } catch (error) {
          console.error('Error fetching orders:', error);
          // If error, keep some placeholder data
          setUserStats(prev => ({
            ...prev,
            totalOrders: 0
          }));
        } finally {
          setIsLoadingOrders(false);
        }
      };

      // Fetch wishlist items count
      const fetchWishlistCount = async () => {
        try {
          const { data } = await axios.get('/api/wishlist', { 
            withCredentials: true 
          });
          if (data.success) {
            setUserStats(prev => ({
              ...prev,
              wishlistItems: data.data.length
            }));
          }
        } catch (error) {
          console.error('Error fetching wishlist:', error);
        }
      };

      fetchUserOrders();
      fetchWishlistCount();
      
      // For now, keep these stats static
      setUserStats(prev => ({
        ...prev,
        savedAddresses: user?.address ? 1 : 0,
        recentViews: 12
      }));
    }
  }, [isAuthenticated, isCustomer, user]);

  // Handle order cancellation
  const openCancelModal = (orderId, e) => {
    e.preventDefault(); // Prevent navigating to order details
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

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[80vh] bg-slate-900 text-white">
        <div className="spinner-glow"></div>
        <p className="ml-5 font-medium text-primary-light">Loading dashboard...</p>
      </div>
    );
  }

  if (!isAuthenticated || !isCustomer) {
    return (
      <div className="flex justify-center items-center min-h-[80vh] bg-slate-900 text-white">
        <p className="text-lg font-medium">Please log in to access this page. Redirecting...</p>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Customer Dashboard | SwapCart</title>
        <meta name="description" content="Manage your orders and account on SwapCart" />
      </Head>

      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 min-h-screen py-8">
        {/* Animated background elements */}
        <div className="fixed inset-0 overflow-hidden z-0 opacity-20">
          <div className="absolute -left-20 top-20 h-60 w-60 bg-purple-700 rounded-full blur-3xl animate-pulse-slow"></div>
          <div className="absolute right-40 bottom-40 h-80 w-80 bg-blue-800 rounded-full blur-3xl animate-pulse-slow" style={{animationDelay: '2s'}}></div>
          <div className="absolute left-1/3 top-1/2 h-40 w-40 bg-indigo-800 rounded-full blur-2xl animate-pulse-slow" style={{animationDelay: '1s'}}></div>
          
          {/* Floating particles */}
          <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-cyan-500 rounded-full shadow-lg shadow-cyan-500/50 animate-float" style={{animationDelay: '0s'}}></div>
          <div className="absolute top-1/3 left-2/3 w-2 h-2 bg-purple-500 rounded-full shadow-lg shadow-purple-500/50 animate-float" style={{animationDelay: '1s'}}></div>
          <div className="absolute top-2/3 left-1/5 w-1.5 h-1.5 bg-blue-500 rounded-full shadow-lg shadow-blue-500/50 animate-float" style={{animationDelay: '2s'}}></div>
          <div className="absolute top-3/4 left-3/4 w-1 h-1 bg-indigo-500 rounded-full shadow-lg shadow-indigo-500/50 animate-float" style={{animationDelay: '1.5s'}}></div>
          <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-pink-500 rounded-full shadow-lg shadow-pink-500/50 animate-float" style={{animationDelay: '0.5s'}}></div>
          
          {/* Grid lines */}
          <div className="absolute inset-0 opacity-10">
            <div className="h-full w-full" style={{
              backgroundImage: 'linear-gradient(to right, rgba(99, 102, 241, 0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(99, 102, 241, 0.1) 1px, transparent 1px)',
              backgroundSize: '4rem 4rem'
            }}></div>
          </div>
        </div>

        <motion.div 
          initial="hidden"
          animate="visible"
          variants={fadeIn}
          className="container mx-auto px-4 relative z-10"
        >
          {/* Dashboard Header with Enhanced 3D effect */}
          <motion.div 
            variants={slideUp}
            className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6"
          >
            <div className="relative">
              <motion.div
                initial={{ opacity: 0, x: -100 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ 
                  duration: 0.8,
                  ease: [0.19, 1, 0.22, 1]
                }}
                className="absolute -left-6 -top-6 w-20 h-20 rounded-full bg-gradient-to-r from-purple-600/20 to-blue-600/20 blur-xl animate-pulse-slow"
              ></motion.div>
              
              <motion.h1 
                variants={slideInLeft}
                className="text-cyber text-4xl md:text-5xl font-bold mb-3 relative"
              >
                Command Center
              </motion.h1>
              
              <motion.div
                variants={slideInLeft}
                transition={{ delay: 0.1 }}
                className="flex items-center"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 flex items-center justify-center mr-2 shadow-md">
                  <FaUser className="text-white text-xs" />
                </div>
                <div>
                  <p className="text-white font-medium">
                    <span className="font-bold">{user?.name}</span>
                  </p>
                </div>
              </motion.div>
            </div>
            
            <motion.div 
              variants={slideInRight}
              whileHover={{ scale: 1.05 }} 
              whileTap={{ scale: 0.95 }}
              className="flex space-x-3"
            >
              <Link 
                href="/"
                className="btn-gradient-border btn-shine flex items-center gap-2 px-5 py-2.5 rounded-full shadow-lg shadow-indigo-900/20"
              >
                <FaStore /> Browse Store
              </Link>
            </motion.div>
          </motion.div>

          {/* Dashboard Stats with 3D Cards */}
          <motion.div 
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
          >
            {/* Total Orders */}
            <motion.div 
              initial="rest"
              animate="rest"
              whileHover="hover"
              variants={cardHover}
              style={{ perspective: 1000 }}
              className="glass rounded-xl p-6 border-l-4 border-primary-light hover:shadow-lg hover:shadow-indigo-900/20 transition-all duration-300 relative overflow-hidden bg-slate-800/60"
            >
              <div className="absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/5 blur-xl"></div>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-gray-400 text-sm">Total Orders</p>
                  <h3 className="text-5xl font-bold mt-2 text-glow text-white">{userStats.totalOrders}</h3>
                </div>
                <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-indigo-900/30 to-purple-900/30 flex items-center justify-center shadow-inner border border-indigo-700/30">
                  <FaShoppingBag className="text-primary-light text-2xl" />
                </div>
              </div>
              <div className="mt-6 text-sm">
                <Link href="/orders" className="text-primary-light font-medium flex items-center hover:underline group">
                  View Orders <FaArrowRight className="ml-1 text-xs group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
              
              {/* 3D chart effect */}
              <div className="absolute right-6 bottom-3 opacity-30">
                <div className="flex items-end h-8 space-x-1">
                  <div className="w-1 h-3 bg-indigo-400 rounded-t"></div>
                  <div className="w-1 h-5 bg-indigo-400 rounded-t"></div>
                  <div className="w-1 h-2 bg-indigo-400 rounded-t"></div>
                  <div className="w-1 h-6 bg-indigo-400 rounded-t"></div>
                  <div className="w-1 h-4 bg-indigo-400 rounded-t"></div>
                </div>
              </div>
            </motion.div>

            {/* Wishlist Items */}
            <motion.div 
              initial="rest"
              animate="rest"
              whileHover="hover"
              variants={cardHover}
              style={{ perspective: 1000 }}
              className="glass rounded-xl p-6 border-l-4 border-red-400 hover:shadow-lg hover:shadow-red-900/20 transition-all duration-300 relative overflow-hidden bg-slate-800/60"
            >
              <div className="absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-gradient-to-br from-red-500/20 to-pink-500/5 blur-xl"></div>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-gray-400 text-sm">Wishlist Items</p>
                  <h3 className="text-5xl font-bold mt-2 text-glow text-white">{userStats.wishlistItems}</h3>
                </div>
                <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-red-900/30 to-pink-900/30 flex items-center justify-center shadow-inner border border-red-700/30">
                  <FaHeart className="text-red-400 text-2xl" />
                </div>
              </div>
              <div className="mt-6 text-sm">
                <Link href="/wishlist" className="text-red-400 font-medium flex items-center hover:underline group">
                  View Wishlist <FaArrowRight className="ml-1 text-xs group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
              
              {/* Heart particles */}
              <div className="absolute right-6 bottom-3 opacity-30">
                <div className="flex items-end space-x-1">
                  <div className="text-red-400 text-xs animate-bounce-soft" style={{animationDelay: '0.1s'}}>♥</div>
                  <div className="text-red-400 text-xs animate-bounce-soft" style={{animationDelay: '0.3s'}}>♥</div>
                  <div className="text-red-400 text-xs animate-bounce-soft" style={{animationDelay: '0.5s'}}>♥</div>
                </div>
              </div>
            </motion.div>

            {/* Saved Addresses */}
            <motion.div 
              initial="rest"
              animate="rest"
              whileHover="hover"
              variants={cardHover}
              style={{ perspective: 1000 }}
              className="glass rounded-xl p-6 border-l-4 border-green-400 hover:shadow-lg hover:shadow-green-900/20 transition-all duration-300 relative overflow-hidden bg-slate-800/60"
            >
              <div className="absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-gradient-to-br from-green-500/20 to-teal-500/5 blur-xl"></div>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-gray-400 text-sm">Saved Addresses</p>
                  <h3 className="text-5xl font-bold mt-2 text-glow text-white">{userStats.savedAddresses}</h3>
                </div>
                <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-green-900/30 to-teal-900/30 flex items-center justify-center shadow-inner border border-green-700/30">
                  <FaMapMarkerAlt className="text-green-400 text-2xl" />
                </div>
              </div>
              <div className="mt-6 text-sm">
                <Link href="/account?profile=true" className="text-green-400 font-medium flex items-center hover:underline group">
                  Manage Addresses <FaArrowRight className="ml-1 text-xs group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
              
              {/* Location pins */}
              <div className="absolute right-6 bottom-3 opacity-30">
                <div className="flex items-end space-x-3">
                  <div className="text-green-400 text-xs animate-bounce-soft" style={{animationDelay: '0.2s'}}>📍</div>
                  <div className="text-green-400 text-xs animate-bounce-soft" style={{animationDelay: '0.4s'}}>📍</div>
                </div>
              </div>
            </motion.div>

            {/* Recent Views */}
            <motion.div 
              initial="rest"
              animate="rest"
              whileHover="hover"
              variants={cardHover}
              style={{ perspective: 1000 }}
              className="glass rounded-xl p-6 border-l-4 border-amber-400 hover:shadow-lg hover:shadow-amber-900/20 transition-all duration-300 relative overflow-hidden bg-slate-800/60"
            >
              <div className="absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-gradient-to-br from-amber-500/20 to-orange-500/5 blur-xl"></div>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-gray-400 text-sm">Recently Viewed</p>
                  <h3 className="text-5xl font-bold mt-2 text-glow text-white">{userStats.recentViews}</h3>
                </div>
                <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-amber-900/30 to-orange-900/30 flex items-center justify-center shadow-inner border border-amber-700/30">
                  <FaHistory className="text-amber-400 text-2xl" />
                </div>
              </div>
              <div className="mt-6 text-sm">
                <Link href="/" className="text-amber-400 font-medium flex items-center hover:underline group">
                  View History <FaArrowRight className="ml-1 text-xs group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
              
              {/* Clock effect */}
              <div className="absolute right-6 bottom-3 opacity-30">
                <div className="w-5 h-5 rounded-full border border-amber-400 flex items-center justify-center">
                  <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
                  <div className="absolute w-0.5 h-1.5 bg-amber-400 top-1 left-1/2 -ml-px rotate-45 origin-bottom animate-spin" style={{animationDuration: '10s'}}></div>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* User Profile Info */}
          <motion.div 
            variants={slideUp}
            className="rounded-xl p-6 mb-8 relative overflow-hidden glass bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/50"
          >
            <div className="absolute -right-10 -top-10 h-40 w-40 bg-gradient-to-br from-indigo-900/20 to-blue-900/20 rounded-full blur-xl"></div>
            <h2 className="text-xl font-semibold mb-6 font-heading text-white">Your Account Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-1">
                <p className="text-gray-400 text-sm">Name</p>
                <p className="font-medium text-lg text-white">{user?.name}</p>
              </div>
              <div className="space-y-1">
                <p className="text-gray-400 text-sm">Email</p>
                <p className="font-medium text-lg text-white">{user?.email}</p>
              </div>
              <div className="space-y-1">
                <p className="text-gray-400 text-sm">Member Since</p>
                <p className="font-medium text-lg text-white">{new Date(user?.createdAt || Date.now()).toLocaleDateString()}</p>
              </div>
              <div className="space-y-1">
                <p className="text-gray-400 text-sm">Account Status</p>
                <div className="flex items-center">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-green-500 mr-2 animate-pulse-slow"></span>
                  <p className="font-medium text-lg text-green-400">Active</p>
                </div>
              </div>
            </div>
            <div className="mt-6">
              <Link 
                href="/account?profile=true"
                className="text-primary-light hover:underline font-medium flex items-center w-fit group"
              >
                Update your profile 
                <FaArrowRight className="ml-1.5 text-xs transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </motion.div>

          {/* Quick Action Cards */}
          <motion.div variants={slideUp} className="mb-8">
            <h2 className="text-2xl font-semibold mb-6 font-heading gradient-text gradient-secondary">
              Quick Actions
            </h2>
            
            <motion.div 
              variants={staggerContainer}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
            >
              {/* Orders Card */}
              <motion.div 
                variants={popIn}
                whileHover={{ y: -8, scale: 1.02, transition: { duration: 0.2 } }}
                className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 shadow-lg shadow-blue-900/10 hover:shadow-lg hover:shadow-blue-900/20 transition-all duration-300 relative overflow-hidden"
                onHoverStart={() => setIsHovered(true)}
                onHoverEnd={() => setIsHovered(false)}
              >
                {/* Side glowing effect */}
                <motion.div 
                  className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-0 blur z-0 rounded-xl"
                  initial={{ opacity: 0, x: -50 }}
                  whileHover={{ opacity: 0.5, x: 0 }}
                  transition={{ duration: 0.4 }}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10"></div>
                <div className="relative z-10">
                  <div className="flex items-center mb-4">
                    <div className="h-14 w-14 rounded-full bg-blue-900/30 flex items-center justify-center text-blue-400 mr-4 shadow-inner">
                      <FaShoppingBag size={26} />
                    </div>
                    <h2 className="text-xl font-semibold font-heading text-white">My Orders</h2>
                  </div>
                  <p className="text-gray-400 mb-5">Track, return, or buy again</p>
                  <Link href="/orders" className="btn btn-primary w-full rounded-lg flex items-center justify-center gap-2">
                    View Orders <FaArrowRight />
                  </Link>
                </div>
              </motion.div>

              {/* Wishlist Card */}
              <motion.div 
                variants={popIn}
                whileHover={{ y: -8, scale: 1.02, transition: { duration: 0.2 } }}
                className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 shadow-lg shadow-red-900/10 hover:shadow-lg hover:shadow-red-900/20 transition-all duration-300 relative overflow-hidden"
              >
                {/* Side glowing effect */}
                <motion.div 
                  className="absolute -inset-0.5 bg-gradient-to-r from-red-600 to-pink-600 opacity-0 blur z-0 rounded-xl"
                  initial={{ opacity: 0, x: -50 }}
                  whileHover={{ opacity: 0.5, x: 0 }}
                  transition={{ duration: 0.4 }}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-pink-500/10"></div>
                <div className="relative z-10">
                  <div className="flex items-center mb-4">
                    <div className="h-14 w-14 rounded-full bg-red-900/30 flex items-center justify-center text-red-400 mr-4 shadow-inner">
                      <FaHeart size={26} />
                    </div>
                    <h2 className="text-xl font-semibold font-heading text-white">Wishlist</h2>
                  </div>
                  <p className="text-gray-400 mb-5">Products you've saved for later</p>
                  <Link href="/wishlist" className="btn btn-primary w-full rounded-lg flex items-center justify-center gap-2">
                    View Wishlist <FaArrowRight />
                  </Link>
                </div>
              </motion.div>

              {/* Profile Card */}
              <motion.div 
                variants={popIn}
                whileHover={{ y: -8, scale: 1.02, transition: { duration: 0.2 } }}
                className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 shadow-lg shadow-green-900/10 hover:shadow-lg hover:shadow-green-900/20 transition-all duration-300 relative overflow-hidden"
              >
                {/* Side glowing effect */}
                <motion.div 
                  className="absolute -inset-0.5 bg-gradient-to-r from-green-600 to-teal-600 opacity-0 blur z-0 rounded-xl"
                  initial={{ opacity: 0, x: -50 }}
                  whileHover={{ opacity: 0.5, x: 0 }}
                  transition={{ duration: 0.4 }}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-teal-500/10"></div>
                <div className="relative z-10">
                  <div className="flex items-center mb-4">
                    <div className="h-14 w-14 rounded-full bg-green-900/30 flex items-center justify-center text-green-400 mr-4 shadow-inner">
                      <FaUser size={26} />
                    </div>
                    <h2 className="text-xl font-semibold font-heading text-white">My Profile</h2>
                  </div>
                  <p className="text-gray-400 mb-5">Manage your personal information</p>
                  <Link href="/account?profile=true" className="btn btn-primary w-full rounded-lg flex items-center justify-center gap-2">
                    Edit Profile <FaArrowRight />
                  </Link>
                </div>
              </motion.div>

              {/* Order History Card */}
              <motion.div 
                variants={popIn}
                whileHover={{ y: -8, scale: 1.02, transition: { duration: 0.2 } }}
                className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 shadow-lg shadow-purple-900/10 hover:shadow-lg hover:shadow-purple-900/20 transition-all duration-300 relative overflow-hidden"
              >
                {/* Side glowing effect */}
                <motion.div 
                  className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-indigo-600 opacity-0 blur z-0 rounded-xl"
                  initial={{ opacity: 0, x: -50 }}
                  whileHover={{ opacity: 0.5, x: 0 }}
                  transition={{ duration: 0.4 }}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-indigo-500/10"></div>
                <div className="relative z-10">
                  <div className="flex items-center mb-4">
                    <div className="h-14 w-14 rounded-full bg-purple-900/30 flex items-center justify-center text-purple-400 mr-4 shadow-inner">
                      <FaHistory size={26} />
                    </div>
                    <h2 className="text-xl font-semibold font-heading text-white">Purchase History</h2>
                  </div>
                  <p className="text-gray-400 mb-5">View your complete purchase history</p>
                  <Link href="/orders" className="btn btn-primary w-full rounded-lg flex items-center justify-center gap-2">
                    View History <FaArrowRight />
                  </Link>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Recent Orders */}
          <motion.div 
            variants={slideUp} 
            className="mt-8"
          >
            <h2 className="text-2xl font-semibold mb-6 font-heading gradient-text gradient-accent">
              Recent Orders
              <span className="animate-pulse-slow inline-block ml-2"><FaFire className="text-amber-500 inline" /></span>
            </h2>
            <div className="glass rounded-xl overflow-hidden shadow-2xl shadow-black/40 bg-slate-800/80 border border-slate-700/50">
              {isLoadingOrders ? (
                <div className="py-12 flex justify-center items-center">
                  <div className="spinner"></div>
                  <p className="ml-3 text-gray-300">Loading your orders...</p>
                </div>
              ) : userStats.totalOrders === 0 ? (
                <div className="py-12 text-center">
                  <FaShoppingBag className="mx-auto text-4xl text-gray-500 mb-3" />
                  <h3 className="text-xl font-medium text-gray-300 mb-2">No Orders Yet</h3>
                  <p className="text-gray-400 mb-6">Your order history will appear here</p>
                  <Link href="/" className="btn btn-primary">
                    Start Shopping
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-700/50">
                    <thead className="bg-slate-800/70">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Order ID</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Items</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Total</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Tracking</th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700/50">
                      {orders.slice(0, 3).map((order) => (
                        <tr key={order._id} className="hover:bg-slate-700/50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                            #{order._id.substring(order._id.length - 6).toUpperCase()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-400">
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
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                            ₹{order.totalPrice.toFixed(2)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {order.status === 'Cancelled' ? (
                              <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-900/30 text-red-400">
                                Cancelled
                              </span>
                            ) : order.status === 'Delivered' ? (
                              <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-900/30 text-green-400">
                                Delivered
                              </span>
                            ) : order.status === 'Shipped' ? (
                              <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-cyan-900/30 text-cyan-400">
                                Shipped
                              </span>
                            ) : order.status === 'Processing' ? (
                              <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-900/30 text-blue-400">
                                Processing
                              </span>
                            ) : (
                              <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-900/30 text-yellow-400">
                                Pending
                              </span>
                            )}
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
                                  <FaTruck className="mr-1" /> Track
                                </a>
                              ) : (
                                <span className="text-cyan-400">{order.trackingNumber}</span>
                              )
                            ) : (
                              <span className="text-gray-500">-</span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <div className="flex items-center gap-2">
                              <Link 
                                href={`/order-confirmation?orderId=${order._id}`} 
                                className="text-primary-light hover:underline font-medium"
                              >
                                View Details
                              </Link>
                              {(order.status === 'Pending' || order.status === 'Processing') && (
                                <button 
                                  onClick={(e) => openCancelModal(order._id, e)}
                                  className="text-red-400 hover:underline font-medium ml-3"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  
                  {orders.length > 3 && (
                    <div className="py-4 text-center border-t border-slate-700/50">
                      <Link 
                        href="/orders" 
                        className="text-primary-light hover:underline font-medium inline-flex items-center"
                      >
                        View All Orders <FaArrowRight className="ml-2" />
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
          
          {/* Additional Recommendations Section */}
          <motion.div 
            variants={slideUp} 
            className="mt-12"
          >
            <h2 className="text-2xl font-semibold mb-6 font-heading gradient-text gradient-primary">
              Recommended For You
              <span className="animate-pulse-slow inline-block ml-2"><FaBolt className="text-primary-light inline" /></span>
            </h2>
            <div className="glass rounded-xl p-8 text-center relative overflow-hidden bg-slate-800/80 border border-slate-700/50 shadow-2xl shadow-black/40">
              <div className="absolute top-0 right-0 w-full h-full overflow-hidden opacity-20">
                <div className="absolute -right-10 top-10 h-40 w-40 bg-purple-800 rounded-full blur-3xl animate-pulse-slow"></div>
                <div className="absolute left-20 bottom-10 h-40 w-40 bg-blue-800 rounded-full blur-3xl animate-pulse-slow" style={{animationDelay: '2s'}}></div>
              </div>
              <div className="relative">
                <FaGift className="mx-auto text-6xl text-primary-light mb-4 animate-pulse-slow" />
                <h3 className="text-2xl font-medium mb-3 text-white">Personalized Recommendations</h3>
                <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
                  Based on your shopping history and preferences, we'll show you products you might like. Start shopping to get personalized recommendations!
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                  <Link 
                    href="/" 
                    className="btn btn-primary rounded-full px-6 py-3 inline-flex items-center gap-2 shadow-lg shadow-indigo-900/20 bg-gradient-to-r from-indigo-500 to-purple-500"
                  >
                    <FaRocket className="text-lg" /> Explore Products
                  </Link>
                  <Link 
                    href="/" 
                    className="btn btn-outline rounded-full px-6 py-3 inline-flex items-center gap-2 text-gray-100 border-gray-500 shadow-lg shadow-black/10"
                  >
                    <FaTags className="text-lg" /> Browse Categories
                  </Link>
                </div>
              </div>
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