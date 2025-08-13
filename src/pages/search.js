import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import ProductCard from '@/components/product/ProductCard';
import { FaSearch, FaFilter, FaSort, FaArrowLeft } from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-hot-toast';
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

export default function SearchPage() {
  const router = useRouter();
  const { q } = router.query;
  const [searchQuery, setSearchQuery] = useState(q || '');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortOption, setSortOption] = useState('createdAt');
  const [showFilters, setShowFilters] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [resultsFound, setResultsFound] = useState(true);

  // Search function
  const handleSearch = (e) => {
    if (e) e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  // Fetch search results when query changes
  useEffect(() => {
    const fetchSearchResults = async () => {
      if (!q) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        
        // Build query parameters
        const params = { search: q };
        if (sortOption) params.sort = sortOption;
        
        const { data } = await axios.get('/api/products', { params });
        
        if (data.success) {
          setProducts(data.data);
          setResultsFound(data.data.length > 0);
        } else {
          setError('Failed to load search results');
          toast.error('Failed to load search results');
        }
      } catch (error) {
        console.error('Error fetching search results:', error);
        setError('Error loading search results');
        toast.error('Error loading search results');
      } finally {
        setLoading(false);
      }
    };

    if (q) {
      setSearchQuery(q);
      fetchSearchResults();
    } else {
      setLoading(false);
    }
  }, [q, sortOption]);

  // Filter products by price range
  const filteredProducts = products.filter(product => {
    if (minPrice && product.price < parseFloat(minPrice)) return false;
    if (maxPrice && product.price > parseFloat(maxPrice)) return false;
    return true;
  });

  return (
    <>
      <Head>
        <title>{q ? `Search results for "${q}"` : 'Search Products'} | SwapCart</title>
        <meta name="description" content={`Search results for ${q || 'products'} on SwapCart`} />
      </Head>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/" className="text-primary hover:text-primary-dark flex items-center">
            <FaArrowLeft className="mr-2" /> Back to Home
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">
            {q ? `Search results for "${q}"` : 'Search Products'}
          </h1>
          
          <form onSubmit={handleSearch} className="mb-6">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-grow">
                <input
                  type="text"
                  placeholder="Search products..."
                  className="w-full px-4 py-3 pr-10 rounded-lg border border-slate-600 bg-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <div className="absolute right-3 top-3 text-gray-400">
                  <FaSearch />
                </div>
              </div>
              <button 
                type="submit"
                className="btn bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-600 hover:to-blue-700 py-3 px-6"
              >
                Search
              </button>
            </div>
          </form>

          {/* Filtering & Sorting Controls */}
          {!loading && filteredProducts.length > 0 && (
            <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex flex-wrap gap-3 w-full md:w-auto">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="btn bg-slate-800 text-white border border-slate-700 hover:bg-slate-700 flex items-center"
                >
                  <FaFilter className="mr-2" /> Filter
                </button>
                
                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                  className="bg-slate-800 border-slate-700 text-white rounded-md focus:border-purple-500 focus:ring focus:ring-purple-500/20 p-2"
                >
                  <option value="createdAt">Newest First</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
              
              <p className="text-gray-300">{filteredProducts.length} products found</p>
            </div>
          )}

          {/* Price Filters */}
          {showFilters && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="mb-6 p-4 bg-slate-800 rounded-lg border border-slate-700 overflow-hidden"
            >
              <h3 className="font-semibold mb-4 text-white">Filter by Price</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label htmlFor="minPrice" className="block text-sm font-medium text-gray-300 mb-1">
                    Minimum Price
                  </label>
                  <input
                    type="number"
                    id="minPrice"
                    min="0"
                    step="any"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full p-2 rounded-md bg-slate-700 border border-slate-600 text-white"
                  />
                </div>
                <div>
                  <label htmlFor="maxPrice" className="block text-sm font-medium text-gray-300 mb-1">
                    Maximum Price
                  </label>
                  <input
                    type="number"
                    id="maxPrice"
                    min="0"
                    step="any"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full p-2 rounded-md bg-slate-700 border border-slate-600 text-white"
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
                  className="btn bg-gradient-to-r from-purple-600 to-blue-600 text-white"
                >
                  Apply Filters
                </button>
              </div>
            </motion.div>
          )}
        </div>

        {/* Search Results */}
        {loading ? (
          <div className="flex justify-center py-12 text-white">
            <div className="spinner-glow"></div>
            <p className="ml-5 text-gray-300">Searching for amazing products...</p>
          </div>
        ) : error ? (
          <div className="text-center py-12 bg-slate-800 rounded-xl">
            <p className="text-lg text-red-400 mb-4">{error}</p>
            <Link href="/" className="btn bg-gradient-to-r from-purple-600 to-blue-600 text-white">
              Return to Home
            </Link>
          </div>
        ) : !q ? (
          <div className="text-center py-12 bg-slate-800 rounded-xl">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-2xl font-semibold mb-4 text-white">Search for Products</h2>
            <p className="text-gray-300 mb-6">
              Enter a search term above to find products
            </p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-12 bg-slate-800 rounded-xl">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-2xl font-semibold mb-4 text-white">No products found</h2>
            <p className="text-gray-300 mb-6">
              We couldn't find any products that match your search for "{q}".
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link href="/" className="btn bg-gradient-to-r from-purple-600 to-blue-600 text-white">
                Browse All Products
              </Link>
              <button 
                onClick={() => {
                  setSearchQuery('');
                  router.push('/search');
                }}
                className="btn bg-slate-700 text-white hover:bg-slate-600"
              >
                Clear Search
              </button>
            </div>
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
                <ProductCard
                  product={{
                    id: product._id,
                    title: product.name,
                    description: product.description,
                    price: product.price,
                    originalPrice: product.originalPrice,
                    category: product.category,
                    condition: product.condition || 'New',
                    image: product.images && product.images.length > 0 ? product.images[0] : null,
                    createdAt: product.createdAt
                  }}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </>
  );
} 