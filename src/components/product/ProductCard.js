import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FaHeart, FaRegHeart, FaExchangeAlt, FaShoppingCart, FaEye, FaStar, FaStarHalfAlt, FaInfoCircle } from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import { motion } from 'framer-motion';
import axios from 'axios';

export default function ProductCard({ product }) {
  const { isAuthenticated, user } = useAuth();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  
  // Handle both raw and formatted product objects
  const productId = product._id || product.id;
  const productName = product.name || product.title;
  const productImage = product.images && product.images.length > 0 
    ? product.images[0] 
    : product.image;
  const productPrice = product.price;
  const productCategory = product.category;
  const productDescription = product.description;
  const productCondition = product.condition || 'New';
  const productExchangeOption = product.exchangeOption || false;
  
  // Check if product is in user's wishlist
  useEffect(() => {
    const checkWishlist = async () => {
      if (!isAuthenticated) return;
      
      try {
        const { data } = await axios.get('/api/wishlist');
        if (data.success) {
          const isInWishlist = data.data.some(item => item._id === productId);
          setIsWishlisted(isInWishlist);
        }
      } catch (error) {
        console.error('Error checking wishlist status:', error);
      }
    };
    
    checkWishlist();
  }, [isAuthenticated, productId]);

  // Toggle wishlist status
  const toggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      toast.error('Please log in to save items to your wishlist');
      return;
    }
    
    setLoading(true);
    
    try {
      if (isWishlisted) {
        // Remove from wishlist
        const { data } = await axios.delete(`/api/wishlist/${productId}`);
        if (data.success) {
          setIsWishlisted(false);
          toast.success('Removed from wishlist!');
        }
      } else {
        // Add to wishlist
        const { data } = await axios.post('/api/wishlist', { productId });
        if (data.success) {
          setIsWishlisted(true);
          toast.success('Added to wishlist!');
        }
      }
    } catch (error) {
      console.error('Error updating wishlist:', error);
      toast.error('Failed to update wishlist. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Add to cart with animation
  const addToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Prevent distributors from adding items to cart
    if (user && (user.role === 'distributor' || user.isDistributor)) {
      toast.error('Distributors cannot add items to cart. Please use a customer account to make purchases.');
      return;
    }
    
    toast.success(`${productName} added to cart!`);
    
    // Add to local storage cart
    const currentCart = JSON.parse(localStorage.getItem('swapcart_cart') || '[]');
    const existingItemIndex = currentCart.findIndex(item => item.id === productId);
    
    if (existingItemIndex >= 0) {
      // Increment quantity if product already in cart
      currentCart[existingItemIndex].quantity += 1;
    } else {
      // Add new product to cart
      currentCart.push({
        id: productId,
        name: productName,
        price: parseFloat(productPrice),
        quantity: 1,
        image: productImage
      });
    }
    
    localStorage.setItem('swapcart_cart', JSON.stringify(currentCart));
  };

  // Format the date
  const formattedDate = product.createdAt ? new Date(product.createdAt).toLocaleDateString() : 'Unknown';
  
  // Generate random rating for demo
  const rating = (Math.random() * 2 + 3).toFixed(1); // Random rating between 3.0 and 5.0
  
  return (
    <motion.div 
      className="product-card group relative"
      whileHover={{ y: -8 }}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      {/* Side glowing effect that appears on hover */}
      <motion.div 
        className="absolute -inset-0.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 opacity-0 blur z-0"
        initial={{ opacity: 0, x: -20 }}
        animate={{ 
          opacity: isHovered ? 0.5 : 0, 
          x: isHovered ? 0 : -20 
        }}
        transition={{ duration: 0.4 }}
      />
      
      <div className="relative z-10 h-full bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        <div className="relative">
          {/* Product Image */}
          <Link href={`/product/${productId}`}>
            <div className="relative h-56 w-full rounded-t-xl overflow-hidden bg-slate-700">
              {productImage ? (
                <img
                  src={productImage}
                  alt={productName}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-gray-400 bg-gradient-to-br from-slate-800 to-slate-700">
                  <FaInfoCircle className="mr-2" /> No Image
                </div>
              )}
              
              {/* Overlay on hover */}
              <motion.div 
                className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center"
                animate={{ opacity: isHovered ? 1 : 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="p-4 w-full">
                  <div className="flex justify-center space-x-3 mb-2">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      className="w-10 h-10 rounded-full bg-purple-600 text-white flex items-center justify-center"
                      onClick={toggleWishlist}
                    >
                      {isWishlisted ? <FaHeart /> : <FaRegHeart />}
                    </motion.button>
                    <Link href={`/product/${productId}`}>
                      <motion.div
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center"
                      >
                        <FaEye />
                      </motion.div>
                    </Link>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      className="w-10 h-10 rounded-full bg-cyan-600 text-white flex items-center justify-center"
                      onClick={addToCart}
                    >
                      <FaShoppingCart />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </div>
          </Link>

          {/* Wishlist Button - visible when not hovering */}
          <button
            onClick={toggleWishlist}
            disabled={loading}
            className={`absolute top-3 right-3 p-2 rounded-full shadow-lg transition-all duration-300 ${
              isHovered ? 'opacity-0' : 'opacity-100'
            } ${
              isWishlisted 
                ? 'bg-red-500 text-white' 
                : 'bg-slate-800/80 backdrop-blur-sm text-white hover:bg-slate-700'
            }`}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            {isWishlisted ? <FaHeart className="text-white" /> : <FaRegHeart className="text-gray-300" />}
          </button>

          {/* Label/Badge */}
          <div className="absolute top-3 left-3">
            {productCondition === 'New' ? (
              <span className="px-2 py-1 text-xs font-medium bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-full">
                New
              </span>
            ) : productCondition === 'Like New' ? (
              <span className="px-2 py-1 text-xs font-medium bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-full">
                Like New
              </span>
            ) : (
              <span className="px-2 py-1 text-xs font-medium bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-full">
                Used
              </span>
            )}
          </div>

          {/* Exchange Badge if applicable */}
          {productExchangeOption && (
            <div className="absolute bottom-3 left-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-2 py-1 rounded-md text-xs flex items-center shadow-md">
              <FaExchangeAlt className="mr-1" /> Exchange
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="p-4">
          <div className="flex justify-between items-start">
            <Link href={`/product/${productId}`}>
              <h3 className="font-semibold text-lg text-white hover:text-blue-400 transition-colors line-clamp-1">
                {productName}
              </h3>
            </Link>
            <span className="font-bold text-lg bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              ₹{parseFloat(productPrice).toFixed(2)}
            </span>
          </div>
          
          <div className="flex items-center mt-1 mb-2">
            <div className="flex text-amber-400 mr-1">
              {[...Array(Math.floor(parseFloat(rating)))].map((_, i) => (
                <FaStar key={i} className="text-xs" />
              ))}
              {rating % 1 >= 0.5 && <FaStarHalfAlt className="text-xs" />}
            </div>
            <span className="text-xs text-gray-400">{rating}</span>
            <span className="mx-2 text-gray-600">•</span>
            <span className="text-xs text-gray-400 capitalize">{productCategory}</span>
          </div>
          
          <p className="text-gray-400 mt-2 text-sm line-clamp-2">
            {productDescription}
          </p>
          
          <div className="mt-4 flex space-x-2">
            <Link 
              href={`/product/${productId}`} 
              className="btn-gradient-border flex-1 py-2 text-center text-white font-medium"
            >
              View Details
            </Link>
            <motion.button 
              onClick={addToCart}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="bg-gradient-to-r from-blue-600 to-purple-600 flex-1 py-2 text-white font-medium rounded-md"
            >
              Add to Cart
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
} 