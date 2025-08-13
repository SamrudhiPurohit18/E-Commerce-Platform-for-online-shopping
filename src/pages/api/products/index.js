import dbConnect from '@/utils/dbConnect';
import Product from '@/models/Product';
import { isAuthenticated } from '@/middleware/auth';

export default async function handler(req, res) {
  await dbConnect();

  switch (req.method) {
    case 'GET':
      await getProducts(req, res);
      break;
    case 'POST':
      await isAuthenticated(req, res, createProduct);
      break;
    default:
      res.status(405).json({ success: false, message: 'Method not allowed' });
  }
}

// Get all products - public
async function getProducts(req, res) {
  try {
    const { category, search, sort, limit = 10, page = 1 } = req.query;
    const queryObj = {};

    // Filter by category if provided
    if (category) {
      queryObj.category = category;
    }

    // Enhanced search functionality
    if (search) {
      // Use $text search with $search for full-text search capabilities if the text index exists
      // But also supplement with regex queries for partial matches
      const searchRegex = new RegExp(search, 'i');
      queryObj.$or = [
        { name: searchRegex },
        { description: searchRegex },
        { brand: searchRegex },
        { category: searchRegex },
        { sku: searchRegex }
      ];
      
      // If there's a text index, also use it for better relevance scoring
      // This combines the power of text indexes with the flexibility of regex
      try {
        const textSearchResults = await Product.find({ $text: { $search: search } })
          .limit(parseInt(limit))
          .lean();
        
        if (textSearchResults.length > 0) {
          // If text search found results, prioritize those IDs in our query
          const textResultIds = textSearchResults.map(p => p._id);
          queryObj.$or.push({ _id: { $in: textResultIds } });
        }
      } catch (err) {
        console.log('Text search error (continuing with regex):', err.message);
      }
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Sorting
    let sortOption = { createdAt: -1 }; // Default sort by newest
    if (sort === 'price-asc') {
      sortOption = { price: 1 };
    } else if (sort === 'price-desc') {
      sortOption = { price: -1 };
    } else if (sort === 'rating') {
      sortOption = { rating: -1 };
    }

    const products = await Product.find(queryObj)
      .sort(sortOption)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const totalProducts = await Product.countDocuments(queryObj);
    const totalPages = Math.ceil(totalProducts / parseInt(limit));

    res.status(200).json({
      success: true,
      data: products,
      pagination: {
        totalProducts,
        totalPages,
        currentPage: parseInt(page),
        perPage: parseInt(limit),
      },
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}

// Create a new product - protected
async function createProduct(req, res) {
  try {
    const { user } = req;
    
    // Ensure user is a distributor
    if (user.role !== 'distributor') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Distributor account required.',
      });
    }
    
    // Add distributor ID to product data
    const productData = {
      ...req.body,
      distributor: user._id,
    };
    
    const product = await Product.create(productData);
    
    res.status(201).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
} 