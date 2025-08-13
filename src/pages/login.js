import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { FaEnvelope, FaLock, FaGoogle, FaFacebook, FaEye, FaEyeSlash, FaUserTag } from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';

export default function Login() {
  const router = useRouter();
  const { login, isAuthenticated, loading, oauthLogin, user } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [oauthRole, setOauthRole] = useState('customer');
  const [showRoleSelector, setShowRoleSelector] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated && user) {
      // Redirect based on user role
      if (user.role === 'distributor') {
        router.push('/dashboard/distributor');
      } else if (user.role === 'admin') {
        router.push('/dashboard/admin');
      } else {
        router.push('/dashboard/customer');
      }
    }
  }, [isAuthenticated, router, user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.email || !formData.password) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    // Login user
    await login(formData);
  };

  const handleSocialLogin = async (provider) => {
    // Before starting OAuth, store the role
    if (typeof window !== 'undefined') {
      localStorage.setItem('selectedRole', oauthRole);
      localStorage.setItem('selectedRoleTimestamp', Date.now().toString());
      
      // Also set a cookie as backup
      document.cookie = `oauth_role=${oauthRole}; max-age=300; path=/;`;
      
      // Use API endpoint to store role
      try {
        await axios.post('/api/auth/preauth', { role: oauthRole });
      } catch (error) {
        console.error('Failed to set preauth data:', error);
      }
    }
    
    // Don't show success message yet - will be shown after auth completes
    await oauthLogin(provider.toLowerCase(), oauthRole);
  };

  // Show role selector toggle
  const toggleRoleSelector = () => {
    setShowRoleSelector(!showRoleSelector);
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
        <title>Login | SwapCart</title>
        <meta name="description" content="Login to your SwapCart account" />
      </Head>

      <div className="flex flex-col min-h-[80vh] items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold">Welcome back to SwapCart</h1>
            <p className="mt-2 text-gray-600">
              Sign in to access your account and continue shopping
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
                <h1 className="text-3xl font-bold text-white text-cyber">Welcome back to SwapCart</h1>
                <p className="mt-2 text-gray-300">
                  Sign in to access your account and continue shopping
                </p>
              </div>

              <div className="glass rounded-xl p-8 shadow-2xl border border-slate-700/50 backdrop-blur-sm">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Email Field */}
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-200 mb-1">
                      Email Address
                    </label>
                    <div className="relative input-glow">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FaEnvelope className="text-gray-400" />
                      </div>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        className="input w-full pl-10"
                        placeholder="your@email.com"
                      />
                    </div>
                  </div>

                  {/* Password Field */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label htmlFor="password" className="block text-sm font-medium text-gray-200">
                        Password
                      </label>
                      <Link href="/forgot-password" className="text-sm text-primary-light hover:underline">
                        Forgot password?
                      </Link>
                    </div>
                    <div className="relative input-glow">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FaLock className="text-gray-400" />
                      </div>
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        required
                        value={formData.password}
                        onChange={handleChange}
                        className="input pl-10 pr-10 w-full"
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
                  </div>

                  {/* Remember Me */}
                  <div className="flex items-center">
                    <input
                      id="rememberMe"
                      name="rememberMe"
                      type="checkbox"
                      checked={formData.rememberMe}
                      onChange={handleChange}
                      className="h-4 w-4 text-primary-light focus:ring-primary-light/30 bg-slate-800 border-slate-700 rounded"
                    />
                    <label htmlFor="rememberMe" className="ml-2 block text-sm text-gray-300">
                      Remember me
                    </label>
                  </div>

                  {/* Login Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full btn btn-primary flex justify-center py-3 btn-shine rounded-md"
                  >
                    {loading ? 'Signing in...' : 'Sign in'}
                  </button>
                </form>

                {/* Divider */}
                <div className="mt-6">
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-slate-700/50"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-slate-800 text-gray-400">Or continue with</span>
                    </div>
                  </div>
                </div>

                {/* Role Selection for OAuth */}
                <div className="mt-4 mb-2">
                  <button 
                    onClick={toggleRoleSelector}
                    className="text-sm text-center w-full text-cyan-400 hover:text-cyan-300"
                  >
                    {showRoleSelector ? 'Hide role selection' : 'Select account type for social login'}
                  </button>
                  
                  {showRoleSelector && (
                    <div className="mt-3 p-3 bg-slate-700/30 rounded-lg border border-slate-600">
                      <label className="block text-sm font-medium text-gray-200 mb-2">
                        Sign in as:
                      </label>
                      <div className="flex gap-3">
                        <div 
                          className={`flex-1 p-3 rounded-lg cursor-pointer transition-all ${
                            oauthRole === 'customer' 
                              ? 'bg-cyan-900/50 border border-cyan-500' 
                              : 'bg-slate-800 border border-slate-600 hover:bg-slate-700'
                          }`}
                          onClick={() => setOauthRole('customer')}
                        >
                          <div className="flex items-center justify-center">
                            <div className={`h-4 w-4 rounded-full mr-2 ${oauthRole === 'customer' ? 'bg-cyan-500' : 'bg-slate-600'}`}></div>
                            <span>Customer</span>
                          </div>
                        </div>
                        <div 
                          className={`flex-1 p-3 rounded-lg cursor-pointer transition-all ${
                            oauthRole === 'distributor' 
                              ? 'bg-cyan-900/50 border border-cyan-500' 
                              : 'bg-slate-800 border border-slate-600 hover:bg-slate-700'
                          }`}
                          onClick={() => setOauthRole('distributor')}
                        >
                          <div className="flex items-center justify-center">
                            <div className={`h-4 w-4 rounded-full mr-2 ${oauthRole === 'distributor' ? 'bg-cyan-500' : 'bg-slate-600'}`}></div>
                            <span>Distributor</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Social Logins */}
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    className="btn flex justify-center items-center bg-slate-800 border border-slate-700 text-white hover:bg-slate-700 transition-colors"
                    onClick={() => handleSocialLogin('Google')}
                  >
                    <FaGoogle className="mr-2" />
                    Google
                  </button>
                  <button
                    type="button"
                    className="btn flex justify-center items-center bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                    onClick={() => handleSocialLogin('Facebook')}
                  >
                    <FaFacebook className="mr-2" />
                    Facebook
                  </button>
                </div>

                {/* Sign Up Link */}
                <div className="mt-6 text-center">
                  <p className="text-sm text-gray-300">
                    Don't have an account?{' '}
                    <Link href="/register" className="font-medium text-primary-light hover:underline">
                      Sign up now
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