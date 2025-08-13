import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { FaArrowLeft, FaShoppingCart, FaHeart, FaRegHeart, FaStore } from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import { motion } from 'framer-motion';

export default function ProductDetail() {
  const router = useRouter();
  const { id } = router.query;
  const { isAuthenticated, user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [distributor, setDistributor] = useState(null);

  // Fetch product details when the ID is available
  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;

      try {
        setLoading(true);
        setError(null);
        
        const { data } = await axios.get(`/api/products/${id}`);
        
        if (data.success) {
          setProduct(data.data);
          
          // Fetch distributor info
          if (data.data.distributor) {
            try {
              // Fix distributor ID issue - extract the ID string properly
              const distributorId = typeof data.data.distributor === 'object' && data.data.distributor._id 
                ? data.data.distributor._id 
                : data.data.distributor;
                
              const distributorResponse = await axios.get(`/api/users/${distributorId}`);
              if (distributorResponse.data.success) {
                setDistributor(distributorResponse.data.data);
              }
            } catch (err) {
              console.error('Error fetching distributor:', err);
            }
          }
        } else {
          setError('Failed to load product details');
          toast.error('Failed to load product details');
        }
      } catch (err) {
        console.error('Error fetching product:', err);
        setError('Error loading product details');
        toast.error('Error loading product details');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;

    // Prevent distributors from adding items to cart
    if (user && (user.role === 'distributor' || user.isDistributor)) {
      toast.error('Distributors cannot add items to cart. Please use a customer account to make purchases.');
      return;
    }

    // Add to local storage cart
    const currentCart = JSON.parse(localStorage.getItem('swapcart_cart') || '[]');
    const existingItemIndex = currentCart.findIndex(item => item.id === product._id);
    
    if (existingItemIndex >= 0) {
      // Update quantity if product already in cart
      currentCart[existingItemIndex].quantity += quantity;
    } else {
      // Add new product to cart
      currentCart.push({
        id: product._id,
        name: product.name,
        price: parseFloat(product.price),
        quantity: quantity,
        image: product.images && product.images.length > 0 ? product.images[0] : null
      });
    }
    
    localStorage.setItem('swapcart_cart', JSON.stringify(currentCart));
    toast.success(`${product.name} added to cart!`);
  };

  const toggleWishlist = () => {
    setIsWishlisted(!isWishlisted);
    toast.success(!isWishlisted ? 'Added to wishlist!' : 'Removed from wishlist!');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[80vh]">
        <div className="spinner-glow"></div>
        <p className="ml-5 text-gray-300">Loading product details...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <motion.div 
        className="container mx-auto px-4 py-12 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-2xl font-bold mb-4 text-white">Error Loading Product</h1>
        <p className="text-gray-300 mb-6">{error || 'Product not found'}</p>
        <Link href="/" className="btn bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-2 rounded-lg text-white btn-shine">
          Return to Home
        </Link>
      </motion.div>
    );
  }

  return (
    <>
      <Head>
        <title>{product.name} | SwapCart</title>
        <meta name="description" content={product.description} />
      </Head>

      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <motion.div 
          className="mb-6"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Link href="/" className="text-blue-400 hover:text-cyan-400 flex items-center transition-colors">
            <FaArrowLeft className="mr-2" /> Back to Products
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Product Image */}
          <motion.div 
            className="glass rounded-xl p-6 border border-slate-700/50"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="aspect-square overflow-hidden rounded-md bg-slate-800 flex items-center justify-center">
              {product.images && product.images.length > 0 ? (
                <img 
                  src={product.images[0]}
                  alt={product.name}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-gray-400">No image available</div>
              )}
            </div>
            
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2 mt-4">
                {product.images.map((image, index) => (
                  <div 
                    key={index}
                    className="aspect-square overflow-hidden rounded-md bg-slate-800"
                  >
                    <img 
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Product Details */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-3xl font-bold mb-2 text-white">{product.name}</h1>
            
            {distributor ? (
              <div className="mb-4 bg-slate-800/60 border border-slate-700/50 rounded-lg px-4 py-3">
                <Link 
                  href={`/store/${distributor._id}`} 
                  className="text-blue-400 hover:text-cyan-400 flex items-center transition-colors"
                >
                  <FaStore className="mr-2 text-cyan-500" /> 
                  <span className="font-medium">
                    {distributor.businessName || distributor.name}
                    {distributor.isVerifiedDistributor && (
                      <span className="ml-2 inline-flex items-center bg-gradient-to-r from-blue-900/30 to-cyan-900/30 border border-blue-500/30 text-xs font-medium text-cyan-400 px-2 py-0.5 rounded-full">
                        Verified
                      </span>
                    )}
                  </span>
                </Link>
                {distributor.businessName && distributor.name && (
                  <p className="text-sm text-gray-400 mt-1 ml-6">
                    Seller: {distributor.name}
                  </p>
                )}
              </div>
            ) : product.distributor ? (
              <div className="mb-4 bg-slate-800/60 border border-slate-700/50 rounded-lg px-4 py-3">
                <p className="text-gray-300 flex items-center">
                  <FaStore className="mr-2 text-gray-500" /> 
                  <span>Distributor information loading...</span>
                </p>
              </div>
            ) : null}
            
            <div className="flex items-baseline space-x-3 mb-4">
              <span className="text-3xl font-bold text-gradient-primary">
                ₹{parseFloat(product.price).toFixed(2)}
              </span>
              {product.originalPrice && (
                <span className="text-lg text-gray-400 line-through">
                  ₹{parseFloat(product.originalPrice).toFixed(2)}
                </span>
              )}
            </div>
            
            {product.countInStock > 0 ? (
              <p className="bg-gradient-to-r from-green-900/30 to-green-700/30 text-green-400 border border-green-500/30 inline-block px-3 py-1 rounded-full text-sm font-medium mb-4">
                In Stock: {product.countInStock} available
              </p>
            ) : (
              <p className="bg-gradient-to-r from-red-900/30 to-red-700/30 text-red-400 border border-red-500/30 inline-block px-3 py-1 rounded-full text-sm font-medium mb-4">
                Out of Stock
              </p>
            )}
            
            <div className="mb-6">
              <h2 className="text-lg font-semibold mb-2 text-white">Description</h2>
              <p className="text-gray-300">{product.description}</p>
            </div>
            
            <div className="mb-6">
              <div className="flex flex-wrap gap-2 mb-4">
                <div className="bg-slate-800/80 border border-slate-700/50 px-3 py-1 rounded-md">
                  <span className="text-sm font-medium text-gray-300">Category:</span>
                  <span className="text-sm ml-1 text-cyan-400">{product.category}</span>
                </div>
                
                {product.brand && (
                  <div className="bg-slate-800/80 border border-slate-700/50 px-3 py-1 rounded-md">
                    <span className="text-sm font-medium text-gray-300">Brand:</span>
                    <span className="text-sm ml-1 text-cyan-400">{product.brand}</span>
                  </div>
                )}
                
                {product.sku && (
                  <div className="bg-slate-800/80 border border-slate-700/50 px-3 py-1 rounded-md">
                    <span className="text-sm font-medium text-gray-300">SKU:</span>
                    <span className="text-sm ml-1 text-cyan-400">{product.sku}</span>
                  </div>
                )}
              </div>
            </div>
            
            {product.countInStock > 0 && (
              <div className="mb-6">
                <label htmlFor="quantity" className="block text-sm font-medium mb-2 text-white">
                  Quantity
                </label>
                <div className="flex items-center">
                  <button 
                    className="w-10 h-10 rounded-l-md bg-slate-800 border border-slate-600 text-white flex items-center justify-center hover:bg-slate-700 transition-colors"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    -
                  </button>
                  <input
                    id="quantity"
                    type="number"
                    min="1"
                    max={product.countInStock}
                    value={quantity}
                    onChange={e => setQuantity(parseInt(e.target.value) || 1)}
                    className="w-16 h-10 bg-slate-800 border-t border-b border-slate-600 text-center text-white"
                  />
                  <button 
                    className="w-10 h-10 rounded-r-md bg-slate-800 border border-slate-600 text-white flex items-center justify-center hover:bg-slate-700 transition-colors"
                    onClick={() => setQuantity(Math.min(product.countInStock, quantity + 1))}
                  >
                    +
                  </button>
                </div>
              </div>
            )}
            
            <div className="flex space-x-3">
              <button 
                onClick={handleAddToCart}
                disabled={product.countInStock === 0}
                className={`btn ${product.countInStock === 0 ? 'bg-slate-700 text-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white btn-shine'} flex-1 flex items-center justify-center`}
              >
                <FaShoppingCart className="mr-2" />
                Add to Cart
              </button>
              
              <button 
                onClick={toggleWishlist}
                className="btn btn-gradient-border p-4"
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                {isWishlisted ? <FaHeart className="text-red-400" /> : <FaRegHeart className="text-white" />}
              </button>
            </div>
            
            {!isAuthenticated && (
              <p className="text-sm text-gray-400 mt-4">
                <Link href="/login" className="text-blue-400 hover:text-cyan-400 transition-colors">Login</Link> to save items to your wishlist
              </p>
            )}
          </motion.div>
        </div>
      </div>
    </>
  );
} 