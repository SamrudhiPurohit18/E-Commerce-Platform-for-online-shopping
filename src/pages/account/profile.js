import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { useAuth } from '@/context/AuthContext';
import { FaUser, FaEnvelope, FaLock, FaEye, FaEyeSlash, FaCheck, FaTimes, FaMapMarkerAlt, FaSave } from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import axios from 'axios';

export default function ProfilePage() {
  const { user, loading, isAuthenticated, updateProfile } = useAuth();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    address: {
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: ''
    }
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect if not logged in
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, loading, router]);

  // Populate form with user data when available
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        password: '',
        address: {
          street: user.address?.street || '',
          city: user.address?.city || '',
          state: user.address?.state || '',
          postalCode: user.address?.postalCode || '',
          country: user.address?.country || ''
        }
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent],
          [child]: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const updateData = { ...formData };
      
      // Only include password if it was changed
      if (!updateData.password) {
        delete updateData.password;
      }
      
      const success = await updateProfile(updateData);
      
      if (success) {
        toast.success('Profile updated successfully!');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[80vh]">
        <div className="spinner"></div>
        <p className="ml-3 text-gray-300">Loading profile...</p>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Your Profile | SwapCart</title>
        <meta name="description" content="Manage your SwapCart profile" />
      </Head>

      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 min-h-[80vh] py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-3xl font-bold text-white mb-8">Your Profile</h1>
            
            <div className="glass rounded-xl p-8 shadow-2xl border border-slate-700/50 backdrop-blur-sm bg-slate-800/60">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Personal Information */}
                <div className="mb-8">
                  <h2 className="text-xl font-semibold mb-4 text-white pb-2 border-b border-slate-700">
                    Personal Information
                  </h2>
                  
                  {/* Name Field */}
                  <div className="mb-4">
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
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full px-4 py-2 pl-10 rounded-lg border bg-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 border-slate-600"
                        placeholder="Your full name"
                      />
                    </div>
                  </div>

                  {/* Email Field - Readonly */}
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
                        value={formData.email}
                        readOnly
                        className="w-full px-4 py-2 pl-10 rounded-lg border border-slate-600 bg-slate-700 text-gray-300 focus:outline-none cursor-not-allowed"
                        placeholder="Your email address"
                      />
                    </div>
                    <p className="mt-1 text-xs text-gray-400">Email cannot be changed</p>
                  </div>
                </div>

                {/* Address Information */}
                <div className="mb-8">
                  <h2 className="text-xl font-semibold mb-4 text-white pb-2 border-b border-slate-700">
                    Shipping Address
                  </h2>
                  
                  {/* Street Address */}
                  <div className="mb-4">
                    <label htmlFor="address.street" className="block text-sm font-medium text-gray-300 mb-1">
                      Street Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FaMapMarkerAlt className="text-gray-400" />
                      </div>
                      <input
                        id="address.street"
                        name="address.street"
                        type="text"
                        value={formData.address.street}
                        onChange={handleChange}
                        className="w-full px-4 py-2 pl-10 rounded-lg border bg-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 border-slate-600"
                        placeholder="Street address"
                      />
                    </div>
                  </div>

                  {/* City and State - Two Columns */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label htmlFor="address.city" className="block text-sm font-medium text-gray-300 mb-1">
                        City
                      </label>
                      <input
                        id="address.city"
                        name="address.city"
                        type="text"
                        value={formData.address.city}
                        onChange={handleChange}
                        className="w-full px-4 py-2 rounded-lg border bg-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 border-slate-600"
                        placeholder="City"
                      />
                    </div>
                    <div>
                      <label htmlFor="address.state" className="block text-sm font-medium text-gray-300 mb-1">
                        State/Province
                      </label>
                      <input
                        id="address.state"
                        name="address.state"
                        type="text"
                        value={formData.address.state}
                        onChange={handleChange}
                        className="w-full px-4 py-2 rounded-lg border bg-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 border-slate-600"
                        placeholder="State/Province"
                      />
                    </div>
                  </div>

                  {/* Postal Code and Country - Two Columns */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="address.postalCode" className="block text-sm font-medium text-gray-300 mb-1">
                        Postal Code
                      </label>
                      <input
                        id="address.postalCode"
                        name="address.postalCode"
                        type="text"
                        value={formData.address.postalCode}
                        onChange={handleChange}
                        className="w-full px-4 py-2 rounded-lg border bg-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 border-slate-600"
                        placeholder="Postal/ZIP code"
                      />
                    </div>
                    <div>
                      <label htmlFor="address.country" className="block text-sm font-medium text-gray-300 mb-1">
                        Country
                      </label>
                      <input
                        id="address.country"
                        name="address.country"
                        type="text"
                        value={formData.address.country}
                        onChange={handleChange}
                        className="w-full px-4 py-2 rounded-lg border bg-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 border-slate-600"
                        placeholder="Country"
                      />
                    </div>
                  </div>
                </div>

                {/* Update Password (Optional) */}
                <div className="mb-8">
                  <h2 className="text-xl font-semibold mb-4 text-white pb-2 border-b border-slate-700">
                    Update Password <span className="text-sm font-normal text-gray-400">(Optional)</span>
                  </h2>
                  
                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-1">
                      New Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FaLock className="text-gray-400" />
                      </div>
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        value={formData.password}
                        onChange={handleChange}
                        className="w-full px-4 py-2 pl-10 pr-10 rounded-lg border bg-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 border-slate-600"
                        placeholder="Leave blank to keep current password"
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <FaEyeSlash className="text-gray-400" /> : <FaEye className="text-gray-400" />}
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-gray-400">Must be at least 6 characters</p>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center gap-2 px-6 py-3 border border-transparent rounded-lg shadow-sm text-white bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-70"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Updating...</span>
                      </>
                    ) : (
                      <>
                        <FaSave /> Save Changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
} 