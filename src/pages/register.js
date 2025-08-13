import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { FaUser, FaEnvelope, FaLock, FaEye, FaEyeSlash, FaUserTag, FaGoogle, FaFacebook } from 'react-icons/fa';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';
import axios from 'axios';

export default function Register() {
  const router = useRouter();
  const { register, isAuthenticated, loading, oauthLogin } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'customer', // Default role
  });
  const [errors, setErrors] = useState({});

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, router]);

  const validateForm = () => {
    const newErrors = {};
    
    // Validate name
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    // Validate email
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Validate password
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    // Validate confirm password
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    // Validate role
    if (!formData.role) {
      newErrors.role = 'Please select a role';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    
    // Clear the error for this field when user types
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: '',
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (!validateForm()) {
      return;
    }
    
    // Remove confirmPassword before sending to API
    const { confirmPassword, ...userData } = formData;
    
    // Register user
    await register(userData);
  };

  const handleOAuthLogin = async (provider) => {
    // Make sure the role selection is prominently displayed
    // Don't show success message yet - will be shown after auth completes
    
    // Also set a cookie as a backup method (in addition to localStorage)
    document.cookie = `oauth_role=${formData.role}; max-age=300; path=/;`; // 5 minute expiration
    
    // Use axios to set a header that our API can read
    try {
      await axios.post('/api/auth/preauth', { role: formData.role });
    } catch (error) {
      console.error('Failed to set preauth data:', error);
    }
    
    // Pass the selected role to the OAuth login process
    await oauthLogin(provider, formData.role);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[80vh]">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Register | SwapCart</title>
        <meta name="description" content="Create an account on SwapCart" />
      </Head>

      <div className="flex flex-col min-h-[80vh] items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold">Create your SwapCart Account</h1>
            <p className="mt-2 text-gray-600">
              Join our community to buy, sell, and exchange products
            </p>
          </div>

          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 min-h-[80vh] flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative">
            {/* Animated background elements */}
            <div className="fixed inset-0 overflow-hidden z-0 opacity-20">
              <div className="absolute -left-20 top-20 h-60 w-60 bg-purple-700 rounded-full blur-3xl animate-pulse-slow"></div>
              <div className="absolute right-40 bottom-40 h-80 w-80 bg-blue-800 rounded-full blur-3xl animate-pulse-slow" style={{animationDelay: '2s'}}></div>
              <div className="absolute left-1/3 top-1/2 h-40 w-40 bg-indigo-800 rounded-full blur-2xl animate-pulse-slow" style={{animationDelay: '1s'}}></div>
            </div>
            
            <div className="w-full max-w-md relative z-10">
              <div className="text-center mb-10">
                <h1 className="text-3xl font-bold text-white text-cyber">Create your SwapCart Account</h1>
                <p className="mt-2 text-gray-300">
                  Join our community to buy, sell, and exchange products
                </p>
              </div>

              <div className="glass rounded-xl p-8 shadow-2xl border border-slate-700/50 backdrop-blur-sm">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Name Field */}
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-1">
                      Full Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FaUser className="text-gray-400" />
                      </div>
                      <input
                        id="name"
                        name="name"
                        type="text"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        className={`w-full px-4 py-2 pl-10 rounded-lg border bg-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 ${errors.name ? 'border-red-500' : 'border-slate-600'}`}
                        placeholder="John Doe"
                      />
                    </div>
                    {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name}</p>}
                  </div>

                  {/* Email Field */}
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FaEnvelope className="text-gray-400" />
                      </div>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        className={`w-full px-4 py-2 pl-10 rounded-lg border bg-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 ${errors.email ? 'border-red-500' : 'border-slate-600'}`}
                        placeholder="john@example.com"
                      />
                    </div>
                    {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
                  </div>

                  {/* Role Selection Field */}
                  <div>
                    <label htmlFor="role" className="block text-sm font-medium text-gray-300 mb-1">
                      Account Type
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FaUserTag className="text-gray-400" />
                      </div>
                      <select
                        id="role"
                        name="role"
                        required
                        value={formData.role}
                        onChange={handleChange}
                        className={`w-full px-4 py-2 pl-10 rounded-lg border bg-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 ${errors.role ? 'border-red-500' : 'border-slate-600'} appearance-none`}
                      >
                        <option value="customer">Customer</option>
                        <option value="distributor">Distributor</option>
                      </select>
                    </div>
                    {errors.role && <p className="mt-1 text-sm text-red-500">{errors.role}</p>}
                    {formData.role === 'distributor' && (
                      <p className="mt-1 text-xs text-gray-400">
                        As a distributor, you'll need to provide business information after registration.
                      </p>
                    )}
                  </div>

                  {/* Password Field */}
                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FaLock className="text-gray-400" />
                      </div>
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={formData.password}
                        onChange={handleChange}
                        className={`w-full px-4 py-2 pl-10 pr-10 rounded-lg border bg-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 ${errors.password ? 'border-red-500' : 'border-slate-600'}`}
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <FaEyeSlash className="text-gray-400" /> : <FaEye className="text-gray-400" />}
                      </button>
                    </div>
                    {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password}</p>}
                  </div>

                  {/* Confirm Password Field */}
                  <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300 mb-1">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FaLock className="text-gray-400" />
                      </div>
                      <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className={`w-full px-4 py-2 pl-10 pr-10 rounded-lg border bg-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 ${errors.confirmPassword ? 'border-red-500' : 'border-slate-600'}`}
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? <FaEyeSlash className="text-gray-400" /> : <FaEye className="text-gray-400" />}
                      </button>
                    </div>
                    {errors.confirmPassword && <p className="mt-1 text-sm text-red-500">{errors.confirmPassword}</p>}
                  </div>

                  {/* Register Button */}
                  <div>
                    <button
                      type="submit"
                      className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-white bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                    >
                      Create Account
                    </button>
                  </div>
                </form>

                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-600"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-slate-800 text-gray-300">Or continue with</span>
                  </div>
                </div>

                {/* OAuth Buttons */}
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => handleOAuthLogin('google')}
                    className="w-full flex items-center justify-center py-3 px-4 border border-slate-600 rounded-lg shadow-sm bg-slate-800 text-white hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
                  >
                    <FaGoogle className="mr-2 text-red-500" />
                    <span>Continue with Google as {formData.role === 'distributor' ? 'Distributor' : 'Customer'}</span>
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => handleOAuthLogin('facebook')}
                    className="w-full flex items-center justify-center py-3 px-4 border border-slate-600 rounded-lg shadow-sm bg-slate-800 text-white hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
                  >
                    <FaFacebook className="mr-2 text-blue-600" />
                    <span>Continue with Facebook as {formData.role === 'distributor' ? 'Distributor' : 'Customer'}</span>
                  </button>
                </div>

                <div className="mt-6 text-center">
                  <p className="text-sm text-gray-300">
                    Already have an account?{' '}
                    <Link href="/login" className="text-blue-400 hover:text-cyan-400 font-medium transition-colors">
                      Sign in
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
} 