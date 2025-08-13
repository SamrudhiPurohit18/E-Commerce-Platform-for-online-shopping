import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import ProductCard from '@/components/product/ProductCard';
import { FaArrowLeft, FaFilter, FaSort, FaShieldAlt } from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import { motion } from 'framer-motion';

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

export default function CategoryPage() {
  const router = useRouter();
  const { category } = router.query;
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortOption, setSortOption] = useState('createdAt');
  const [showFilters, setShowFilters] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  // Format category name for display
  const formatCategoryName = (cat) => {
    if (!cat) return '';
    return cat.charAt(0).toUpperCase() + cat.slice(1);
  };

  // Fetch products when category changes
  useEffect(() => {
    const fetchProducts = async () => {
      if (!category) return;

      try {
        setLoading(true);
        
        // Build query parameters
        const params = { category };
        if (sortOption) params.sort = sortOption;
        
        const { data } = await axios.get('/api/products', { params });
        
        if (data.success) {
          setProducts(data.data);
        } else {
          setError('Failed to load products');
          toast.error('Failed to load products');
        }
      } catch (error) {
        console.error('Error fetching products:', error);
        setError('Error loading products');
        toast.error('Error loading products');
      } finally {
        setLoading(false);
      }
    };

    if (category) {
      fetchProducts();
    }
  }, [category, sortOption]);

  // Filter products by price range
  const filteredProducts = products.filter(product => {
    if (minPrice && product.price < parseFloat(minPrice)) return false;
    if (maxPrice && product.price > parseFloat(maxPrice)) return false;
    return true;
  });

  return (
    <>
      <Head>
        <title>{formatCategoryName(category)} Products | SwapCart</title>
        <meta name="description" content={`Browse ${formatCategoryName(category)} products on SwapCart`} />
      </Head>

      <div className="container mx-auto px-4 py-8">
        <motion.div 
          className="flex items-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Link href="/" className="flex items-center text-blue-400 hover:text-cyan-400 transition-colors">
            <FaArrowLeft className="mr-2" /> Back to Home
          </Link>
          <h1 className="text-3xl font-bold ml-4 text-white gradient-text">{formatCategoryName(category)} Products</h1>
        </motion.div>

        <motion.div 
          className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {/* Filtering & Sorting Controls */}
          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="btn btn-gradient-border flex items-center btn-shine"
            >
              <FaFilter className="mr-2" /> Filter
            </button>
            
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="bg-slate-800 border-slate-700 text-white rounded-md focus:border-purple-500 focus:ring focus:ring-purple-500/20"
            >
              <option value="createdAt">Newest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
          
          <p className="text-gray-300">{filteredProducts.length} products found</p>
        </motion.div>

        {/* Price Filters */}
        {showFilters && (
          <motion.div 
            className="mb-8 p-6 glass rounded-xl border border-slate-700/50"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <h2 className="text-lg font-medium mb-4 text-white">Filter by Price</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="minPrice" className="block text-sm font-medium text-gray-300 mb-1">
                  Min Price
                </label>
                <input
                  type="number"
                  id="minPrice"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full bg-slate-800 border-slate-700 text-white rounded-md focus:border-purple-500 focus:ring focus:ring-purple-500/20"
                  placeholder="Min Price"
                  min="0"
                />
              </div>
              <div>
                <label htmlFor="maxPrice" className="block text-sm font-medium text-gray-300 mb-1">
                  Max Price
                </label>
                <input
                  type="number"
                  id="maxPrice"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full bg-slate-800 border-slate-700 text-white rounded-md focus:border-purple-500 focus:ring focus:ring-purple-500/20"
                  placeholder="Max Price"
                  min="0"
                />
              </div>
            </div>
            
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => { setMinPrice(''); setMaxPrice(''); }}
                className="text-gray-400 hover:text-white mr-3 transition-colors"
              >
                Reset
              </button>
              <button
                onClick={() => setShowFilters(false)}
                className="btn bg-gradient-to-r from-purple-600 to-blue-600 text-white btn-shine"
              >
                Apply Filters
              </button>
            </div>
          </motion.div>
        )}

        {/* Product Grid */}
        {loading ? (
          <div className="flex justify-center py-12 text-white">
            <div className="spinner-glow"></div>
            <p className="ml-5 text-gray-300">Loading amazing products...</p>
          </div>
        ) : error ? (
          <motion.div 
            className="text-center py-12 glass rounded-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-lg text-red-400 mb-4">{error}</p>
            <Link href="/" className="btn bg-gradient-to-r from-purple-600 to-blue-600 text-white btn-shine">
              Return to Home
            </Link>
          </motion.div>
        ) : filteredProducts.length === 0 ? (
          <motion.div 
            className="text-center py-12 glass rounded-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-2xl font-semibold mb-4 text-white">No products found</h2>
            <p className="text-gray-300 mb-6">
              We couldn't find any products in this category that match your filters.
            </p>
            <Link href="/" className="btn bg-gradient-to-r from-purple-600 to-blue-600 text-white btn-shine">
              Browse All Products
            </Link>
          </motion.div>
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
                <ProductCard product={product} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </>
  );
} 