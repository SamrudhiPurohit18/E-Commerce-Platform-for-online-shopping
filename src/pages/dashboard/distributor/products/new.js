import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { FaArrowLeft, FaSave, FaUpload, FaTimes, FaLink, FaImage, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { toast } from 'react-hot-toast';

// Animation variants
const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.4 } }
};

const slideUp = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.5 } }
};

export default function AddProduct() {
  const { user, loading, isAuthenticated, isDistributor } = useAuth();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    originalPrice: '',
    category: '',
    brand: '',
    countInStock: '',
    images: [],
  });
  const [errors, setErrors] = useState({});
  const [imageUrl, setImageUrl] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('basic'); // 'basic', 'pricing', 'images'
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  
  // Protect this page
  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (!isDistributor) {
        router.push('/dashboard');
      }
    }
  }, [isAuthenticated, isDistributor, loading, router]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) newErrors.name = 'Product name is required';
    if (!formData.description.trim()) newErrors.description = 'Product description is required';
    
    if (!formData.price || isNaN(Number(formData.price)) || Number(formData.price) <= 0) {
      newErrors.price = 'Please enter a valid price';
    }
    
    if (formData.originalPrice && (isNaN(Number(formData.originalPrice)) || Number(formData.originalPrice) <= 0)) {
      newErrors.originalPrice = 'Please enter a valid original price';
    }
    
    if (!formData.countInStock || isNaN(Number(formData.countInStock)) || Number(formData.countInStock) < 0) {
      newErrors.countInStock = 'Please enter a valid stock quantity';
    }
    
    if (!formData.category.trim()) newErrors.category = 'Category is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    
    // Clear errors when user types
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: '',
      });
    }
  };

  const handleImageUrlChange = (e) => {
    setImageUrl(e.target.value);
  };

  const addImageUrl = () => {
    if (!imageUrl.trim()) {
      toast.error('Please enter a valid image URL');
      return;
    }

    // Basic URL validation
    try {
      new URL(imageUrl);
      setFormData({
        ...formData,
        images: [...formData.images, imageUrl],
      });
      setImageUrl('');
      toast.success('Image added successfully');
    } catch (error) {
      toast.error('Please enter a valid URL');
    }
  };

  // Handle file drag events
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = () => {
    setIsDraggingOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDraggingOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    processImageFiles(files);
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    processImageFiles(files);
  };

  const processImageFiles = (files) => {
    if (files.length === 0) return;
    
    // Check file sizes
    const oversizedFiles = files.filter(file => file.size > 5 * 1024 * 1024); // 5MB
    if (oversizedFiles.length > 0) {
      toast.error('Some files exceed the 5MB size limit');
      return;
    }
    
    // Simulate progress
    setUploadProgress(0);
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 95) {
          clearInterval(progressInterval);
          return prev;
        }
        return prev + 5;
      });
    }, 100);
    
    // For each file, create a FileReader to get a data URL
    const readers = files.map(file => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.readAsDataURL(file);
      });
    });
    
    // When all files are read, add them to the form data
    Promise.all(readers)
      .then(results => {
        setFormData({
          ...formData,
          images: [...formData.images, ...results],
        });
        clearInterval(progressInterval);
        setUploadProgress(100);
        
        // Reset progress after showing 100%
        setTimeout(() => {
          setUploadProgress(0);
        }, 1000);
        
        toast.success(`${files.length} image(s) added successfully`);
      })
      .catch(error => {
        clearInterval(progressInterval);
        setUploadProgress(0);
        console.error('Error reading files:', error);
        toast.error('Failed to read image files');
      });
  };

  const removeImage = (index) => {
    const updatedImages = [...formData.images];
    updatedImages.splice(index, 1);
    setFormData({
      ...formData,
      images: updatedImages,
    });
    toast.success('Image removed');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Convert string values to appropriate types
      const productData = {
        ...formData,
        price: Number(formData.price),
        originalPrice: formData.originalPrice ? Number(formData.originalPrice) : undefined,
        countInStock: Number(formData.countInStock),
      };
      
      // This API endpoint will need to be created
      const { data } = await axios.post('/api/products', productData);
      
      if (data.success) {
        toast.success('Product added successfully');
        router.push('/dashboard/distributor');
      }
    } catch (error) {
      console.error('Error adding product:', error);
      toast.error(error.response?.data?.message || 'Failed to add product');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading || !isAuthenticated || !isDistributor) {
    return (
      <div className="flex justify-center items-center min-h-[80vh]">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Add New Product | SwapCart</title>
        <meta name="description" content="Add a new product to your SwapCart inventory" />
      </Head>

      <motion.div 
        initial="hidden"
        animate="visible"
        variants={fadeIn}
        className="container mx-auto px-4 py-8"
      >
        <header className="mb-8 flex items-center gap-2 bg-slate-800/50 p-4 rounded-lg">
          <Link href="/dashboard/distributor" className="flex items-center text-indigo-400 hover:text-indigo-300 transition-colors">
            <FaArrowLeft className="mr-2" /> Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-white ml-4">Add New Product</h1>
        </header>

        <div className="bg-slate-800 shadow-lg rounded-xl p-6 mb-8 border border-slate-700">
          <div className="flex flex-col md:flex-row gap-4">
                  <button 
                    onClick={() => setActiveSection('basic')}
              className={`flex-1 rounded-lg py-3 font-medium transition-all ${
                      activeSection === 'basic' 
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-900/30' 
                  : 'bg-slate-700 hover:bg-slate-600 text-gray-300'
                    }`}
                  >
                    1. Basic Info
                  </button>
                  <button 
                    onClick={() => setActiveSection('pricing')}
              className={`flex-1 rounded-lg py-3 font-medium transition-all ${
                      activeSection === 'pricing' 
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-900/30' 
                  : 'bg-slate-700 hover:bg-slate-600 text-gray-300'
                    }`}
                  >
                    2. Pricing
                  </button>
                  <button 
                    onClick={() => setActiveSection('images')}
              className={`flex-1 rounded-lg py-3 font-medium transition-all ${
                      activeSection === 'images' 
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-900/30' 
                  : 'bg-slate-700 hover:bg-slate-600 text-gray-300'
                    }`}
                  >
                    3. Images
                  </button>
            </div>
          </div>

        <div className="bg-slate-800 shadow-lg rounded-xl p-6 border border-slate-700">
          <form onSubmit={handleSubmit}>
              <AnimatePresence mode="wait">
                {activeSection === 'basic' && (
                  <motion.div 
                  key="basic"
                  initial="hidden"
                  animate="visible"
                  exit="hidden"
                  variants={slideUp}
                >
                  <div className="mb-6">
                    <div className="flex items-center mb-4">
                      <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold mr-3">1</div>
                      <h2 className="text-xl text-white font-semibold">Basic Information</h2>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Product Name */}
                    <div className="md:col-span-2">
                        <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-1">
                        Product Name*
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                          className={`w-full px-4 py-2 rounded-md bg-slate-700 border ${
                            errors.name ? 'border-red-500 focus:ring-red-500/50' : 'border-slate-600 focus:border-indigo-500'
                          } text-white focus:ring-2 focus:ring-indigo-500/50 placeholder-gray-400 transition-all duration-300`}
                        placeholder="Enter product name"
                      />
                      {errors.name && (
                        <motion.p 
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                            className="mt-1 text-sm text-red-400 flex items-center"
                        >
                          <FaExclamationCircle className="mr-1" /> {errors.name}
                        </motion.p>
                      )}
                    </div>
                    
                    {/* Product Description */}
                    <div className="md:col-span-2">
                        <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-1">
                        Product Description*
                      </label>
                      <textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows="4"
                          className={`w-full px-4 py-2 rounded-md bg-slate-700 border ${
                            errors.description ? 'border-red-500 focus:ring-red-500/50' : 'border-slate-600 focus:border-indigo-500'
                          } text-white focus:ring-2 focus:ring-indigo-500/50 placeholder-gray-400 transition-all duration-300`}
                        placeholder="Describe your product in detail"
                      ></textarea>
                      {errors.description && (
                        <motion.p 
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                            className="mt-1 text-sm text-red-400 flex items-center"
                        >
                          <FaExclamationCircle className="mr-1" /> {errors.description}
                        </motion.p>
                      )}
                    </div>

                    <div className="md:col-span-2 mt-6 flex justify-between">
                      <div></div>
                      <button
                        type="button"
                        onClick={() => setActiveSection('pricing')}
                          className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-md text-white font-medium shadow-md hover:shadow-lg transform transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0"
                      >
                        Continue to Pricing
                      </button>
                      </div>
                    </div>
                    </div>
                  </motion.div>
                )}

                {activeSection === 'pricing' && (
                  <motion.div 
                  key="pricing"
                  initial="hidden"
                  animate="visible"
                  exit="hidden"
                  variants={slideUp}
                >
                  <div className="mb-6">
                    <div className="flex items-center mb-4">
                      <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold mr-3">2</div>
                      <h2 className="text-xl text-white font-semibold">Pricing & Inventory</h2>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Price */}
                    <div>
                        <label htmlFor="price" className="block text-sm font-medium text-gray-300 mb-1">
                        Price*
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <span className="text-gray-400">₹</span>
                        </div>
                        <input
                          type="text"
                          id="price"
                          name="price"
                          value={formData.price}
                          onChange={handleChange}
                            className={`w-full pl-7 pr-4 py-2 rounded-md bg-slate-700 border ${
                              errors.price ? 'border-red-500 focus:ring-red-500/50' : 'border-slate-600 focus:border-indigo-500'
                            } text-white focus:ring-2 focus:ring-indigo-500/50 placeholder-gray-400 transition-all duration-300`}
                          placeholder="0.00"
                        />
                      </div>
                      {errors.price && (
                        <motion.p 
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                            className="mt-1 text-sm text-red-400 flex items-center"
                        >
                          <FaExclamationCircle className="mr-1" /> {errors.price}
                        </motion.p>
                      )}
                        <p className="mt-1 text-xs text-gray-400">Set your product's selling price</p>
                    </div>
                    
                    {/* Original Price */}
                    <div>
                        <label htmlFor="originalPrice" className="block text-sm font-medium text-gray-300 mb-1">
                        Original Price (optional)
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <span className="text-gray-400">₹</span>
                        </div>
                        <input
                          type="text"
                          id="originalPrice"
                          name="originalPrice"
                          value={formData.originalPrice}
                          onChange={handleChange}
                            className={`w-full pl-7 pr-4 py-2 rounded-md bg-slate-700 border ${
                              errors.originalPrice ? 'border-red-500 focus:ring-red-500/50' : 'border-slate-600 focus:border-indigo-500'
                            } text-white focus:ring-2 focus:ring-indigo-500/50 placeholder-gray-400 transition-all duration-300`}
                          placeholder="0.00"
                        />
                      </div>
                      {errors.originalPrice && (
                        <motion.p 
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                            className="mt-1 text-sm text-red-400 flex items-center"
                        >
                          <FaExclamationCircle className="mr-1" /> {errors.originalPrice}
                        </motion.p>
                      )}
                        <p className="mt-1 text-xs text-gray-400">Set this if the product is on sale</p>
                    </div>
                    
                    {/* Stock Count */}
                    <div>
                        <label htmlFor="countInStock" className="block text-sm font-medium text-gray-300 mb-1">
                          Quantity in Stock*
                      </label>
                      <input
                        type="number"
                        id="countInStock"
                        name="countInStock"
                        value={formData.countInStock}
                        onChange={handleChange}
                          min="0"
                          className={`w-full px-4 py-2 rounded-md bg-slate-700 border ${
                            errors.countInStock ? 'border-red-500 focus:ring-red-500/50' : 'border-slate-600 focus:border-indigo-500'
                          } text-white focus:ring-2 focus:ring-indigo-500/50 placeholder-gray-400 transition-all duration-300`}
                        placeholder="0"
                      />
                      {errors.countInStock && (
                        <motion.p 
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                            className="mt-1 text-sm text-red-400 flex items-center"
                        >
                          <FaExclamationCircle className="mr-1" /> {errors.countInStock}
                        </motion.p>
                      )}
                    </div>
                    
                    {/* Category */}
                    <div>
                        <label htmlFor="category" className="block text-sm font-medium text-gray-300 mb-1">
                        Category*
                      </label>
                      <select
                        id="category"
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                          className={`w-full px-4 py-2 rounded-md bg-slate-700 border ${
                            errors.category ? 'border-red-500 focus:ring-red-500/50' : 'border-slate-600 focus:border-indigo-500'
                          } text-white focus:ring-2 focus:ring-indigo-500/50 transition-all duration-300`}
                        >
                          <option value="" className="bg-slate-700 text-gray-400">Select a category</option>
                          <option value="Electronics" className="bg-slate-700 text-white">Electronics</option>
                          <option value="Computers" className="bg-slate-700 text-white">Computers</option>
                          <option value="Photography" className="bg-slate-700 text-white">Photography</option>
                          <option value="Wearables" className="bg-slate-700 text-white">Wearables</option>
                          <option value="Books" className="bg-slate-700 text-white">Books</option>
                          <option value="Furniture" className="bg-slate-700 text-white">Furniture</option>
                      </select>
                      {errors.category && (
                        <motion.p 
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                            className="mt-1 text-sm text-red-400 flex items-center"
                        >
                          <FaExclamationCircle className="mr-1" /> {errors.category}
                        </motion.p>
                      )}
                    </div>
                    
                    {/* Brand */}
                    <div>
                        <label htmlFor="brand" className="block text-sm font-medium text-gray-300 mb-1">
                        Brand (optional)
                      </label>
                      <input
                        type="text"
                        id="brand"
                        name="brand"
                        value={formData.brand}
                        onChange={handleChange}
                          className="w-full px-4 py-2 rounded-md bg-slate-700 border border-slate-600 text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 placeholder-gray-400 transition-all duration-300"
                        placeholder="Enter brand name"
                      />
                    </div>

                    <div className="md:col-span-2 mt-6 flex justify-between">
                      <button
                        type="button"
                        onClick={() => setActiveSection('basic')}
                          className="px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-md text-white font-medium shadow-md transition-all duration-300"
                      >
                        Back to Basic Info
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveSection('images')}
                          className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-md text-white font-medium shadow-md hover:shadow-lg transform transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0"
                      >
                        Continue to Images
                      </button>
                      </div>
                    </div>
                    </div>
                  </motion.div>
                )}

                {activeSection === 'images' && (
                  <motion.div 
                  key="images"
                  initial="hidden"
                  animate="visible"
                  exit="hidden"
                  variants={slideUp}
                >
                  <div className="mb-6">
                    <div className="flex items-center mb-4">
                      <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold mr-3">3</div>
                      <h2 className="text-xl text-white font-semibold">Product Images</h2>
                    </div>
                    
                    {/* Image Upload Area */}
                      <div 
                      className={`mb-6 p-8 border-2 border-dashed rounded-lg text-center cursor-pointer transition-all duration-300 ${
                          isDraggingOver 
                          ? 'border-indigo-500 bg-indigo-900/20' 
                          : 'border-slate-600 bg-slate-700/20 hover:border-indigo-400 hover:bg-slate-700/30'
                        }`}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                      onClick={() => document.getElementById('image-upload').click()}
                      >
                        <input
                          type="file"
                        id="image-upload"
                          multiple
                          accept="image/*"
                        className="hidden"
                          onChange={handleImageUpload}
                      />
                      <FaImage className="mx-auto text-3xl mb-3 text-indigo-400" />
                      <p className="text-gray-300 mb-2">Drag and drop images here, or click to browse</p>
                      <p className="text-gray-400 text-sm">Supports JPG, PNG, WEBP • Max 5MB per image</p>
                      
                      {uploadProgress > 0 && (
                        <div className="mt-4 w-full max-w-md mx-auto">
                          <div className="h-1.5 w-full bg-slate-600 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"
                              style={{ width: `${uploadProgress}%` }}
                            ></div>
                          </div>
                          <p className="text-xs text-gray-400 mt-1">Uploading: {uploadProgress}%</p>
                        </div>
                      )}
                    </div>
                    
                    {/* Image URL Input */}
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Add Image by URL
                      </label>
                      <div className="flex">
                          <input
                          type="url"
                            value={imageUrl}
                            onChange={handleImageUrlChange}
                          className="flex-1 px-4 py-2 rounded-l-md bg-slate-700 border border-slate-600 text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 placeholder-gray-400 transition-all duration-300"
                            placeholder="https://example.com/image.jpg"
                          />
                        <button
                            type="button"
                            onClick={addImageUrl}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-r-md transition-colors flex items-center"
                          >
                          <FaLink className="mr-2" /> Add
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-gray-400">Enter a valid image URL and click Add</p>
                    </div>
                    
                    {/* Image Preview */}
                    <div>
                      <h3 className="text-md font-medium text-gray-300 mb-3">Images ({formData.images.length})</h3>
                      
                      {formData.images.length === 0 ? (
                        <div className="text-center py-6 bg-slate-800 rounded-lg border border-slate-700">
                          <p className="text-gray-400">No images added yet</p>
                          </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                            {formData.images.map((image, index) => (
                            <div 
                                key={index}
                              className="relative group rounded-lg overflow-hidden bg-slate-800 border border-slate-700 aspect-square"
                            >
                                  <img
                                    src={image}
                                    alt={`Product image ${index + 1}`}
                                className="w-full h-full object-cover"
                                    onError={(e) => {
                                      e.target.onerror = null;
                                  e.target.src = 'https://via.placeholder.com/150?text=Error';
                                }}
                              />
                              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                <button
                                  type="button"
                                  onClick={() => removeImage(index)}
                                  className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-full transition-colors"
                                >
                                  <FaTimes />
                                </button>
                              </div>
                            </div>
                            ))}
                          </div>
                      )}
                    </div>

                    <div className="mt-8 flex justify-between">
                      <button
                        type="button"
                        onClick={() => setActiveSection('pricing')}
                        className="px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-md text-white font-medium shadow-md transition-all duration-300"
                      >
                        Back to Pricing
                      </button>
                      <button
                        type="submit"
                        className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-md text-white font-medium shadow-md hover:shadow-lg transform transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 flex items-center"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <>
                            <div className="spinner-small mr-2"></div> Creating Product...
                          </>
                        ) : (
                          <>
                            <FaSave className="mr-2" /> Save Product
                          </>
                        )}
                      </button>
                    </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
          </form>
        </div>
      </motion.div>
    </>
  );
} 