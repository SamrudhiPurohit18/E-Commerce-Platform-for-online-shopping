import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { 
  FaUsers, FaShoppingBag, FaUserShield, FaTrash, 
  FaStore, FaTachometerAlt, FaBoxes, FaCreditCard,
  FaChartLine, FaCog
} from 'react-icons/fa';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { toast } from 'react-hot-toast';

export default function AdminDashboard() {
  const { user, loading, isAuthenticated, isAdmin } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrders: 0,
    totalProducts: 0,
    pendingOrders: 0
  });
  
  // Protect this page
  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (!isAdmin) {
        router.push('/dashboard');
      }
    }
  }, [isAuthenticated, isAdmin, loading, router]);
  
  // Fetch mock stats for now
  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      // In a real app, you would fetch these stats from your API
      setStats({
        totalUsers: 42,
        totalOrders: 156,
        totalProducts: 89,
        pendingOrders: 12
      });
    }
  }, [isAuthenticated, isAdmin]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[80vh] bg-slate-900 text-white">
        <div className="spinner-glow"></div>
        <p className="ml-5 font-medium text-primary-light">Loading dashboard...</p>
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return (
      <div className="flex justify-center items-center min-h-[80vh] bg-slate-900 text-white">
        <p className="text-lg font-medium">Please log in as an admin to access this page. Redirecting...</p>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Admin Dashboard | SwapCart</title>
        <meta name="description" content="SwapCart Admin Dashboard" />
      </Head>

      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 min-h-screen py-8">
        {/* Animated background elements */}
        <div className="fixed inset-0 overflow-hidden z-0 opacity-20">
          <div className="absolute -left-20 top-20 h-60 w-60 bg-purple-700 rounded-full blur-3xl animate-pulse-slow"></div>
          <div className="absolute right-40 bottom-40 h-80 w-80 bg-blue-800 rounded-full blur-3xl animate-pulse-slow" style={{animationDelay: '2s'}}></div>
          <div className="absolute left-1/3 top-1/2 h-40 w-40 bg-indigo-800 rounded-full blur-2xl animate-pulse-slow" style={{animationDelay: '1s'}}></div>
        </div>

        <div className="container mx-auto px-4 relative z-10">
          {/* Dashboard Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
            <div className="relative">
              <h1 className="text-cyber text-4xl md:text-5xl font-bold mb-3 relative">
                Admin Dashboard
                <span className="absolute -top-3 -right-3 text-xs bg-gradient-to-r from-red-500 to-orange-500 text-white px-2 py-0.5 rounded-full shadow-lg shadow-red-900/30">
                  <FaUserShield className="inline mr-1" /> Admin
                </span>
              </h1>
              
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-red-500 to-orange-500 flex items-center justify-center mr-2 shadow-md">
                  <FaUserShield className="text-white text-xs" />
                </div>
                <div>
                  <p className="text-white font-medium">
                    <span className="font-bold">{user?.name}</span>
                  </p>
                  <p className="text-xs text-gray-400">Administrator</p>
                </div>
              </div>
            </div>
            
            <div className="flex space-x-3">
              <Link 
                href="/"
                className="btn-gradient-border btn-shine flex items-center gap-2 px-5 py-2.5 rounded-full shadow-lg shadow-indigo-900/20"
              >
                <FaStore /> View Store
              </Link>
              <Link 
                href="/settings"
                className="btn btn-primary flex items-center gap-2 px-5 py-2.5 rounded-full shadow-lg shadow-indigo-900/20"
              >
                <FaCog /> Settings
              </Link>
            </div>
          </div>

          {/* Dashboard Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {/* Total Users */}
            <div className="glass rounded-xl p-6 border-l-4 border-blue-400 hover:shadow-lg hover:shadow-blue-900/20 transition-all duration-300 relative overflow-hidden bg-slate-800/60">
              <div className="absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/5 blur-xl"></div>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-gray-400 text-sm">Total Users</p>
                  <h3 className="text-5xl font-bold mt-2 text-glow text-white">{stats.totalUsers}</h3>
                </div>
                <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-blue-900/30 to-purple-900/30 flex items-center justify-center shadow-inner border border-blue-700/30">
                  <FaUsers className="text-blue-400 text-2xl" />
                </div>
              </div>
              <div className="mt-6 text-sm">
                <Link href="/dashboard/admin/users" className="text-blue-400 font-medium flex items-center hover:underline group">
                  Manage Users <span className="ml-1 text-xs group-hover:translate-x-1 transition-transform">→</span>
                </Link>
              </div>
            </div>

            {/* Total Orders */}
            <div className="glass rounded-xl p-6 border-l-4 border-green-400 hover:shadow-lg hover:shadow-green-900/20 transition-all duration-300 relative overflow-hidden bg-slate-800/60">
              <div className="absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-gradient-to-br from-green-500/20 to-teal-500/5 blur-xl"></div>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-gray-400 text-sm">Total Orders</p>
                  <h3 className="text-5xl font-bold mt-2 text-glow text-white">{stats.totalOrders}</h3>
                </div>
                <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-green-900/30 to-teal-900/30 flex items-center justify-center shadow-inner border border-green-700/30">
                  <FaShoppingBag className="text-green-400 text-2xl" />
                </div>
              </div>
              <div className="mt-6 text-sm">
                <Link href="/dashboard/admin/orders" className="text-green-400 font-medium flex items-center hover:underline group">
                  View All Orders <span className="ml-1 text-xs group-hover:translate-x-1 transition-transform">→</span>
                </Link>
              </div>
            </div>

            {/* Total Products */}
            <div className="glass rounded-xl p-6 border-l-4 border-purple-400 hover:shadow-lg hover:shadow-purple-900/20 transition-all duration-300 relative overflow-hidden bg-slate-800/60">
              <div className="absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-gradient-to-br from-purple-500/20 to-indigo-500/5 blur-xl"></div>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-gray-400 text-sm">Total Products</p>
                  <h3 className="text-5xl font-bold mt-2 text-glow text-white">{stats.totalProducts}</h3>
                </div>
                <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-purple-900/30 to-indigo-900/30 flex items-center justify-center shadow-inner border border-purple-700/30">
                  <FaBoxes className="text-purple-400 text-2xl" />
                </div>
              </div>
              <div className="mt-6 text-sm">
                <Link href="/dashboard/admin/products" className="text-purple-400 font-medium flex items-center hover:underline group">
                  Manage Products <span className="ml-1 text-xs group-hover:translate-x-1 transition-transform">→</span>
                </Link>
              </div>
            </div>

            {/* Pending Orders */}
            <div className="glass rounded-xl p-6 border-l-4 border-amber-400 hover:shadow-lg hover:shadow-amber-900/20 transition-all duration-300 relative overflow-hidden bg-slate-800/60">
              <div className="absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-gradient-to-br from-amber-500/20 to-orange-500/5 blur-xl"></div>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-gray-400 text-sm">Pending Orders</p>
                  <h3 className="text-5xl font-bold mt-2 text-glow text-white">{stats.pendingOrders}</h3>
                </div>
                <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-amber-900/30 to-orange-900/30 flex items-center justify-center shadow-inner border border-amber-700/30">
                  <FaCreditCard className="text-amber-400 text-2xl" />
                </div>
              </div>
              <div className="mt-6 text-sm">
                <Link href="/dashboard/admin/orders?status=pending" className="text-amber-400 font-medium flex items-center hover:underline group">
                  Process Orders <span className="ml-1 text-xs group-hover:translate-x-1 transition-transform">→</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mb-12">
            <h2 className="text-2xl font-semibold mb-6 font-heading gradient-text gradient-secondary">
              Quick Actions
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {/* Add New Product */}
              <Link 
                href="/dashboard/admin/products/new" 
                className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 flex flex-col items-center shadow-lg hover:shadow-lg hover:shadow-blue-900/10 transition-all duration-300 text-center"
              >
                <div className="h-16 w-16 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center mb-4 shadow-md">
                  <FaBoxes className="text-white text-2xl" />
                </div>
                <h3 className="text-xl font-medium text-white mb-2">Add New Product</h3>
                <p className="text-gray-400 text-sm">Create a new product listing</p>
              </Link>
              
              {/* View Analytics */}
              <Link 
                href="/dashboard/admin/analytics" 
                className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 flex flex-col items-center shadow-lg hover:shadow-lg hover:shadow-green-900/10 transition-all duration-300 text-center"
              >
                <div className="h-16 w-16 rounded-full bg-gradient-to-br from-green-600 to-teal-600 flex items-center justify-center mb-4 shadow-md">
                  <FaChartLine className="text-white text-2xl" />
                </div>
                <h3 className="text-xl font-medium text-white mb-2">View Analytics</h3>
                <p className="text-gray-400 text-sm">Track performance metrics</p>
              </Link>
              
              {/* Manage Users */}
              <Link 
                href="/dashboard/admin/users" 
                className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 flex flex-col items-center shadow-lg hover:shadow-lg hover:shadow-purple-900/10 transition-all duration-300 text-center"
              >
                <div className="h-16 w-16 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center mb-4 shadow-md">
                  <FaUsers className="text-white text-2xl" />
                </div>
                <h3 className="text-xl font-medium text-white mb-2">Manage Users</h3>
                <p className="text-gray-400 text-sm">View and edit user accounts</p>
              </Link>
              
              {/* Delete Fake Orders */}
              <Link 
                href="/admin/delete-fake-orders"
                className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-xl p-6 flex flex-col items-center shadow-lg hover:shadow-lg hover:shadow-red-900/10 transition-all duration-300 text-center"
              >
                <div className="h-16 w-16 rounded-full bg-gradient-to-br from-red-600 to-rose-600 flex items-center justify-center mb-4 shadow-md">
                  <FaTrash className="text-white text-2xl" />
                </div>
                <h3 className="text-xl font-medium text-white mb-2">Delete Fake Orders</h3>
                <p className="text-gray-400 text-sm">Clean up test/fake orders</p>
              </Link>
            </div>
          </div>
          
          {/* Admin Tips Section */}
          <div className="bg-gradient-to-r from-indigo-900/50 to-purple-900/50 rounded-xl p-8 border border-indigo-800/50 shadow-lg shadow-indigo-900/10">
            <h2 className="text-2xl font-semibold mb-4 text-white">Admin Tips</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                <h3 className="text-white font-medium mb-2 flex items-center gap-2">
                  <FaTachometerAlt className="text-indigo-400" /> Performance
                </h3>
                <p className="text-gray-300 text-sm">
                  Monitor your store's performance metrics regularly and optimize product listings for better search results.
                </p>
              </div>
              
              <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                <h3 className="text-white font-medium mb-2 flex items-center gap-2">
                  <FaUsers className="text-indigo-400" /> User Management
                </h3>
                <p className="text-gray-300 text-sm">
                  Keep track of user accounts and distributors. Regularly review and approve new distributor applications.
                </p>
              </div>
              
              <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                <h3 className="text-white font-medium mb-2 flex items-center gap-2">
                  <FaShoppingBag className="text-indigo-400" /> Order Processing
                </h3>
                <p className="text-gray-300 text-sm">
                  Process pending orders promptly and update order statuses to keep customers informed about their purchases.
                </p>
              </div>
              
              <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                <h3 className="text-white font-medium mb-2 flex items-center gap-2">
                  <FaStore className="text-indigo-400" /> Store Management
                </h3>
                <p className="text-gray-300 text-sm">
                  Regularly update product inventory, prices, and listings to ensure accurate information for customers.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
} 