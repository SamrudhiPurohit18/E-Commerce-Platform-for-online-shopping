import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { FaTrash, FaArrowLeft } from 'react-icons/fa';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function DeleteFakeOrders() {
  const [isDeleting, setIsDeleting] = useState(false);
  const [result, setResult] = useState(null);
  const { user, loading, isAuthenticated, isAdmin } = useAuth();
  const router = useRouter();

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

  const handleDeleteFakeOrders = async () => {
    try {
      setIsDeleting(true);
      const { data } = await axios.delete('/api/orders/delete-fake');
      
      if (data.success) {
        toast.success(`Successfully deleted ${data.deletedCount} fake orders`);
        setResult({
          success: true,
          message: `Successfully deleted ${data.deletedCount} fake orders`,
          deletedCount: data.deletedCount
        });
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete fake orders';
      toast.error(message);
      setResult({
        success: false,
        message: message
      });
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[80vh] bg-slate-900 text-white">
        <div className="spinner-glow"></div>
        <p className="ml-5 font-medium text-primary-light">Loading...</p>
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
        <title>Delete Fake Orders | SwapCart Admin</title>
        <meta name="description" content="Admin tool to delete fake orders" />
      </Head>

      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 min-h-screen py-12">
        <div className="container mx-auto px-4">
          <Link href="/dashboard/admin" className="text-primary-light flex items-center mb-8 hover:underline">
            <FaArrowLeft className="mr-2" /> Back to Admin Dashboard
          </Link>
          
          <div className="max-w-2xl mx-auto">
            <div className="bg-slate-800 rounded-xl shadow-xl p-8 border border-slate-700">
              <h1 className="text-3xl font-bold text-white mb-6">Delete Fake Orders</h1>
              
              <div className="mb-8">
                <p className="text-gray-300 mb-4">
                  This tool will delete fake orders from the database, including:
                </p>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-4">
                  <li>Any orders associated with users named "Marvin"</li>
                  <li>Orders with shipping addresses containing "test"</li>
                  <li>Orders with shipping names containing "Marvin"</li>
                  <li>Orders with email addresses containing "test" or "marvin"</li>
                  <li>Unpaid orders older than 7 days</li>
                </ul>
              </div>
              
              {result && (
                <div className={`mb-6 p-4 rounded-lg ${result.success ? 'bg-green-900/30 border border-green-500/50' : 'bg-red-900/30 border border-red-500/50'}`}>
                  <p className={`${result.success ? 'text-green-300' : 'text-red-300'}`}>
                    {result.message}
                  </p>
                </div>
              )}
              
              <div className="flex justify-center">
                <button
                  onClick={handleDeleteFakeOrders}
                  disabled={isDeleting}
                  className={`bg-red-600 hover:bg-red-700 text-white font-medium px-6 py-3 rounded-lg flex items-center space-x-2 ${isDeleting ? 'opacity-70 cursor-not-allowed' : ''}`}
                >
                  {isDeleting ? (
                    <>
                      <span className="spinner-sm mr-2"></span>
                      <span>Deleting fake orders...</span>
                    </>
                  ) : (
                    <>
                      <FaTrash />
                      <span>Delete Fake Orders for Marvin</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
} 