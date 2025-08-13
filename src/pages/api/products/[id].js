import dbConnect from '@/utils/dbConnect';
import Product from '@/models/Product';
import { isAuthenticated } from '@/middleware/auth';

export default async function handler(req, res) {
  await dbConnect();
  const { id } = req.query;

  switch (req.method) {
    case 'GET':
      await getProduct(req, res, id);
      break;
    case 'PUT':
      await isAuthenticated(req, res, (req, res) => updateProduct(req, res, id));
      break;
    case 'DELETE':
      await isAuthenticated(req, res, (req, res) => deleteProduct(req, res, id));
      break;
    default:
      res.status(405).json({ success: false, message: 'Method not allowed' });
  }
}

// Get a single product by ID
async function getProduct(req, res, id) {
  try {
    const product = await Product.findById(id)
      .populate('distributor', 'name email businessName isVerifiedDistributor')
      .lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}

// Update a product
async function updateProduct(req, res, id) {
  try {
    const { user } = req;
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Check if user is the distributor of this product or an admin
    if (product.distributor.toString() !== user._id.toString() && user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this product',
      });
    }

    // Update the product
    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { ...req.body },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: updatedProduct,
    });
  } catch (error) {
    console.error('Error updating product:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errorMessages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: errorMessages,
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
}

// Delete a product
async function deleteProduct(req, res, id) {
  try {
    const { user } = req;
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Check if user is the distributor of this product or an admin
    if (product.distributor.toString() !== user._id.toString() && user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this product',
      });
    }

    await Product.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
} 