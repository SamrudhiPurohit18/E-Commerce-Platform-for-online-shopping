import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { FaArrowLeft, FaEdit, FaTrash, FaStore, FaTag, FaBoxes } from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import { motion } from 'framer-motion';

export default function DistributorProductView() {
  const router = useRouter();
  const { id } = router.query;
  const { isAuthenticated, user, isDistributor } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);

  // Protect this page
  useEffect(() => {
    if (!loading && (!isAuthenticated || !isDistributor)) {
      router.push('/login');
    }
  }, [isAuthenticated, isDistributor, loading, router]);

  // Fetch product details
  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        const { data } = await axios.get(`/api/products/${id}`);
        
        if (data.success) {
          setProduct(data.data);
          
          // Check if this product belongs to the distributor
          if (data.data.distributor && data.data.distributor._id !== user?._id) {
            setError("You do not have permission to view this product");
            router.push('/dashboard/distributor');
          }
        } else {
          setError(data.message || 'Failed to load product');
          toast.error(data.message || 'Failed to load product');
        }
      } catch (error) {
        console.error('Error fetching product:', error);
        setError(error.response?.data?.message || error.message || 'Error loading product');
        toast.error(error.response?.data?.message || error.message || 'Error loading product');
      } finally {
        setLoading(false);
      }
    };

    if (id && isAuthenticated && isDistributor) {
      fetchProduct();
    }
  }, [id, isAuthenticated, isDistributor, user]);

  const handleDeleteProduct = async () => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        const { data } = await axios.delete(`/api/products/${id}`);
        if (data.success) {
          toast.success('Product deleted successfully');
          router.push('/dashboard/distributor');
        }
      } catch (error) {
        console.error('Error deleting product:', error);
        toast.error(error.response?.data?.message || 'Failed to delete product');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[80vh]">
        <div className="spinner-glow"></div>
        <p className="ml-5 text-gray-300">Loading product details...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <motion.div 
        className="container mx-auto px-4 py-12 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-2xl font-bold mb-4 text-white">Error Loading Product</h1>
        <p className="text-gray-300 mb-6">{error || 'Product not found'}</p>
        <Link href="/dashboard/distributor" className="btn bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-2 rounded-lg text-white btn-shine">
          Return to Dashboard
        </Link>
      </motion.div>
    );
  }

  return (
    <>
      <Head>
        <title>{product.name} | Distributor Product View | SwapCart</title>
        <meta name="description" content={`Distributor view of ${product.name}`} />
      </Head>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard/distributor" className="flex items-center text-primary hover:text-blue-400 transition-colors">
            <FaArrowLeft className="mr-2" /> Back to Dashboard
          </Link>
        </div>

        <div className="bg-slate-800 shadow-xl rounded-xl overflow-hidden">
          <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Product Images */}
            <motion.div 
              className="aspect-square relative overflow-hidden rounded-lg bg-slate-700"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {product.images && product.images.length > 0 ? (
                <img 
                  src={product.images[selectedImage]} 
                  alt={product.name}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-slate-700 text-gray-400">
                  <FaBoxes size={80} />
                </div>
              )}

              {/* Thumbnail Navigation */}
              {product.images && product.images.length > 1 && (
                <div className="absolute bottom-4 left-0 right-0 flex justify-center space-x-2">
                  {product.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`w-3 h-3 rounded-full ${
                        selectedImage === index 
                          ? 'bg-white' 
                          : 'bg-gray-500 hover:bg-gray-300'
                      }`}
                      aria-label={`View image ${index + 1}`}
                    />
                  ))}
                </div>
              )}
            </motion.div>

            {/* Product Details */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="mb-2 flex justify-between items-start">
                <h1 className="text-3xl font-bold text-white">{product.name}</h1>
                <div className="flex space-x-2">
                  <Link
                    href={`/dashboard/distributor/products/edit/${product._id}`}
                    className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full"
                    title="Edit Product"
                  >
                    <FaEdit />
                  </Link>
                  <button
                    onClick={handleDeleteProduct}
                    className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-full"
                    title="Delete Product"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>

              <div className="flex items-center mb-4">
                <div className="px-3 py-1 bg-slate-700 rounded-full text-cyan-400 text-sm mr-2">
                  {product.category}
                </div>
                {product.sku && (
                  <div className="px-3 py-1 bg-slate-700 rounded-full text-gray-300 text-sm">
                    SKU: {product.sku}
                  </div>
                )}
              </div>

              <div className="mb-4">
                <div className="flex items-baseline">
                  <span className="text-3xl font-bold text-white">₹{parseFloat(product.price).toFixed(2)}</span>
                  {product.originalPrice && (
                    <span className="ml-2 text-lg text-gray-400 line-through">₹{parseFloat(product.originalPrice).toFixed(2)}</span>
                  )}
                </div>
                {product.originalPrice && (
                  <div className="text-green-500 text-sm mt-1">
                    Save {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                  </div>
                )}
              </div>

              <div className="mb-6">
                <h2 className="text-lg font-semibold text-white mb-2">Description</h2>
                <p className="text-gray-300 whitespace-pre-line">{product.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-slate-700 p-4 rounded-lg text-center">
                  <FaBoxes className="mx-auto mb-2 text-cyan-400" />
                  <p className="text-gray-300 text-sm mb-1">Stock</p>
                  <p className="text-white font-bold">{product.countInStock}</p>
                </div>
                <div className="bg-slate-700 p-4 rounded-lg text-center">
                  <FaTag className="mx-auto mb-2 text-cyan-400" />
                  <p className="text-gray-300 text-sm mb-1">Status</p>
                  <p className={`font-bold ${product.countInStock > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {product.countInStock > 0 ? 'In Stock' : 'Out of Stock'}
                  </p>
                </div>
                {product.brand && (
                  <div className="bg-slate-700 p-4 rounded-lg text-center">
                    <FaStore className="mx-auto mb-2 text-cyan-400" />
                    <p className="text-gray-300 text-sm mb-1">Brand</p>
                    <p className="text-white font-bold">{product.brand}</p>
                  </div>
                )}
              </div>

              <div className="flex space-x-4">
                <Link
                  href={`/dashboard/distributor/products/edit/${product._id}`}
                  className="btn bg-gradient-to-r from-blue-600 to-cyan-600 text-white flex-1 flex items-center justify-center py-3"
                >
                  <FaEdit className="mr-2" /> Edit Product
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </>
  );
} 