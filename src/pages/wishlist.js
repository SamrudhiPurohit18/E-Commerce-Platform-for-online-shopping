import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { FaHeart, FaTrash, FaArrowLeft, FaShoppingCart } from 'react-icons/fa';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { toast } from 'react-hot-toast';

export default function Wishlist() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user is authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login?redirect=/wishlist');
    }
  }, [isAuthenticated, authLoading, router]);

  // Fetch wishlist items
  useEffect(() => {
    const fetchWishlist = async () => {
      if (!isAuthenticated) return;

      try {
        setLoading(true);
        const { data } = await axios.get('/api/wishlist');
        
        if (data.success) {
          setWishlistItems(data.data);
        } else {
          setError('Failed to load wishlist');
          toast.error('Failed to load wishlist');
        }
      } catch (err) {
        console.error('Error fetching wishlist:', err);
        setError('Error loading wishlist');
        toast.error('Error loading wishlist');
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchWishlist();
    }
  }, [isAuthenticated]);

  const removeFromWishlist = async (productId) => {
    try {
      const { data } = await axios.delete(`/api/wishlist/${productId}`);
      
      if (data.success) {
        setWishlistItems(wishlistItems.filter(item => item._id !== productId));
        toast.success('Product removed from wishlist');
      }
    } catch (err) {
      console.error('Error removing from wishlist:', err);
      toast.error('Failed to remove from wishlist');
    }
  };

  const addToCart = (product) => {
    // Add to local storage cart
    const currentCart = JSON.parse(localStorage.getItem('swapcart_cart') || '[]');
    const existingItemIndex = currentCart.findIndex(item => item.id === product._id);
    
    if (existingItemIndex >= 0) {
      // Increment quantity if product already in cart
      currentCart[existingItemIndex].quantity += 1;
    } else {
      // Add new product to cart
      currentCart.push({
        id: product._id,
        name: product.name,
        price: parseFloat(product.price),
        quantity: 1,
        image: product.images && product.images.length > 0 ? product.images[0] : null
      });
    }
    
    localStorage.setItem('swapcart_cart', JSON.stringify(currentCart));
    toast.success(`${product.name} added to cart!`);
  };

  if (authLoading || (!isAuthenticated && !authLoading)) {
    return (
      <div className="flex justify-center items-center min-h-[80vh]">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>My Wishlist | SwapCart</title>
        <meta name="description" content="View and manage your wishlist items" />
      </Head>

      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold flex items-center">
            <FaHeart className="text-red-500 mr-3" /> My Wishlist
          </h1>
          <Link href="/" className="text-primary hover:underline flex items-center">
            <FaArrowLeft className="mr-2" /> Continue Shopping
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="spinner"></div>
            <p className="ml-3">Loading your wishlist...</p>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-lg text-red-500 mb-4">{error}</p>
            <Link href="/" className="btn btn-primary">
              Return to Home
            </Link>
          </div>
        ) : wishlistItems.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <FaHeart className="text-red-300 text-5xl mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-4">Your wishlist is empty</h2>
            <p className="text-gray-600 mb-6">
              Save items you're interested in by clicking the heart icon on product pages.
            </p>
            <Link href="/" className="btn btn-primary">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {wishlistItems.map((product) => (
              <div key={product._id} className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="relative">
                  <Link href={`/product/${product._id}`}>
                    <div className="h-48 w-full overflow-hidden">
                      {product.images && product.images.length > 0 ? (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                          <span className="text-gray-500">No image</span>
                        </div>
                      )}
                    </div>
                  </Link>
                  <button
                    onClick={() => removeFromWishlist(product._id)}
                    className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md transition-colors hover:bg-gray-100"
                    aria-label="Remove from wishlist"
                  >
                    <FaTrash className="text-red-500" />
                  </button>
                </div>
                
                <div className="p-4">
                  <Link href={`/product/${product._id}`}>
                    <h3 className="font-semibold text-lg mb-2 hover:text-primary transition-colors">
                      {product.name}
                    </h3>
                  </Link>
                  
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-bold text-primary">
                      ₹{parseFloat(product.price).toFixed(2)}
                    </span>
                    <span className="text-sm text-gray-500">
                      {product.category}
                    </span>
                  </div>
                  
                  <p className="text-gray-700 text-sm line-clamp-2 mb-4">
                    {product.description}
                  </p>
                  
                  <div className="flex justify-between">
                    <Link 
                      href={`/product/${product._id}`}
                      className="btn btn-outline flex-1 mr-2"
                    >
                      View Details
                    </Link>
                    <button
                      onClick={() => addToCart(product)}
                      className="btn btn-primary flex-1 ml-2 flex items-center justify-center"
                      disabled={product.countInStock === 0}
                    >
                      <FaShoppingCart className="mr-2" />
                      {product.countInStock > 0 ? 'Add to Cart' : 'Out of Stock'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
} 