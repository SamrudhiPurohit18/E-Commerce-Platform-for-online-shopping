import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { 
  FaUser, FaEnvelope, FaBuilding, FaPhone, FaMapMarkerAlt, 
  FaIdCard, FaGlobe, FaTruck, FaSave, FaArrowLeft,
  FaCheck, FaSpinner, FaShieldAlt
} from 'react-icons/fa';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { toast } from 'react-hot-toast';

// Animation variants
const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.4 } }
};

export default function DistributorProfilePage() {
  const { user, loading, isAuthenticated, isDistributor, updateProfile } = useAuth();
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    businessName: '',
    businessPhone: '',
    businessAddress: {
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: ''
    },
    businessWebsite: '',
    taxId: '',
    businessDescription: '',
    shippingPolicy: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Phone verification states
  const [isVerifyingPhone, setIsVerifyingPhone] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [phoneVerificationId, setPhoneVerificationId] = useState('');
  const [otpExpiry, setOtpExpiry] = useState(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const otpInputRefs = Array(6).fill(0).map(() => useRef(null));
  
  // Countdown timer for OTP expiry
  const [countdown, setCountdown] = useState(0);
  
  // Effect for countdown timer
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);
  
  // Effect for resend cooldown
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  // Redirect if not logged in or not a distributor
  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (!isDistributor) {
        router.push('/dashboard');
      }
    }
  }, [isAuthenticated, isDistributor, loading, router]);

  // Populate form with user data when available
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        businessName: user.businessName || '',
        businessPhone: user.businessPhone || '',
        businessAddress: {
          street: user.businessAddress?.street || '',
          city: user.businessAddress?.city || '',
          state: user.businessAddress?.state || '',
          postalCode: user.businessAddress?.postalCode || '',
          country: user.businessAddress?.country || ''
        },
        businessWebsite: user.businessWebsite || '',
        taxId: user.taxId || '',
        businessDescription: user.businessDescription || '',
        shippingPolicy: user.shippingPolicy || ''
      });
      
      // Set phone verification status if available
      if (user.isPhoneVerified) {
        setPhoneVerified(true);
      }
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
      // Reset phone verification if phone is changed
      if (name === 'businessPhone' && value !== formData.businessPhone) {
        setPhoneVerified(false);
      }
      
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };
  
  // Handle OTP input
  const handleOtpChange = (e, index) => {
    const value = e.target.value;
    
    // Allow only numbers
    if (value && !/^[0-9]$/.test(value)) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    
    // Auto focus to next input
    if (value && index < 5) {
      otpInputRefs[index + 1].current.focus();
    }
  };
  
  // Handle backspace in OTP input
  const handleOtpKeyDown = (e, index) => {
    if (e.key === 'Backspace') {
      if (!otp[index] && index > 0) {
        const newOtp = [...otp];
        newOtp[index - 1] = '';
        setOtp(newOtp);
        otpInputRefs[index - 1].current.focus();
      }
    }
  };
  
  // Send verification code to phone
  const handleSendVerificationCode = async () => {
    // Validate phone number
    const phoneRegex = /^\+?[0-9]{10,15}$/;
    if (!formData.businessPhone || !phoneRegex.test(formData.businessPhone.replace(/\s/g, ''))) {
      toast.error('Please enter a valid phone number');
      return;
    }
    
    setIsVerifyingPhone(true);
    
    try {
      // Call API to send OTP
      const response = await axios.post('/api/verify/send-otp', {
        phone: formData.businessPhone,
        type: 'business_verification'
      });
      
      if (response.data.success) {
        toast.success('Verification code sent to your phone');
        setShowOtpInput(true);
        setPhoneVerificationId(response.data.verificationId);
        
        // Set expiry countdown
        const expiryMinutes = 5;
        setCountdown(expiryMinutes * 60);
        setOtpExpiry(new Date(Date.now() + expiryMinutes * 60 * 1000));
        
        // Set resend cooldown
        setResendCooldown(30);
      } else {
        toast.error(response.data.message || 'Failed to send verification code');
      }
    } catch (error) {
      console.error('Error sending verification code:', error);
      toast.error(error.response?.data?.message || 'Failed to send verification code');
      
      // If this is a development environment, mock the OTP flow
      if (process.env.NODE_ENV === 'development') {
        toast.success('DEV MODE: Verification code sent to your phone');
        setShowOtpInput(true);
        setPhoneVerificationId('mock-verification-id');
        const expiryMinutes = 5;
        setCountdown(expiryMinutes * 60);
        setOtpExpiry(new Date(Date.now() + expiryMinutes * 60 * 1000));
        setResendCooldown(30);
        toast.success('DEV MODE: Use 123456 as your OTP');
      }
    } finally {
      setIsVerifyingPhone(false);
    }
  };
  
  // Verify OTP
  const handleVerifyOtp = async () => {
    const otpValue = otp.join('');
    
    if (otpValue.length !== 6) {
      toast.error('Please enter a valid 6-digit code');
      return;
    }
    
    setIsVerifyingPhone(true);
    
    try {
      // Call API to verify OTP
      const response = await axios.post('/api/verify/verify-otp', {
        phone: formData.businessPhone,
        otp: otpValue,
        verificationId: phoneVerificationId
      });
      
      if (response.data.success) {
        toast.success('Phone number verified successfully');
        setPhoneVerified(true);
        setShowOtpInput(false);
        
        // Update user profile with verified phone
        await axios.put('/api/users/profile', {
          isPhoneVerified: true
        });
      } else {
        toast.error(response.data.message || 'Invalid verification code');
      }
    } catch (error) {
      console.error('Error verifying code:', error);
      toast.error(error.response?.data?.message || 'Failed to verify code');
      
      // If this is a development environment, mock the verification
      if (process.env.NODE_ENV === 'development' && otp.join('') === '123456') {
        toast.success('DEV MODE: Phone number verified successfully');
        setPhoneVerified(true);
        setShowOtpInput(false);
      }
    } finally {
      setIsVerifyingPhone(false);
    }
  };
  
  const cancelVerification = () => {
    setShowOtpInput(false);
    setOtp(['', '', '', '', '', '']);
    setPhoneVerificationId('');
    setOtpExpiry(null);
    setCountdown(0);
  };
  
  // Format countdown time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Update profile API call
      const response = await axios.put('/api/users/profile', {
        ...formData,
        isPhoneVerified: phoneVerified,
        role: 'distributor' // Ensure role is set correctly
      });
      
      if (response.data.success) {
        // Update local user context
        await updateProfile({...formData, isPhoneVerified: phoneVerified});
        toast.success('Business profile updated successfully!');
      } else {
        toast.error(response.data.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating business profile:', error);
      toast.error(error.response?.data?.message || 'Failed to update business profile');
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
        <title>Business Profile | SwapCart Distributor</title>
        <meta name="description" content="Complete your business profile to start selling on SwapCart" />
      </Head>

      <motion.div 
        initial="hidden"
        animate="visible"
        variants={fadeIn}
        className="container mx-auto px-4 py-8"
      >
        <div className="flex items-center mb-6">
          <Link href="/dashboard/distributor" className="text-blue-400 hover:text-blue-300 mr-4">
            <FaArrowLeft className="inline mr-1" /> Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-white">Complete Your Business Profile</h1>
        </div>

        <div className="bg-slate-800/60 shadow-md rounded-lg p-6 border border-slate-700/50">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information Section */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4 pb-2 border-b border-slate-700 text-white">Basic Information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Name Field */}
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-1">
                    Your Full Name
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
                      className="w-full px-4 py-2 pl-10 rounded-lg bg-slate-900 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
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
                      className="w-full px-4 py-2 pl-10 rounded-lg bg-slate-700 text-gray-300 border border-slate-600 cursor-not-allowed"
                      placeholder="Your email address"
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-400">Email cannot be changed</p>
                </div>
              </div>
            </div>

            {/* Business Information Section */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4 pb-2 border-b border-slate-700 text-white">Business Information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Business Name */}
                <div>
                  <label htmlFor="businessName" className="block text-sm font-medium text-gray-300 mb-1">
                    Business Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FaBuilding className="text-gray-400" />
                    </div>
                    <input
                      id="businessName"
                      name="businessName"
                      type="text"
                      value={formData.businessName}
                      onChange={handleChange}
                      className="w-full px-4 py-2 pl-10 rounded-lg bg-slate-900 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                      placeholder="Your business name"
                    />
                  </div>
                </div>

                {/* Business Phone */}
                <div>
                  <label htmlFor="businessPhone" className="block text-sm font-medium text-gray-300 mb-1">
                    Business Phone {phoneVerified && (
                      <span className="ml-2 text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full">
                        <FaCheck className="inline-block mr-1" size={10} /> Verified
                      </span>
                    )}
                  </label>
                  <div className="relative flex">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FaPhone className="text-gray-400" />
                    </div>
                    <input
                      id="businessPhone"
                      name="businessPhone"
                      type="text"
                      value={formData.businessPhone}
                      onChange={handleChange}
                      disabled={isVerifyingPhone}
                      className={`w-full px-4 py-2 pl-10 rounded-lg ${phoneVerified ? 'border-green-500/50' : ''} bg-slate-900 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 ${isVerifyingPhone ? 'opacity-70' : ''}`}
                      placeholder="Your business phone"
                    />
                    {!phoneVerified && formData.businessPhone && (
                      <button
                        type="button"
                        onClick={handleSendVerificationCode}
                        disabled={isVerifyingPhone || resendCooldown > 0}
                        className="ml-2 px-3 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center whitespace-nowrap"
                      >
                        {isVerifyingPhone ? (
                          <>
                            <FaSpinner className="animate-spin mr-1" />
                            Sending...
                          </>
                        ) : resendCooldown > 0 ? (
                          `Retry in ${resendCooldown}s`
                        ) : (
                          <>
                            <FaShieldAlt className="mr-1" />
                            Verify
                          </>
                        )}
                      </button>
                    )}
                  </div>
                  {!phoneVerified && (
                    <p className="mt-1 text-xs text-amber-400">
                      <FaShieldAlt className="inline-block mr-1" size={10} />
                      Verify your phone number to validate your business account
                    </p>
                  )}
                </div>

                {/* Business Website */}
                <div>
                  <label htmlFor="businessWebsite" className="block text-sm font-medium text-gray-300 mb-1">
                    Business Website (Optional)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FaGlobe className="text-gray-400" />
                    </div>
                    <input
                      id="businessWebsite"
                      name="businessWebsite"
                      type="url"
                      value={formData.businessWebsite}
                      onChange={handleChange}
                      className="w-full px-4 py-2 pl-10 rounded-lg bg-slate-900 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                      placeholder="https://yourbusiness.com"
                    />
                  </div>
                </div>

                {/* Tax ID */}
                <div>
                  <label htmlFor="taxId" className="block text-sm font-medium text-gray-300 mb-1">
                    Tax ID / GST Number
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FaIdCard className="text-gray-400" />
                    </div>
                    <input
                      id="taxId"
                      name="taxId"
                      type="text"
                      value={formData.taxId}
                      onChange={handleChange}
                      className="w-full px-4 py-2 pl-10 rounded-lg bg-slate-900 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                      placeholder="Tax ID or GST Number"
                    />
                  </div>
                </div>
              </div>

              {/* Business Description */}
              <div className="mt-4">
                <label htmlFor="businessDescription" className="block text-sm font-medium text-gray-300 mb-1">
                  Business Description
                </label>
                <textarea
                  id="businessDescription"
                  name="businessDescription"
                  value={formData.businessDescription}
                  onChange={handleChange}
                  rows={4}
                  className="w-full px-4 py-2 rounded-lg bg-slate-900 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                  placeholder="Describe your business, what you sell, and your unique value proposition"
                />
              </div>
            </div>

            {/* OTP Verification Modal */}
            {showOtpInput && (
              <div className="mb-8">
                <div className="bg-slate-700/70 rounded-lg p-6 border border-slate-600">
                  <h3 className="text-white font-medium mb-4">Verify Phone Number</h3>
                  <p className="text-gray-300 text-sm mb-4">
                    We've sent a 6-digit verification code to {formData.businessPhone}.
                    Enter the code below to verify your phone number.
                  </p>
                  
                  {/* OTP Input */}
                  <div className="flex justify-center gap-2 mb-4">
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        ref={otpInputRefs[index]}
                        type="text"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(e, index)}
                        onKeyDown={(e) => handleOtpKeyDown(e, index)}
                        className="w-10 h-12 text-center bg-slate-900 text-white border border-slate-600 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-md shadow-sm"
                      />
                    ))}
                  </div>
                  
                  {/* Timer */}
                  {countdown > 0 && (
                    <p className="text-sm text-gray-400 text-center mb-4">
                      Code expires in {formatTime(countdown)}
                    </p>
                  )}
                  
                  {/* Buttons */}
                  <div className="flex justify-between">
                    <button
                      type="button"
                      onClick={cancelVerification}
                      className="px-3 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-lg"
                    >
                      Cancel
                    </button>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleSendVerificationCode}
                        disabled={isVerifyingPhone || resendCooldown > 0}
                        className="px-3 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Code'}
                      </button>
                      <button
                        type="button"
                        onClick={handleVerifyOtp}
                        disabled={isVerifyingPhone || otp.join('').length !== 6}
                        className="px-3 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isVerifyingPhone ? (
                          <>
                            <FaSpinner className="animate-spin inline-block mr-1" />
                            Verifying...
                          </>
                        ) : (
                          'Verify'
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Business Address Section */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4 pb-2 border-b border-slate-700 text-white">Business Address</h2>
              
              {/* Street Address */}
              <div className="mb-4">
                <label htmlFor="businessAddress.street" className="block text-sm font-medium text-gray-300 mb-1">
                  Street Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FaMapMarkerAlt className="text-gray-400" />
                  </div>
                  <input
                    id="businessAddress.street"
                    name="businessAddress.street"
                    type="text"
                    value={formData.businessAddress.street}
                    onChange={handleChange}
                    className="w-full px-4 py-2 pl-10 rounded-lg bg-slate-900 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                    placeholder="Street address"
                  />
                </div>
              </div>

              {/* City, State, Postal Code - Three Columns */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label htmlFor="businessAddress.city" className="block text-sm font-medium text-gray-300 mb-1">
                    City
                  </label>
                  <input
                    id="businessAddress.city"
                    name="businessAddress.city"
                    type="text"
                    value={formData.businessAddress.city}
                    onChange={handleChange}
                    className="w-full px-4 py-2 rounded-lg bg-slate-900 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                    placeholder="City"
                  />
                </div>
                <div>
                  <label htmlFor="businessAddress.state" className="block text-sm font-medium text-gray-300 mb-1">
                    State/Province
                  </label>
                  <input
                    id="businessAddress.state"
                    name="businessAddress.state"
                    type="text"
                    value={formData.businessAddress.state}
                    onChange={handleChange}
                    className="w-full px-4 py-2 rounded-lg bg-slate-900 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                    placeholder="State/Province"
                  />
                </div>
                <div>
                  <label htmlFor="businessAddress.postalCode" className="block text-sm font-medium text-gray-300 mb-1">
                    Postal Code
                  </label>
                  <input
                    id="businessAddress.postalCode"
                    name="businessAddress.postalCode"
                    type="text"
                    value={formData.businessAddress.postalCode}
                    onChange={handleChange}
                    className="w-full px-4 py-2 rounded-lg bg-slate-900 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                    placeholder="Postal Code"
                  />
                </div>
              </div>

              {/* Country */}
              <div>
                <label htmlFor="businessAddress.country" className="block text-sm font-medium text-gray-300 mb-1">
                  Country
                </label>
                <input
                  id="businessAddress.country"
                  name="businessAddress.country"
                  type="text"
                  value={formData.businessAddress.country}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg bg-slate-900 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                  placeholder="Country"
                />
              </div>
            </div>

            {/* Shipping Policy */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4 pb-2 border-b border-slate-700 text-white">Shipping Information</h2>
              
              <div>
                <label htmlFor="shippingPolicy" className="block text-sm font-medium text-gray-300 mb-1">
                  Shipping Policy
                </label>
                <div className="relative">
                  <div className="absolute top-3 left-3 pointer-events-none">
                    <FaTruck className="text-gray-400" />
                  </div>
                  <textarea
                    id="shippingPolicy"
                    name="shippingPolicy"
                    value={formData.shippingPolicy}
                    onChange={handleChange}
                    rows={4}
                    className="w-full px-4 py-2 pl-10 rounded-lg bg-slate-900 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                    placeholder="Describe your shipping methods, estimated delivery times, and any shipping restrictions"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center px-6 py-3 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <div className="spinner-sm mr-2"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <FaSave className="mr-2" />
                    Save Business Profile
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </>
  );
} 