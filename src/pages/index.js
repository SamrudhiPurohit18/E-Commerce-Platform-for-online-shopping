import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import ProductCard from '@/components/product/ProductCard';
import { FaShoppingBag, FaExchangeAlt, FaChevronRight, FaRocket, FaShieldAlt, FaGift, FaCrown, 
  FaFire, FaCubes, FaTags, FaArrowRight, FaStore, FaTachometerAlt, FaBoxOpen, FaChartLine,
  FaUsersCog, FaCog, FaClipboardCheck } from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/router';

// Define categories
const categories = [
  { id: 'books', name: 'Books' },
  { id: 'electronics', name: 'Electronics' },
  { id: 'wearables', name: 'Wearables' },
  { id: 'computers', name: 'Computers' },
  { id: 'photography', name: 'Photography' },
  { id: 'furniture', name: 'Furniture' },
];

// Animation variants for staggered animations
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.5, ease: "easeOut" }
  }
};

const fadeInVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.6 } }
};

export default function Home() {
  const { isAuthenticated, isDistributor, isAdmin, isCustomer, user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryCounts, setCategoryCounts] = useState({});
  const [dashboardStats, setDashboardStats] = useState({
    totalProducts: 0,
    pendingOrders: 0,
    revenue: 0,
    views: 0,
    recentSales: []
  });
  const router = useRouter();

  // Redirect to appropriate dashboard if admin/distributor
  useEffect(() => {
    if (isAuthenticated) {
      if (isAdmin) {
        router.push('/dashboard/admin');
      } else if (isDistributor) {
        router.push('/dashboard/distributor');
      }
    }
  }, [isAuthenticated, isAdmin, isDistributor, router]);

  // Fetch products on component mount
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        
        // Fetch products from API
        const { data } = await axios.get('/api/products');
        
        if (data.success) {
          setProducts(data.data);
          
          // Calculate category counts
          const counts = {};
          data.data.forEach(product => {
            if (product.category) {
              counts[product.category] = (counts[product.category] || 0) + 1;
            }
          });
          setCategoryCounts(counts);
        } else {
          toast.error('Failed to load products');
        }
      } catch (error) {
        console.error('Error fetching products:', error);
        toast.error('Error loading products');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Filter products by selected category
  const filteredProducts = selectedCategory === 'all'
    ? products
    : products.filter(product => 
        product.category && product.category.toLowerCase() === selectedCategory.toLowerCase()
      );

  // CustomerHomePage component - for regular customers
  const CustomerHomePage = () => (
    <>
      <Head>
        <title>SwapCart - Your Shop Dashboard</title>
        <meta name="description" content="Your personal shopping dashboard on SwapCart" />
      </Head>

      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl mb-12 bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/50">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-0 left-1/3 w-px h-full bg-gradient-to-b from-transparent via-blue-500/30 to-transparent"></div>
          <div className="absolute top-0 left-2/3 w-px h-full bg-gradient-to-b from-transparent via-purple-500/30 to-transparent"></div>
          <div className="absolute top-1/2 -translate-y-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent"></div>
          <div className="absolute -top-24 -right-24 w-96 h-96 blur-3xl bg-blue-900/30 rounded-full"></div>
          <div className="absolute -bottom-24 -left-24 w-96 h-96 blur-3xl bg-purple-900/30 rounded-full"></div>
        </div>
        
        <div className="relative z-10 p-8 md:p-12">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="flex-1">
              <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
                Welcome back, {user?.name?.split(' ')[0] || 'Shopper'}
              </h1>
              <p className="text-gray-300 mb-4 md:mb-0">
                Find new products, track your orders, and manage your wishlist all in one place.
              </p>
            </div>
            <div className="flex gap-3">
              <Link href="/wishlist" className="btn bg-slate-800 border border-slate-700 text-white px-4 py-2 rounded-lg hover:bg-slate-700 transition-colors">
                My Wishlist
              </Link>
              <Link href="/dashboard/customer" className="btn bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-colors">
                View Orders
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Category Navigation */}
      <motion.section 
        className="py-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <motion.h2 
              className="text-2xl font-bold text-white"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              Explore Categories
            </motion.h2>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="text-cyan-400 font-medium text-sm flex items-center"
            >
              <Link href="/categories">
                <span className="flex items-center">Discover All <FaChevronRight className="ml-1" /></span>
              </Link>
            </motion.div>
          </div>
          
          <motion.div 
            className="flex overflow-x-auto pb-4 space-x-4 mb-8 scrollbar-hide"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.button
              variants={itemVariants}
              className={`px-6 py-3 rounded-full whitespace-nowrap btn-shine ${
                selectedCategory === 'all'
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-blue-900/20'
                  : 'bg-slate-800 text-gray-300 hover:bg-slate-700 border border-slate-700'
              }`}
              onClick={() => setSelectedCategory('all')}
            >
              All Categories
            </motion.button>
            
            {categories.map((category, index) => (
              <motion.button
                key={category.id}
                variants={itemVariants}
                transition={{ delay: index * 0.05 }}
                className={`px-6 py-3 rounded-full whitespace-nowrap btn-shine ${
                  selectedCategory === category.id
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-blue-900/20'
                    : 'bg-slate-800 text-gray-300 hover:bg-slate-700 border border-slate-700'
                }`}
                onClick={() => setSelectedCategory(category.id)}
              >
                {category.name} 
                {categoryCounts[category.name] && (
                  <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-slate-700/60 text-white">
                    {categoryCounts[category.name]}
                  </span>
                )}
              </motion.button>
            ))}
          </motion.div>

          {/* Products Section */}
          {loading ? (
            <div className="flex justify-center py-12 text-white">
              <div className="spinner-glow"></div>
              <p className="ml-5 text-gray-300">Loading amazing products...</p>
            </div>
          ) : (
            <motion.div 
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {filteredProducts.map((product, index) => (
                <motion.div
                  key={product._id}
                  variants={itemVariants}
                  transition={{ delay: index * 0.05 }}
                >
                  <ProductCard product={{
                    id: product._id,
                    title: product.name,
                    description: product.description,
                    price: product.price,
                    category: product.category,
                    condition: product.condition || 'New',
                    image: product.images && product.images.length > 0 ? product.images[0] : null,
                    exchangeOption: false,
                    createdAt: product.createdAt
                  }} />
                </motion.div>
              ))}
            </motion.div>
          )}

          {!loading && filteredProducts.length === 0 && (
            <motion.div 
              className="glass-card text-center py-12 px-6"
              variants={fadeInVariants}
              initial="hidden"
              animate="visible"
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <FaTags className="w-16 h-16 mx-auto text-gray-600 mb-5" />
              </motion.div>
              <h3 className="text-xl font-medium mb-2 text-white">No products found in this category</h3>
              <p className="text-gray-400">Try selecting another category or check back later</p>
            </motion.div>
          )}

          {!loading && filteredProducts.length > 0 && (
            <motion.div 
              className="text-center mt-10"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Link 
                href={`/categories/${selectedCategory !== 'all' ? selectedCategory : ''}`}
                className="btn-gradient-border px-6 py-2.5 text-white inline-flex items-center transition-all duration-300"
              >
                View All {selectedCategory !== 'all' ? categories.find(c => c.id === selectedCategory)?.name : 'Products'}
                <FaChevronRight className="ml-2" />
              </Link>
            </motion.div>
          )}
        </div>
      </motion.section>

      {/* Features Section */}
      <motion.section 
        className="py-12 my-8 relative overflow-hidden"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
      >
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <motion.h2 
              className="text-3xl font-bold mb-3 text-white"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
            >
              Customer Perks
            </motion.h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Take advantage of our premium customer features
            </p>
          </motion.div>
          
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <motion.div 
              variants={itemVariants}
              className="card-modern group"
            >
              <div className="mb-5 inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-blue-600/20 to-purple-600/20 text-blue-400 border border-blue-500/20 group-hover:animate-bounce-soft">
                <FaFire className="text-xl" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-white">Special Offers</h3>
              <p className="text-gray-400">
                Access exclusive deals and promotions available only to registered customers.
              </p>
            </motion.div>
            
            <motion.div 
              variants={itemVariants}
              className="card-modern group"
            >
              <div className="mb-5 inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-purple-600/20 to-pink-600/20 text-purple-400 border border-purple-500/20 group-hover:animate-bounce-soft">
                <FaExchangeAlt className="text-xl" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-white">Exchange Items</h3>
              <p className="text-gray-400">
                Look for products with the exchange option and trade with other customers.
              </p>
            </motion.div>
            
            <motion.div 
              variants={itemVariants}
              className="card-modern group"
            >
              <div className="mb-5 inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-cyan-600/20 to-blue-600/20 text-cyan-400 border border-cyan-500/20 group-hover:animate-bounce-soft">
                <FaShieldAlt className="text-xl" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-white">Buyer Protection</h3>
              <p className="text-gray-400">
                Shop with confidence knowing all purchases are covered by our protection policy.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </motion.section>
    </>
  );

  // Default GuestHomePage - for non-authenticated users
  const GuestHomePage = () => (
    <>
      <Head>
        <title>SwapCart - Buy, Sell, and Exchange Products</title>
        <meta name="description" content="SwapCart is your marketplace for buying, selling, and exchanging products across categories" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Hero Section with Advanced Animations */}
      <section className="relative overflow-hidden rounded-3xl mb-12">
        {/* Animated Background Gradient with moving orbs */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 z-0">
          {/* Animated orbs */}
          <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-gradient-to-r from-purple-800/20 to-blue-800/20 blur-3xl animate-pulse-slow"></div>
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-gradient-to-r from-blue-800/20 to-cyan-800/20 blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-3/4 left-3/4 w-48 h-48 rounded-full bg-gradient-to-r from-cyan-800/20 to-purple-800/20 blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
          
          {/* Accent lines */}
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-0 left-1/3 w-px h-full bg-gradient-to-b from-transparent via-blue-500/50 to-transparent"></div>
            <div className="absolute top-0 left-2/3 w-px h-full bg-gradient-to-b from-transparent via-purple-500/50 to-transparent"></div>
            <div className="absolute top-1/3 left-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent"></div>
            <div className="absolute top-2/3 left-0 w-full h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent"></div>
          </div>
        </div>
        
        <div className="relative z-10 py-24 px-6">
          <motion.div 
            className="container mx-auto text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              className="inline-block mb-2 px-3 py-1 bg-gradient-to-r from-purple-600/20 to-blue-600/20 rounded-full backdrop-blur-sm border border-purple-500/30"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.4 }}
            >
              <span className="text-sm font-medium bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
                Next-gen Marketplace Platform
              </span>
            </motion.div>
            
            <motion.h1 
              className="text-5xl md:text-6xl font-bold mb-6 text-3d text-white"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <span className="text-cyber">Buy, Sell, and Exchange</span>
              <br />
              <span className="text-white">with <span className="gradient-text gradient-cyber">SwapCart</span></span>
            </motion.h1>
            
            <motion.p 
              className="text-xl mb-8 max-w-3xl mx-auto text-gray-300"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.5 }}
            >
              Join thousands of users who buy, sell, and exchange products with ease. 
              From books to gadgets, find what you need or sell what you don't!
            </motion.p>
            
            <motion.div 
              className="flex flex-wrap justify-center gap-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.5 }}
            >
              <Link href="/login" className="btn btn-gradient-border btn-shine px-8 py-3 text-white shadow-lg font-medium">
                Sign In <FaRocket className="inline ml-2" />
              </Link>
              <Link href="/register" className="btn bg-gradient-to-r from-purple-600 to-blue-600 px-8 py-3 font-medium text-white shadow-lg btn-shine">
                Create Account <FaArrowRight className="inline ml-2" />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Category Navigation */}
      <motion.section 
        className="py-12"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <motion.h2 
              className="text-2xl font-bold text-white text-3d"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              Browse Categories
            </motion.h2>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="text-cyan-400 font-medium text-sm flex items-center"
            >
              <span>Discover All</span>
              <FaChevronRight className="ml-1" />
            </motion.div>
          </div>
          
          <motion.div 
            className="flex overflow-x-auto pb-4 space-x-4 mb-8 scrollbar-hide"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {categories.map((category, index) => (
              <motion.div
                key={category.id}
                variants={itemVariants}
                transition={{ delay: index * 0.05 }}
                className="bg-slate-800 p-6 rounded-xl border border-slate-700 min-w-[180px] text-center hover:border-purple-500/50 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="mb-4 mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center border border-slate-600">
                  <FaCubes className="text-2xl text-cyan-400" />
                </div>
                <h3 className="text-lg font-medium text-white mb-1">{category.name}</h3>
                <p className="text-sm text-gray-400">
                  {categoryCounts[category.name] || 0} products
                </p>
              </motion.div>
            ))}
          </motion.div>
          
          <motion.div 
            className="glass rounded-xl p-12 text-center my-8"
            variants={fadeInVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <FaShieldAlt className="text-6xl mx-auto text-primary-light mb-6" />
            </motion.div>
            <h3 className="text-2xl font-bold mb-4 text-white">Please sign in to view products</h3>
            <p className="text-gray-300 mb-8 max-w-lg mx-auto">
              To browse our extensive catalog of products, exchange items, and enjoy a personalized shopping experience, please sign in or create an account.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/login" className="btn btn-primary px-8 py-3 rounded-lg btn-shine">
                Sign In
              </Link>
              <Link href="/register" className="btn btn-outline px-8 py-3 rounded-lg">
                Create Account
              </Link>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* Features Section with Modern Card Design */}
      <motion.section 
        className="py-16 my-8 relative overflow-hidden"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
      >
        {/* Background Animation */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-800"></div>
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-purple-900/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-blue-900/20 rounded-full blur-3xl"></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <motion.h2 
              className="text-3xl font-bold mb-3 text-white"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
            >
              Why Choose <span className="text-cyber">SwapCart</span>?
            </motion.h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              The most innovative marketplace platform with cutting-edge features
            </p>
          </motion.div>
          
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {/* Feature 1 */}
            <motion.div 
              variants={itemVariants}
              className="card-modern group"
            >
              <div className="mb-5 inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-blue-600/20 to-purple-600/20 text-blue-400 border border-blue-500/20 group-hover:animate-bounce-soft">
                <FaShoppingBag className="text-xl" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-white">Easy Buying & Selling</h3>
              <p className="text-gray-400">
                List your items in minutes or find what you need with our powerful search and filter options.
              </p>
              <div className="mt-5 w-full h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent"></div>
              <div className="pt-4 text-blue-400 font-medium text-sm">
                <Link href="#" className="flex items-center">
                  Learn more <FaChevronRight className="ml-2 text-xs" />
                </Link>
              </div>
            </motion.div>
            
            {/* Feature 2 */}
            <motion.div 
              variants={itemVariants}
              className="card-modern group"
            >
              <div className="mb-5 inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-purple-600/20 to-pink-600/20 text-purple-400 border border-purple-500/20 group-hover:animate-bounce-soft">
                <FaExchangeAlt className="text-xl" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-white">Unique Exchange Options</h3>
              <p className="text-gray-400">
                Don't want to pay cash? Many of our sellers offer exchange options - swap your items with others!
              </p>
              <div className="mt-5 w-full h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent"></div>
              <div className="pt-4 text-purple-400 font-medium text-sm">
                <Link href="#" className="flex items-center">
                  Learn more <FaChevronRight className="ml-2 text-xs" />
                </Link>
              </div>
            </motion.div>
            
            {/* Feature 3 */}
            <motion.div 
              variants={itemVariants}
              className="card-modern group"
            >
              <div className="mb-5 inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-cyan-600/20 to-blue-600/20 text-cyan-400 border border-cyan-500/20 group-hover:animate-bounce-soft">
                <FaShieldAlt className="text-xl" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-white">Secure Transactions</h3>
              <p className="text-gray-400">
                Our platform ensures secure payments and protects your personal information at all times.
              </p>
              <div className="mt-5 w-full h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent"></div>
              <div className="pt-4 text-cyan-400 font-medium text-sm">
                <Link href="#" className="flex items-center">
                  Learn more <FaChevronRight className="ml-2 text-xs" />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </motion.section>

      {/* Call to Action with Advanced Design */}
      <motion.section 
        className="py-20 my-8 relative overflow-hidden rounded-3xl"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
      >
        {/* Animated background */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900"></div>
          
          {/* Animated border */}
          <div className="absolute inset-0 border border-white/10 rounded-3xl overflow-hidden">
            <div className="absolute inset-0 scale-[1.01]">
              <div className="absolute -top-1 -bottom-1 -left-1 -right-1 opacity-30 bg-gradient-to-r from-transparent via-blue-500 to-purple-500 animate-gradient"></div>
            </div>
          </div>
          
          {/* Animated background elements */}
          <div className="absolute h-96 w-96 -top-12 -right-12 bg-gradient-to-br from-purple-900/20 to-cyan-900/5 rounded-full blur-3xl"></div>
          <div className="absolute h-96 w-96 -bottom-12 -left-12 bg-gradient-to-br from-blue-900/20 to-purple-900/5 rounded-full blur-3xl"></div>
        </div>
        
        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <span className="inline-block animate-pulse-slow mb-4">
              <FaCrown className="text-yellow-400 text-3xl mx-auto" />
            </span>
            <h2 className="text-3xl font-bold mb-6 text-white">Ready to start selling?</h2>
            <p className="text-xl mb-8 max-w-2xl mx-auto text-gray-300">
              Join thousands of sellers on SwapCart and turn your unused items into cash or exchange them for something you need!
            </p>
            <Link href="/register" className="btn bg-gradient-to-r from-purple-600 to-blue-600 px-8 py-3.5 rounded-xl font-medium text-white shadow-lg btn-shine text-lg">
              Create an Account <FaArrowRight className="inline ml-2" />
            </Link>
            
            {/* Trust Indicators */}
            <div className="mt-14 flex flex-wrap justify-center gap-8">
              <div className="flex items-center">
                <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-600/20 to-cyan-600/20 flex items-center justify-center border border-blue-500/30">
                  <FaShieldAlt className="text-blue-400" />
                </div>
                <p className="ml-3 text-sm text-gray-400">100% Secure <span className="text-white">Payments</span></p>
              </div>
              <div className="flex items-center">
                <div className="h-10 w-10 rounded-full bg-gradient-to-r from-purple-600/20 to-pink-600/20 flex items-center justify-center border border-purple-500/30">
                  <FaCubes className="text-purple-400" />
                </div>
                <p className="ml-3 text-sm text-gray-400">Trusted by <span className="text-white">15K+ Users</span></p>
              </div>
              <div className="flex items-center">
                <div className="h-10 w-10 rounded-full bg-gradient-to-r from-cyan-600/20 to-blue-600/20 flex items-center justify-center border border-cyan-500/30">
                  <FaGift className="text-cyan-400" />
                </div>
                <p className="ml-3 text-sm text-gray-400">Special <span className="text-white">Offers</span></p>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.section>
    </>
  );

  // Choose which page to render based on user role
  if (isAuthenticated) {
    if (isCustomer) {
      return <CustomerHomePage />;
    } else {
      // Admin and distributors are redirected to their dashboards
      return (
        <div className="flex justify-center items-center min-h-[50vh]">
          <div className="text-center">
            <div className="spinner-glow mb-4"></div>
            <p className="text-gray-300">Redirecting to your dashboard...</p>
          </div>
        </div>
      );
    }
  } else {
    return <GuestHomePage />;
  }
} 