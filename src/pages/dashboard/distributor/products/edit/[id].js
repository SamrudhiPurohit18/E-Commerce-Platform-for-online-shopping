import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { FaSave, FaArrowLeft, FaTrash } from 'react-icons/fa';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

export default function EditProduct() {
  const { user, loading, isAuthenticated, isDistributor } = useAuth();
  const router = useRouter();
  const { id } = router.query;
  
  const [product, setProduct] = useState({
    name: '',
    description: '',
    price: '',
    originalPrice: '',
    category: '',
    brand: '',
    countInStock: '',
    images: []
  });
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  // Fetch product data
  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      
      try {
        setIsLoading(true);
        const { data } = await axios.get(`/api/products/${id}`);
        
        if (data.success) {
          setProduct(data.data);
        } else {
          setErrorMessage('Failed to load product');
          toast.error('Failed to load product');
        }
      } catch (error) {
        console.error('Error fetching product:', error);
        setErrorMessage('Error loading product');
        toast.error('Error loading product');
      } finally {
        setIsLoading(false);
      }
    };
    
    if (id) {
      fetchProduct();
    }
  }, [id]);
  
  // Update product data
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'price' || name === 'originalPrice' || name === 'countInStock') {
      setProduct({
        ...product,
        [name]: parseFloat(value) || value
      });
    } else {
      setProduct({
        ...product,
        [name]: value
      });
    }
  };
  
  // Save product changes
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated || !isDistributor) {
      toast.error('You must be logged in as a distributor to update products');
      return;
    }
    
    try {
      setIsSaving(true);
      
      const { data } = await axios.put(`/api/products/${id}`, product);
      
      if (data.success) {
        toast.success('Product updated successfully');
        router.push('/dashboard/distributor');
      } else {
        toast.error('Failed to update product');
      }
    } catch (error) {
      console.error('Error updating product:', error);
      toast.error('Error updating product');
    } finally {
      setIsSaving(false);
    }
  };
  
  // Delete product
  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      try {
        setIsDeleting(true);
        
        const { data } = await axios.delete(`/api/products/${id}`);
        
        if (data.success) {
          toast.success('Product deleted successfully');
          router.push('/dashboard/distributor');
        } else {
          toast.error('Failed to delete product');
        }
      } catch (error) {
        console.error('Error deleting product:', error);
        toast.error('Error deleting product');
      } finally {
        setIsDeleting(false);
      }
    }
  };
  
  // Add image URL
  const handleAddImage = () => {
    const imageUrl = prompt('Enter image URL:');
    if (imageUrl && imageUrl.trim() !== '') {
      setProduct({
        ...product,
        images: [...product.images, imageUrl.trim()]
      });
    }
  };
  
  // Remove image
  const handleRemoveImage = (index) => {
    const updatedImages = [...product.images];
    updatedImages.splice(index, 1);
    setProduct({
      ...product,
      images: updatedImages
    });
  };
  
  if (loading || isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[80vh]">
        <div className="spinner"></div>
      </div>
    );
  }
  
  if (!isAuthenticated || !isDistributor) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh]">
        <p className="text-xl mb-4">You must be logged in as a distributor to access this page.</p>
        <Link href="/login" className="btn btn-primary">
          Go to Login
        </Link>
      </div>
    );
  }
  
  if (errorMessage) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh]">
        <p className="text-xl text-red-500 mb-4">{errorMessage}</p>
        <Link href="/dashboard/distributor" className="btn btn-primary">
          Back to Dashboard
        </Link>
      </div>
    );
  }
  
  return (
    <>
      <Head>
        <title>Edit Product | SwapCart</title>
        <meta name="description" content="Edit your product details" />
      </Head>
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Edit Product</h1>
          <Link href="/dashboard/distributor" className="btn btn-outline flex items-center">
            <FaArrowLeft className="mr-2" /> Back to Dashboard
          </Link>
        </div>
        
        <form onSubmit={handleSubmit} className="bg-white shadow-md rounded-lg p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Product Name */}
            <div className="col-span-2">
              <label htmlFor="name" className="block text-sm font-medium mb-1">
                Product Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={product.name}
                onChange={handleChange}
                className="input w-full"
                placeholder="Enter product name"
              />
            </div>
            
            {/* Description */}
            <div className="col-span-2">
              <label htmlFor="description" className="block text-sm font-medium mb-1">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                required
                value={product.description}
                onChange={handleChange}
                rows={4}
                className="input w-full"
                placeholder="Enter product description"
              />
            </div>
            
            {/* Price */}
            <div>
              <label htmlFor="price" className="block text-sm font-medium mb-1">
                Price (₹)
              </label>
              <input
                id="price"
                name="price"
                type="number"
                step="0.01"
                min="0"
                required
                value={product.price}
                onChange={handleChange}
                className="input w-full"
                placeholder="0.00"
              />
            </div>
            
            {/* Original Price */}
            <div>
              <label htmlFor="originalPrice" className="block text-sm font-medium mb-1">
                Original Price (₹)
              </label>
              <input
                id="originalPrice"
                name="originalPrice"
                type="number"
                step="0.01"
                min="0"
                value={product.originalPrice || ''}
                onChange={handleChange}
                className="input w-full"
                placeholder="0.00"
              />
            </div>
            
            {/* Category */}
            <div>
              <label htmlFor="category" className="block text-sm font-medium mb-1">
                Category
              </label>
              <select
                id="category"
                name="category"
                required
                value={product.category}
                onChange={handleChange}
                className="input w-full"
              >
                <option value="" disabled>Select category</option>
                <option value="Electronics">Electronics</option>
                <option value="Computers">Computers</option>
                <option value="Photography">Photography</option>
                <option value="Wearables">Wearables</option>
                <option value="Books">Books</option>
                <option value="Furniture">Furniture</option>
              </select>
            </div>
            
            {/* Brand */}
            <div>
              <label htmlFor="brand" className="block text-sm font-medium mb-1">
                Brand
              </label>
              <input
                id="brand"
                name="brand"
                type="text"
                value={product.brand || ''}
                onChange={handleChange}
                className="input w-full"
                placeholder="Enter brand name"
              />
            </div>
            
            {/* Stock */}
            <div>
              <label htmlFor="countInStock" className="block text-sm font-medium mb-1">
                Stock Count
              </label>
              <input
                id="countInStock"
                name="countInStock"
                type="number"
                min="0"
                required
                value={product.countInStock}
                onChange={handleChange}
                className="input w-full"
                placeholder="0"
              />
            </div>
          </div>
          
          {/* Product Images */}
          <div className="mt-6">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium">
                Product Images
              </label>
              <button 
                type="button" 
                onClick={handleAddImage}
                className="text-primary text-sm hover:underline"
              >
                + Add Image URL
              </button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-3">
              {product.images && product.images.length > 0 ? (
                product.images.map((image, index) => (
                  <div key={index} className="relative">
                    <div className="h-40 bg-gray-100 rounded-md overflow-hidden">
                      <img 
                        src={image} 
                        alt={`Product image ${index + 1}`} 
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://via.placeholder.com/200x200?text=Image+Error';
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      aria-label="Remove image"
                    >
                      <FaTrash size={12} />
                    </button>
                  </div>
                ))
              ) : (
                <div className="col-span-full text-center py-8 border border-dashed rounded-md">
                  <p className="text-gray-500">No product images. Click "Add Image URL" to add images.</p>
                </div>
              )}
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="mt-8 flex justify-between">
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="btn btn-danger flex items-center"
            >
              {isDeleting ? (
                <>
                  <div className="spinner-small mr-2"></div> Deleting...
                </>
              ) : (
                <>
                  <FaTrash className="mr-2" /> Delete Product
                </>
              )}
            </button>
            
            <button
              type="submit"
              disabled={isSaving}
              className="btn btn-primary flex items-center"
            >
              {isSaving ? (
                <>
                  <div className="spinner-small mr-2"></div> Saving...
                </>
              ) : (
                <>
                  <FaSave className="mr-2" /> Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  );
} 