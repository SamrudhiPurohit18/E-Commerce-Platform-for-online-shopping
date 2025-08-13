import { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { FaUserTag } from 'react-icons/fa';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { toast } from 'react-hot-toast';

export default function SelectRole() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [selectedRole, setSelectedRole] = useState('customer');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedRole) {
      toast.error('Please select an account type');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Call API to update user's role
      const { data } = await axios.put('/api/users/update-role', { 
        role: selectedRole 
      });
      
      if (data.success) {
        toast.success(`Your account has been set up as ${selectedRole === 'distributor' ? 'a distributor' : 'a customer'}`);
        
        // Redirect based on role
        window.location.href = selectedRole === 'distributor' 
          ? '/dashboard/distributor' 
          : '/dashboard/customer';
      } else {
        toast.error('Failed to set up your account');
      }
    } catch (error) {
      console.error('Error updating role:', error);
      toast.error('Failed to set up your account');
    } finally {
      setIsSubmitting(false);
    }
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
        <title>Select Account Type | SwapCart</title>
      </Head>
      
      <div className="flex flex-col min-h-[80vh] items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold">Select Your Account Type</h1>
            <p className="mt-2 text-gray-600">
              Choose how you want to use SwapCart
            </p>
          </div>

          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 min-h-[50vh] flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative">
            <div className="fixed inset-0 overflow-hidden z-0 opacity-20">
              <div className="absolute -left-20 top-20 h-60 w-60 bg-purple-700 rounded-full blur-3xl animate-pulse-slow"></div>
              <div className="absolute right-40 bottom-40 h-80 w-80 bg-blue-800 rounded-full blur-3xl animate-pulse-slow" style={{animationDelay: '2s'}}></div>
            </div>
            
            <div className="w-full max-w-md relative z-10">
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-white">Complete Your Registration</h1>
                <p className="mt-2 text-gray-300">
                  We need to know how you'll be using SwapCart
                </p>
              </div>

              <div className="glass rounded-xl p-8 shadow-2xl border border-slate-700/50">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-lg font-medium text-white mb-4">
                      I want to use SwapCart as a:
                    </label>
                    
                    <div className="space-y-4">
                      <div 
                        className={`relative border rounded-lg p-4 cursor-pointer transition-all 
                          ${selectedRole === 'customer' 
                            ? 'border-cyan-500 bg-slate-800/80' 
                            : 'border-slate-600 bg-slate-800/30 hover:bg-slate-800/50'}`}
                        onClick={() => setSelectedRole('customer')}
                      >
                        <div className="flex items-center">
                          <div className={`h-5 w-5 rounded-full mr-3 border-2 flex items-center justify-center 
                            ${selectedRole === 'customer' ? 'border-cyan-500' : 'border-slate-500'}`}>
                            {selectedRole === 'customer' && <div className="h-2.5 w-2.5 rounded-full bg-cyan-500"></div>}
                          </div>
                          <div>
                            <h3 className="text-white font-medium">Customer</h3>
                            <p className="text-sm text-gray-400">I want to browse and shop products</p>
                          </div>
                        </div>
                      </div>
                      
                      <div 
                        className={`relative border rounded-lg p-4 cursor-pointer transition-all 
                          ${selectedRole === 'distributor' 
                            ? 'border-cyan-500 bg-slate-800/80' 
                            : 'border-slate-600 bg-slate-800/30 hover:bg-slate-800/50'}`}
                        onClick={() => setSelectedRole('distributor')}
                      >
                        <div className="flex items-center">
                          <div className={`h-5 w-5 rounded-full mr-3 border-2 flex items-center justify-center 
                            ${selectedRole === 'distributor' ? 'border-cyan-500' : 'border-slate-500'}`}>
                            {selectedRole === 'distributor' && <div className="h-2.5 w-2.5 rounded-full bg-cyan-500"></div>}
                          </div>
                          <div>
                            <h3 className="text-white font-medium">Distributor</h3>
                            <p className="text-sm text-gray-400">I want to sell products on the platform</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`w-full flex items-center justify-center py-3 rounded-lg text-white font-semibold 
                      ${isSubmitting ? 'bg-slate-600' : 'bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600'} 
                      transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="spinner-sm mr-2"></div>
                        Processing...
                      </>
                    ) : (
                      'Continue'
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
} 