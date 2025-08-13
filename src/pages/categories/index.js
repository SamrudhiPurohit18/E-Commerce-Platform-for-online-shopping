import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { FaBookOpen, FaLaptop, FaCamera, FaChair, FaMicrochip, FaRegClock } from 'react-icons/fa';
import axios from 'axios';
import { toast } from 'react-hot-toast';

// Category icons mapping
const categoryIcons = {
  books: <FaBookOpen className="text-4xl mb-4 text-primary" />,
  computers: <FaLaptop className="text-4xl mb-4 text-primary" />,
  electronics: <FaMicrochip className="text-4xl mb-4 text-primary" />,
  photography: <FaCamera className="text-4xl mb-4 text-primary" />,
  furniture: <FaChair className="text-4xl mb-4 text-primary" />,
  wearables: <FaRegClock className="text-4xl mb-4 text-primary" />
};

// Default categories if API fails
const defaultCategories = [
  { id: 'books', name: 'Books' },
  { id: 'electronics', name: 'Electronics' },
  { id: 'wearables', name: 'Wearables' },
  { id: 'computers', name: 'Computers' },
  { id: 'photography', name: 'Photography' },
  { id: 'furniture', name: 'Furniture' }
];

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryCounts, setCategoryCounts] = useState({});

  // Fetch categories and product counts
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        
        // Get all products to extract categories and count
        const { data } = await axios.get('/api/products');
        
        if (data.success) {
          // Extract unique categories and count products in each
          const counts = {};
          data.data.forEach(product => {
            if (product.category) {
              counts[product.category] = (counts[product.category] || 0) + 1;
            }
          });
          
          setCategoryCounts(counts);
          
          // Create categories array from the unique categories found
          const uniqueCategories = Object.keys(counts).map(category => ({
            id: category.toLowerCase(),
            name: category
          }));
          
          setCategories(uniqueCategories.length > 0 ? uniqueCategories : defaultCategories);
        } else {
          setCategories(defaultCategories);
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
        setCategories(defaultCategories);
        toast.error('Error loading categories');
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <>
      <Head>
        <title>Browse Categories | SwapCart</title>
        <meta name="description" content="Browse all product categories on SwapCart" />
      </Head>

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 text-center">Browse Categories</h1>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="spinner"></div>
            <p className="ml-3">Loading categories...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/categories/${category.id}`}
                className="bg-white rounded-lg shadow-md p-8 text-center hover:shadow-lg transition-shadow transform hover:-translate-y-1 duration-300"
              >
                {categoryIcons[category.id.toLowerCase()] || 
                  <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-primary text-2xl font-bold">{category.name.charAt(0)}</span>
                  </div>
                }
                <h2 className="text-xl font-bold mb-2">{category.name}</h2>
                <p className="text-gray-600">
                  {categoryCounts[category.name] ? `${categoryCounts[category.name]} products` : 'Browse products'}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
} 