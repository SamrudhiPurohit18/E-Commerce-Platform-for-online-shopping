import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { 
  FaPlus, FaEdit, FaTrash, FaEye, FaBoxOpen, FaMagic, 
  FaChartLine, FaBoxes, FaUsers, FaRegClock, FaShoppingCart,
  FaStore, FaTag, FaBell, FaSearch, FaFilter, FaArrowUp, FaArrowDown,
  FaTachometerAlt, FaUserCheck, FaArrowRight
} from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { toast } from 'react-hot-toast';

// Animation variants
const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.4 } }
};

const slideUp = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.5 } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

export default function DistributorDashboard() {
  const { user, loading, isAuthenticated, isDistributor } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all'); // all, inStock, outOfStock
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });
  const [dashboardStats, setDashboardStats] = useState({
    totalProducts: 0,
    inStock: 0,
    outOfStock: 0,
    totalValue: 0,
    recentViews: 0,
    newOrders: 0
  });
  
  // Fetch analytics data
  const fetchAnalytics = async () => {
    if (isAuthenticated && isDistributor) {
      try {
        const { data } = await axios.get('/api/analytics/distributor', {
          withCredentials: true,
          headers: {
            'Content-Type': 'application/json',
            'X-User-Role': user?.role || 'distributor'
          }
        });
        
        if (data.success) {
          setDashboardStats(prevStats => ({
            ...prevStats,
            recentViews: data.data.views || 0,
            newOrders: data.data.pendingOrders || 0
          }));
        }
      } catch (error) {
        console.error('Error fetching analytics:', error);
      }
    }
  };

  // Protect this page
  useEffect(() => {
    if (!loading) {
      // Log auth state for debugging
      console.log('Auth state in distributor dashboard:');
      console.log('- isAuthenticated:', isAuthenticated);
      console.log('- isDistributor:', isDistributor);
      console.log('- User:', user ? `${user.name} (${user.role})` : 'Not logged in');
      
      if (!isAuthenticated) {
        router.push('/login');
      } else if (!isDistributor) {
        router.push('/dashboard');
      }
    }
  }, [isAuthenticated, isDistributor, loading, router, user]);

  // Fetch distributor's products
  useEffect(() => {
    const fetchProducts = async () => {
      if (isAuthenticated && isDistributor) {
        try {
          setIsLoading(true);
          setError(null);
          
          console.log('Fetching distributor products...');
          console.log('User role at time of API request:', user?.role);
          
          const { data } = await axios.get('/api/products/distributor', {
            withCredentials: true,
            headers: {
              'Content-Type': 'application/json',
              'X-User-Role': user?.role || 'distributor'
            }
          });
          console.log('Received products response:', data);
          
          if (data.success) {
            setProducts(data.data);
            
            // Calculate dashboard stats
            const productList = data.data;
            const inStockCount = productList.filter(p => p.countInStock > 0).length;
            const totalInventoryValue = productList.reduce((total, p) => total + (p.price * p.countInStock), 0);
            
            setDashboardStats({
              totalProducts: productList.length,
              inStock: inStockCount,
              outOfStock: productList.length - inStockCount,
              totalValue: totalInventoryValue,
              // These will be updated by fetchAnalytics
              recentViews: 0,
              newOrders: 0
            });
          } else {
            setError(data.message || 'Failed to load products');
            toast.error(data.message || 'Failed to load products');
          }
        } catch (error) {
          console.error('Error fetching products:', error);
          console.error('Error response:', error.response?.data);
          setError(error.response?.data?.message || error.message || 'Failed to load your products');
          toast.error(error.response?.data?.message || error.message || 'Failed to load your products');
        } finally {
          setIsLoading(false);
        }
      }
    };
    
    if (isAuthenticated && isDistributor && !loading) {
      fetchProducts();
      fetchAnalytics(); // Fetch real analytics data
    }
  }, [isAuthenticated, isDistributor, loading, user]);

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        const { data } = await axios.delete(`/api/products/${productId}`);
        if (data.success) {
          setProducts(products.filter(product => product._id !== productId));
          toast.success('Product deleted successfully');
          
          // Update dashboard stats after deletion
          setDashboardStats(prev => ({
            ...prev,
            totalProducts: prev.totalProducts - 1
          }));
        }
      } catch (error) {
        console.error('Error deleting product:', error);
        toast.error(error.response?.data?.message || 'Failed to delete product');
      }
    }
  };
  
  // Handle searching products
  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };
  
  // Handle sorting
  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };
  
  // Filter and sort products for display
  const filteredAndSortedProducts = () => {
    // First filter by search query
    let filtered = [...products];
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(product => 
        product.name.toLowerCase().includes(query) || 
        product.sku?.toLowerCase().includes(query) ||
        product.category?.toLowerCase().includes(query)
      );
    }
    
    // Then filter by stock status
    if (activeFilter === 'inStock') {
      filtered = filtered.filter(product => product.countInStock > 0);
    } else if (activeFilter === 'outOfStock') {
      filtered = filtered.filter(product => product.countInStock === 0);
    }
    
    // Then sort
    return filtered.sort((a, b) => {
      if (sortConfig.key === 'price') {
        return sortConfig.direction === 'asc' 
          ? a.price - b.price 
          : b.price - a.price;
      } else if (sortConfig.key === 'name') {
        return sortConfig.direction === 'asc'
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name);
      } else if (sortConfig.key === 'stock') {
        return sortConfig.direction === 'asc'
          ? a.countInStock - b.countInStock
          : b.countInStock - a.countInStock;
      }
      // Default sort by createdAt
      return sortConfig.direction === 'asc'
        ? new Date(a.createdAt) - new Date(b.createdAt)
        : new Date(b.createdAt) - new Date(a.createdAt);
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[80vh]">
        <div className="spinner"></div>
        <p className="ml-3">Loading...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex justify-center items-center min-h-[80vh]">
        <p>Please log in to access this page. Redirecting...</p>
      </div>
    );
  }

  if (!isDistributor) {
    return (
      <div className="flex justify-center items-center min-h-[80vh]">
        <p>Only distributors can access this page. Redirecting...</p>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Distributor Dashboard | SwapCart</title>
        <meta name="description" content="Manage your products as a distributor on SwapCart" />
      </Head>

      <motion.div 
        initial="hidden"
        animate="visible"
        variants={fadeIn}
        className="container mx-auto px-4 py-8"
      >
        {/* Dashboard Header */}
        <motion.div 
          variants={slideUp}
          className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
              Distributor Dashboard
            </h1>
            <p className="text-gray-600 mt-1">Welcome back, {user?.name}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link 
              href="/dashboard/distributor/sample-products"
              className="btn btn-secondary flex items-center transition-transform hover:scale-105"
            >
              <FaMagic className="mr-2" /> Add Sample Products
            </Link>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link 
                href="/dashboard/distributor/products/new"
                className="btn btn-primary flex items-center"
              >
                <FaPlus className="mr-2" /> Add New Product
              </Link>
            </motion.div>
          </div>
        </motion.div>

        {/* Dashboard Stats */}
        <motion.div 
          variants={staggerContainer}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8"
        >
          {/* Total Products */}
          <motion.div 
            variants={slideUp}
            className="bg-white rounded-lg shadow-md p-6 border-l-4 border-primary hover:shadow-lg transition-shadow"
          >
            <div className="flex justify-between items-center">
              <div>
                <p className="text-gray-500 text-sm">Total Products</p>
                <h3 className="text-3xl font-bold mt-1">{dashboardStats.totalProducts}</h3>
              </div>
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <FaBoxes className="text-primary text-xl" />
              </div>
            </div>
            <div className="mt-4 text-sm">
              <span className="text-green-500 font-medium">{dashboardStats.inStock} in stock</span>
              <span className="mx-2">•</span>
              <span className="text-red-500 font-medium">{dashboardStats.outOfStock} out of stock</span>
            </div>
          </motion.div>

          {/* Inventory Value */}
          <motion.div 
            variants={slideUp}
            className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500 hover:shadow-lg transition-shadow"
          >
            <div className="flex justify-between items-center">
              <div>
                <p className="text-gray-500 text-sm">Inventory Value</p>
                <h3 className="text-3xl font-bold mt-1">₹{dashboardStats.totalValue.toFixed(2)}</h3>
              </div>
              <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center">
                <FaTag className="text-blue-500 text-xl" />
              </div>
            </div>
            <div className="mt-4 text-sm">
              <span className="text-blue-500 font-medium">Avg. ₹{dashboardStats.totalProducts > 0 ? (dashboardStats.totalValue / dashboardStats.totalProducts).toFixed(2) : '0.00'} per product</span>
            </div>
          </motion.div>

          {/* Recent Views */}
          <motion.div 
            variants={slideUp}
            className="bg-white rounded-lg shadow-md p-6 border-l-4 border-amber-500 hover:shadow-lg transition-shadow"
          >
            <div className="flex justify-between items-center">
              <div>
                <p className="text-gray-500 text-sm">Recent Views</p>
                <h3 className="text-3xl font-bold mt-1">{dashboardStats.recentViews}</h3>
              </div>
              <div className="h-12 w-12 rounded-full bg-amber-500/10 flex items-center justify-center">
                <FaEye className="text-amber-500 text-xl" />
              </div>
            </div>
            <div className="mt-4 text-sm">
              <span className="text-amber-500 font-medium">Last 30 days</span>
            </div>
          </motion.div>

          {/* New Orders */}
          <motion.div 
            variants={slideUp}
            className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500 hover:shadow-lg transition-shadow"
          >
            <div className="flex justify-between items-center">
              <div>
                <p className="text-gray-500 text-sm">New Orders</p>
                <h3 className="text-3xl font-bold mt-1">{dashboardStats.newOrders}</h3>
              </div>
              <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center">
                <FaShoppingCart className="text-green-500 text-xl" />
              </div>
            </div>
            <div className="mt-4 text-sm flex justify-between items-center">
              <span className="text-green-500 font-medium">To be processed</span>
              <Link 
                href="/dashboard/distributor/orders" 
                className="text-blue-600 hover:text-blue-900 font-medium flex items-center"
              >
                Manage Orders <FaArrowRight className="ml-1 text-xs" />
              </Link>
            </div>
          </motion.div>
        </motion.div>

        {/* Distributor Info */}
        <div className="bg-white shadow-md rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Your Business Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-gray-600">Name</p>
              <p className="font-medium">{user?.name}</p>
            </div>
            <div>
              <p className="text-gray-600">Email</p>
              <p className="font-medium">{user?.email}</p>
            </div>
            <div>
              <p className="text-gray-600">Business Name</p>
              <p className="font-medium">{user?.businessName || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-gray-600">Verification Status</p>
              <p className={`font-medium ${user?.isVerifiedDistributor ? 'text-green-500' : 'text-yellow-500'}`}>
                {user?.isVerifiedDistributor ? 'Verified' : 'Pending Verification'}
              </p>
            </div>
          </div>
          <div className="mt-4">
            <Link 
              href="/dashboard/distributor/profile"
              className="text-primary hover:underline"
            >
              Complete your business profile →
            </Link>
          </div>
        </div>

        {/* Products Table */}
        <div className="bg-white shadow-md rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Your Products</h2>
          
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-md mb-4">
              Error: {error}
            </div>
          )}
          
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="spinner"></div>
              <p className="ml-3">Loading your products...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-8">
              <FaBoxOpen className="mx-auto text-4xl text-gray-400 mb-3" />
              <h3 className="text-lg font-medium text-gray-600">You haven't added any products yet</h3>
              <p className="text-gray-500 mb-4">Start selling by adding your first product</p>
              <Link 
                href="/dashboard/distributor/products/new"
                className="btn btn-primary mb-4"
              >
                Add Your First Product
              </Link>
              
              {error && error.includes("Access denied") && (
                <div className="mt-6">
                  <p className="text-red-400 mb-2">Experiencing permission issues?</p>
                  <button 
                    onClick={() => {
                      // Update role in database
                      axios.put('/api/users/update-role', { role: 'distributor' })
                        .then(() => {
                          toast.success("Role updated successfully");
                          // Force page reload
                          window.location.href = '/dashboard/distributor';
                        })
                        .catch(err => {
                          toast.error("Error updating role. Please try logging out and back in.");
                        });
                    }}
                    className="btn bg-red-600 hover:bg-red-700 text-white"
                  >
                    Fix Permissions
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-full divide-y divide-gray-600">
                <thead className="bg-slate-800">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Product</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Price</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Stock</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-slate-800/80 divide-y divide-gray-600">
                  {filteredAndSortedProducts().map(product => (
                    <tr key={product._id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-10 w-10 rounded-full overflow-hidden bg-gray-100">
                            {product.images && product.images[0] ? (
                              <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center text-gray-400">
                                <FaBoxOpen />
                              </div>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-white">{product.name}</div>
                            <div className="text-sm text-gray-400">SKU: {product.sku || 'N/A'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-white">₹{product.price.toFixed(2)}</div>
                        {product.originalPrice && (
                          <div className="text-sm text-gray-400 line-through">₹{product.originalPrice.toFixed(2)}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-white">{product.countInStock}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          product.countInStock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {product.countInStock > 0 ? 'In Stock' : 'Out of Stock'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <Link 
                            href={`/dashboard/distributor/products/view/${product._id}`}
                            className="text-blue-600 hover:text-blue-900"
                            title="View Product Details"
                          >
                            <FaEye />
                          </Link>
                          <Link 
                            href={`/dashboard/distributor/products/edit/${product._id}`}
                            className="text-indigo-600 hover:text-indigo-900"
                            title="Edit Product"
                          >
                            <FaEdit />
                          </Link>
                          <button 
                            onClick={() => handleDeleteProduct(product._id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete Product"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </motion.div>
    </>
  );
} 