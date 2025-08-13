import { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { FaBoxOpen, FaPlus, FaArrowLeft } from 'react-icons/fa';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

// Sample product data
const sampleProducts = [
  {
    name: 'Premium Wireless Headphones',
    description: 'High-quality noise-cancelling wireless headphones with premium sound experience. Features include 30-hour battery life, comfortable over-ear design, and built-in microphone for calls.',
    price: 129.99,
    category: 'Electronics',
    brand: 'SoundWave',
    countInStock: 25,
    images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'],
  },
  {
    name: 'Smart Fitness Watch',
    description: 'Track your health and fitness with this advanced smartwatch. Features heart rate monitoring, sleep tracking, step counter, and water resistance up to 50m.',
    price: 89.99,
    category: 'Wearables',
    brand: 'FitTech',
    countInStock: 40,
    images: ['https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'],
  },
  {
    name: 'Portable Bluetooth Speaker',
    description: 'Compact, waterproof Bluetooth speaker with impressive sound quality. Perfect for outdoor adventures with 12-hour battery life and durable design.',
    price: 49.99,
    category: 'Electronics',
    brand: 'AudioMax',
    countInStock: 60,
    images: ['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'],
  },
  {
    name: 'Professional Camera Drone',
    description: 'Capture stunning aerial footage with this professional-grade drone. Features 4K camera, 30-minute flight time, and advanced stabilization technology.',
    price: 799.99,
    category: 'Photography',
    brand: 'SkyCapture',
    countInStock: 15,
    images: ['https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'],
  },
  {
    name: 'Ultra-Slim Laptop',
    description: 'Powerful and portable laptop featuring the latest processor, 16GB RAM, 512GB SSD, and 15-inch HD display in a sleek, lightweight design.',
    price: 1299.99,
    category: 'Computers',
    brand: 'TechPro',
    countInStock: 20,
    images: ['https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'],
  },
  // New Earphones Products
  {
    name: 'SoundWave X1 Wireless Earbuds',
    description: 'Premium wireless earbuds with active noise cancellation, 30-hour battery life, and waterproof design. Perfect for workouts and everyday use with crystal clear sound quality and deep bass response.',
    price: 129.99,
    originalPrice: 149.99,
    category: 'Electronics',
    brand: 'SoundWave',
    countInStock: 50,
    images: ['https://images.unsplash.com/photo-1608156639585-b3a032ef9689?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'],
  },
  {
    name: 'BassPro TWS Gaming Earphones',
    description: 'Low-latency wireless earphones specifically designed for mobile gaming. Features 60ms ultra-low latency, RGB lighting effects, and 18-hour battery life with fast charging capability.',
    price: 89.99,
    originalPrice: 109.99,
    category: 'Electronics',
    brand: 'BassPro',
    countInStock: 35,
    images: ['https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'],
  },
  {
    name: 'AudioSync Sport Earbuds',
    description: 'Sweat-resistant sport earbuds with secure ear hooks for intense workouts. Features 12-hour battery life, IPX7 waterproof rating, and built-in heart rate monitor for fitness tracking.',
    price: 79.99,
    originalPrice: 99.99,
    category: 'Electronics',
    brand: 'AudioSync',
    countInStock: 28,
    images: ['https://images.unsplash.com/photo-1628536993102-f51394ed4c46?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'],
  },
  {
    name: 'ClearSound Noise Cancelling Earphones',
    description: 'Premium noise cancelling earphones with transparency mode and ambient sound settings. Perfect for travelers and commuters with 24-hour battery life and comfortable memory foam tips.',
    price: 149.99,
    originalPrice: 179.99,
    category: 'Electronics',
    brand: 'ClearSound',
    countInStock: 15,
    images: ['https://images.unsplash.com/photo-1606220838315-056192d5e927?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'],
  },
  {
    name: 'BassBoost Budget Earphones',
    description: 'Affordable wired earphones with surprising sound quality. Features enhanced bass response, in-line microphone, and tangle-free cable. Perfect for everyday use on a budget.',
    price: 29.99,
    originalPrice: 39.99,
    category: 'Electronics',
    brand: 'BassBoost',
    countInStock: 100,
    images: ['https://images.unsplash.com/photo-1599669454699-248893623440?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'],
  }
];

export default function SampleProducts() {
  const { user, loading, isAuthenticated, isDistributor } = useAuth();
  const router = useRouter();
  const [isAdding, setIsAdding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [addedProducts, setAddedProducts] = useState([]);

  const addSampleProducts = async () => {
    if (!isAuthenticated || !isDistributor) {
      toast.error('You must be logged in as a distributor to add products');
      return;
    }

    setIsAdding(true);
    setProgress(0);
    setAddedProducts([]);

    try {
      for (let i = 0; i < sampleProducts.length; i++) {
        const product = {
          ...sampleProducts[i],
          distributor: user._id,
        };

        // Add a small delay to avoid overwhelming the server
        await new Promise(resolve => setTimeout(resolve, 500));

        const { data } = await axios.post('/api/products', product);
        
        if (data.success) {
          setAddedProducts(prev => [...prev, data.data]);
          toast.success(`Added: ${product.name}`);
        }

        // Update progress percentage
        setProgress(((i + 1) / sampleProducts.length) * 100);
      }

      toast.success('All sample products added successfully!');
    } catch (error) {
      console.error('Error adding sample products:', error);
      toast.error('Failed to add sample products');
    } finally {
      setIsAdding(false);
    }
  };

  if (loading) {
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

  return (
    <>
      <Head>
        <title>Add Sample Products | SwapCart</title>
        <meta name="description" content="Add sample products to your distributor account" />
      </Head>

      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Add Sample Products</h1>
          <Link href="/dashboard/distributor" className="btn btn-outline flex items-center">
            <FaArrowLeft className="mr-2" /> Back to Dashboard
          </Link>
        </div>

        <div className="bg-white shadow-md rounded-lg p-6 mb-8">
          <div className="flex flex-col items-center justify-center py-6">
            <FaBoxOpen className="text-5xl text-primary mb-4" />
            <h2 className="text-2xl font-semibold mb-2">Quick Start with Sample Products</h2>
            <p className="text-gray-600 text-center max-w-xl mb-6">
              Add a collection of sample products to your distributor account. This will create {sampleProducts.length} demo products to help you get started.
            </p>
            <button 
              onClick={addSampleProducts}
              disabled={isAdding}
              className="btn btn-primary flex items-center"
            >
              {isAdding ? (
                <>
                  <div className="spinner-small mr-2"></div> Adding Products...
                </>
              ) : (
                <>
                  <FaPlus className="mr-2" /> Add Sample Products
                </>
              )}
            </button>
          </div>

          {isAdding && (
            <div className="mt-6">
              <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary rounded-full" 
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <p className="text-center mt-2">Adding products: {Math.round(progress)}% complete</p>
            </div>
          )}

          {addedProducts.length > 0 && (
            <div className="mt-8">
              <h3 className="text-xl font-semibold mb-4">Added Products</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {addedProducts.map(product => (
                  <div key={product._id} className="border rounded-lg p-4">
                    <div className="h-40 w-full bg-gray-100 rounded-md mb-3 overflow-hidden">
                      {product.images && product.images[0] ? (
                        <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center">
                          <span className="text-gray-400">No image</span>
                        </div>
                      )}
                    </div>
                    <h4 className="font-semibold">{product.name}</h4>
                    <p className="text-primary font-medium">₹{product.price.toFixed(2)}</p>
                    <p className="text-sm text-gray-500 mt-1">Category: {product.category}</p>
                    <div className="mt-3">
                      <Link 
                        href={`/dashboard/distributor/products/edit/${product._id}`}
                        className="text-primary hover:underline text-sm"
                      >
                        Edit Product
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white shadow-md rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Sample Product List</h2>
          <p className="text-gray-600 mb-4">
            Here are the sample products that will be added to your account:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sampleProducts.map((product, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="h-40 w-full bg-gray-100 rounded-md mb-3 overflow-hidden">
                  {product.images && product.images[0] ? (
                    <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center">
                      <span className="text-gray-400">No image</span>
                    </div>
                  )}
                </div>
                <h4 className="font-semibold">{product.name}</h4>
                <p className="text-primary font-medium">₹{product.price.toFixed(2)}</p>
                <p className="text-sm text-gray-500 mt-1">{product.category} | {product.brand}</p>
                <p className="text-sm text-gray-500">Stock: {product.countInStock} units</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
} 