import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a product name'],
      trim: true,
      maxlength: [100, 'Product name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Please provide a product description'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Please provide a product price'],
      min: [0, 'Price must be positive'],
    },
    originalPrice: {
      type: Number,
      min: [0, 'Original price must be positive'],
    },
    category: {
      type: String,
      required: [true, 'Please provide a product category'],
      trim: true,
    },
    brand: {
      type: String,
      trim: true,
    },
    countInStock: {
      type: Number,
      required: [true, 'Please provide product stock count'],
      min: [0, 'Stock count must be non-negative'],
      default: 0,
    },
    rating: {
      type: Number,
      default: 0,
      min: [0, 'Rating must be at least 0'],
      max: [5, 'Rating cannot exceed 5'],
    },
    numReviews: {
      type: Number,
      default: 0,
      min: [0, 'Number of reviews must be non-negative'],
    },
    images: [String],
    reviews: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        name: {
          type: String,
          required: true,
        },
        rating: {
          type: Number,
          required: true,
          min: 1,
          max: 5,
        },
        comment: {
          type: String,
          required: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    viewHistory: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
        sessionId: String
      }
    ],
    viewCount: {
      type: Number,
      default: 0
    },
    distributor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    sku: {
      type: String,
      unique: true,
      sparse: true, // Allows null/undefined values
    },
  },
  { timestamps: true }
);

// Create a text index for search functionality
ProductSchema.index({ 
  name: 'text', 
  description: 'text', 
  brand: 'text', 
  category: 'text',
  sku: 'text' 
}, { 
  weights: {
    name: 10,      // Highest priority
    sku: 8,         // High priority for exact SKU matches
    brand: 5,       // Medium priority
    category: 4,    // Medium priority
    description: 2  // Lowest priority
  },
  name: "product_text_index"
});

// Virtual for generating the SKU if not provided
ProductSchema.pre('save', async function (next) {
  if (!this.sku) {
    // Generate a SKU based on category prefix and product ID
    const prefix = this.category.substring(0, 3).toUpperCase();
    const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    this.sku = `${prefix}-${randomNum}`;
  }
  next();
});

// Prevent model from being created multiple times during hot reloads
export default mongoose.models.Product || mongoose.model('Product', ProductSchema); 