import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { FaUser, FaShoppingCart, FaHeart, FaBars, FaTimes, FaSearch, FaSignOutAlt, FaStore, FaBoxOpen, FaTachometerAlt } from 'react-icons/fa';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';
import axios from 'axios';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const router = useRouter();
  
  // Use authentication context
  const { user, isAuthenticated, logout, isDistributor, isAdmin, isCustomer } = useAuth();

  // Update cart count from localStorage
  const updateCartCount = () => {
    try {
      const cart = JSON.parse(localStorage.getItem('swapcart_cart') || '[]');
      const count = cart.reduce((total, item) => total + (item.quantity || 1), 0);
      setCartCount(count);
    } catch (error) {
      console.error('Error updating cart count:', error);
      setCartCount(0);
    }
  };

  // Fetch wishlist count from API
  const fetchWishlistCount = async () => {
    if (!isAuthenticated) return;
    
    try {
      const { data } = await axios.get('/api/wishlist');
      if (data.success && Array.isArray(data.data)) {
        setWishlistCount(data.data.length);
      }
    } catch (error) {
      console.error('Error fetching wishlist count:', error);
    }
  };

  // Get cart and wishlist counts
  useEffect(() => {
    // Initial update
    updateCartCount();
    
    if (isAuthenticated) {
      fetchWishlistCount();
    }

    // Add event listener for cart changes from other tabs
    window.addEventListener('storage', (e) => {
      if (e.key === 'swapcart_cart') {
        updateCartCount();
      }
    });
    
    // Set up interval to periodically check cart (in case events are missed)
    const cartInterval = setInterval(updateCartCount, 2000);
    
    // Set up interval to refresh wishlist count if authenticated
    let wishlistInterval;
    if (isAuthenticated) {
      wishlistInterval = setInterval(fetchWishlistCount, 10000);
    }
    
    // Update counts when route changes (page navigation)
    router.events.on('routeChangeComplete', () => {
      updateCartCount();
      if (isAuthenticated) fetchWishlistCount();
    });

    return () => {
      window.removeEventListener('storage', updateCartCount);
      clearInterval(cartInterval);
      if (wishlistInterval) clearInterval(wishlistInterval);
      router.events.off('routeChangeComplete', updateCartCount);
    };
  }, [isAuthenticated, router.events]);

  // Listen for cart update events from ProductCard component
  useEffect(() => {
    const handleCartUpdated = () => {
      updateCartCount();
    };
    
    window.addEventListener('cartUpdated', handleCartUpdated);
    document.addEventListener('cartUpdated', handleCartUpdated);
    
    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdated);
      document.removeEventListener('cartUpdated', handleCartUpdated);
    };
  }, []);

  // Update the wishlist count whenever authentication status changes
  useEffect(() => {
    if (isAuthenticated) {
      fetchWishlistCount();
    } else {
      setWishlistCount(0);
    }
  }, [isAuthenticated]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleLogout = async () => {
    const success = await logout();
    if (success) {
      setMobileMenuOpen(false);
    }
  };

  // Get the correct dashboard URL based on user role
  const getDashboardUrl = () => {
    if (isAdmin) {
      return '/dashboard/admin';
    } else if (isDistributor) {
      return '/dashboard/distributor';
    } else {
      return '/dashboard/customer';
    }
  };

  return (
    <nav className="bg-slate-900 border-b border-slate-700 shadow-md sticky top-0 z-50 text-white">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Site Name */}
          <Link href="/" className="flex items-center">
            <span className="text-2xl font-bold text-cyan-400 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">SwapCart</span>
          </Link>

          {/* Search Bar - Hidden on mobile */}
          <div className="hidden md:block flex-1 max-w-lg mx-6">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                placeholder="Search products..."
                className="w-full px-4 py-2 pr-10 rounded-full border border-slate-600 bg-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="absolute right-3 top-2.5 text-gray-400 hover:text-cyan-400">
                <FaSearch />
              </button>
            </form>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            {isAuthenticated ? (
              <>
                {/* Different navigation links based on role */}
                {/* Links for Customers */}
                {isCustomer && (
                  <>
                    <Link href="/wishlist" className="text-gray-300 hover:text-cyan-400 relative">
                      <FaHeart className="inline mr-1" /> Wishlist
                      {wishlistCount > 0 && (
                        <span className="absolute -top-3 -right-4 bg-red-500 text-white text-xs rounded-full min-w-[20px] h-5 flex items-center justify-center px-1">
                          {wishlistCount > 99 ? '99+' : wishlistCount}
                        </span>
                      )}
                    </Link>
                    <Link href="/cart" className="text-gray-300 hover:text-cyan-400 relative">
                      <FaShoppingCart className="inline mr-1" /> Cart
                      {cartCount > 0 && (
                        <span className="absolute -top-3 -right-4 bg-cyan-500 text-white text-xs rounded-full min-w-[20px] h-5 flex items-center justify-center px-1">
                          {cartCount > 99 ? '99+' : cartCount}
                        </span>
                      )}
                    </Link>
                  </>
                )}
                
                {/* Links for Distributors */}
                {isDistributor && (
                  <>
                    <Link href="/dashboard/distributor" className="text-gray-300 hover:text-cyan-400">
                      <FaStore className="inline mr-1" /> My Store
                    </Link>
                    <Link href="/dashboard/distributor/products/new" className="text-gray-300 hover:text-cyan-400">
                      <FaBoxOpen className="inline mr-1" /> Add Product
                    </Link>
                    <Link 
                      href="/dashboard/distributor/orders" 
                      className="text-gray-300 hover:text-cyan-400"
                    >
                      Manage Orders
                    </Link>
                  </>
                )}
                
                {/* Links for Admins */}
                {isAdmin && (
                  <Link href="/dashboard/admin" className="text-gray-300 hover:text-cyan-400">
                    <FaTachometerAlt className="inline mr-1" /> Admin Panel
                  </Link>
                )}
                
                {/* User dropdown for all users */}
                <div className="relative group">
                  <button className="text-gray-300 hover:text-cyan-400 flex items-center">
                    <FaUser className="inline mr-1" /> {user?.name?.split(' ')[0] || 'Account'}
                  </button>
                  <div className="absolute right-0 mt-2 w-48 bg-slate-800 rounded-md shadow-lg overflow-hidden z-20 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 border border-slate-700">
                    <div className="py-2">
                      <Link 
                        href={getDashboardUrl()} 
                        className="block px-4 py-2 text-sm text-gray-300 hover:bg-slate-700"
                      >
                        Dashboard
                      </Link>
                      
                      {/* Role-specific menu items */}
                      {isCustomer && (
                        <Link 
                          href="/dashboard/customer" 
                          className="block px-4 py-2 text-sm text-gray-300 hover:bg-slate-700"
                        >
                          My Orders
                        </Link>
                      )}
                      
                      {isDistributor && (
                        <>
                          <Link 
                            href="/dashboard/distributor/products/new" 
                            className="block px-4 py-2 text-sm text-gray-300 hover:bg-slate-700"
                          >
                            Add New Product
                          </Link>
                          <Link 
                            href="/dashboard/distributor/orders" 
                            className="block px-4 py-2 text-sm text-gray-300 hover:bg-slate-700"
                          >
                            Manage Orders
                          </Link>
                          <Link 
                            href="/dashboard/distributor/profile" 
                            className="block px-4 py-2 text-sm text-gray-300 hover:bg-slate-700"
                          >
                            Business Profile
                          </Link>
                        </>
                      )}
                      
                      <button 
                        onClick={handleLogout} 
                        className="w-full text-left block px-4 py-2 text-sm text-red-400 hover:bg-slate-700"
                      >
                        <FaSignOutAlt className="inline mr-1" /> Logout
                      </button>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <Link href="/login" className="btn bg-transparent border border-cyan-500 text-cyan-400 hover:bg-cyan-900/30">
                  Login
                </Link>
                <Link href="/register" className="btn bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-600 hover:to-blue-700">
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            {isCustomer && (
              <>
                <Link href="/cart" className="text-gray-300 hover:text-cyan-400 relative mr-4">
                  <FaShoppingCart className="text-xl" />
                  {cartCount > 0 && (
                    <span className="absolute -top-3 -right-3 bg-cyan-500 text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center">
                      {cartCount > 9 ? '9+' : cartCount}
                    </span>
                  )}
                </Link>
                <Link href="/wishlist" className="text-gray-300 hover:text-cyan-400 relative mr-4">
                  <FaHeart className="text-xl" />
                  {wishlistCount > 0 && (
                    <span className="absolute -top-3 -right-3 bg-red-500 text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center">
                      {wishlistCount > 9 ? '9+' : wishlistCount}
                    </span>
                  )}
                </Link>
              </>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-gray-300 hover:text-cyan-400 p-2"
            >
              {mobileMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden pb-4">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              placeholder="Search products..."
              className="w-full px-4 py-2 pr-10 rounded-full border border-slate-600 bg-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="absolute right-3 top-2.5 text-gray-400 hover:text-cyan-400">
              <FaSearch />
            </button>
          </form>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-slate-700">
            <ul className="flex flex-col space-y-4">
              {isAuthenticated ? (
                <>
                  {/* Customer specific links */}
                  {isCustomer && (
                    <>
                      <li>
                        <Link 
                          href="/wishlist" 
                          className="block text-gray-300 hover:text-cyan-400 flex items-center"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <FaHeart className="inline mr-2" /> Wishlist
                          {wishlistCount > 0 && (
                            <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-[24px] text-center">
                              {wishlistCount > 99 ? '99+' : wishlistCount}
                            </span>
                          )}
                        </Link>
                      </li>
                      <li>
                        <Link 
                          href="/cart" 
                          className="block text-gray-300 hover:text-cyan-400 flex items-center"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <FaShoppingCart className="inline mr-2" /> Cart
                          {cartCount > 0 && (
                            <span className="ml-2 bg-cyan-500 text-white text-xs rounded-full px-2 py-1 min-w-[24px] text-center">
                              {cartCount > 99 ? '99+' : cartCount}
                            </span>
                          )}
                        </Link>
                      </li>
                      <li>
                        <Link 
                          href="/dashboard/customer" 
                          className="block text-gray-300 hover:text-cyan-400"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          My Orders
                        </Link>
                      </li>
                    </>
                  )}
                  
                  {/* Distributor specific links */}
                  {isDistributor && (
                    <>
                      <li>
                        <Link 
                          href="/dashboard/distributor" 
                          className="block text-gray-300 hover:text-cyan-400"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <FaStore className="inline mr-2" /> My Store
                        </Link>
                      </li>
                      <li>
                        <Link 
                          href="/dashboard/distributor/products/new" 
                          className="block text-gray-300 hover:text-cyan-400"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <FaBoxOpen className="inline mr-2" /> Add Product
                        </Link>
                      </li>
                      <li>
                        <Link 
                          href="/dashboard/distributor/orders" 
                          className="block text-gray-300 hover:text-cyan-400"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          Manage Orders
                        </Link>
                      </li>
                    </>
                  )}
                  
                  {/* Admin specific links */}
                  {isAdmin && (
                    <li>
                      <Link 
                        href="/dashboard/admin" 
                        className="block text-gray-300 hover:text-cyan-400"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <FaTachometerAlt className="inline mr-2" /> Admin Panel
                      </Link>
                    </li>
                  )}
                  
                  {/* Common links */}
                  <li>
                    <Link 
                      href={getDashboardUrl()} 
                      className="block text-gray-300 hover:text-cyan-400"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <FaUser className="inline mr-2" /> Dashboard
                    </Link>
                  </li>
                  
                  {/* Logout button */}
                  <li>
                    <button 
                      onClick={handleLogout}
                      className="block text-red-400 hover:text-red-600"
                    >
                      <FaSignOutAlt className="inline mr-2" /> Logout
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link 
                      href="/login" 
                      className="block px-4 py-2 text-gray-300 hover:bg-slate-700 rounded"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Login
                    </Link>
                  </li>
                  <li>
                    <Link 
                      href="/register" 
                      className="block px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-600 hover:to-blue-700 rounded"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Register
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        )}
      </div>
    </nav>
  );
} 