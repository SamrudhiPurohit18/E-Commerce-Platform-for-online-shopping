# SwapCart E-Commerce Platform

SwapCart is a feature-rich eCommerce platform that allows users to buy, sell, and exchange products.

## Tech Stack

- **Frontend**: Next.js with Tailwind CSS
- **Backend**: Next.js API routes
- **Database**: MongoDB (with Mongoose)
- **Authentication**: JWT-based auth with secure password hashing (bcrypt)
- **Image Upload**: Cloudinary
- **Payment Processing**: Stripe

## Features

- Authentication (Login/Registration)
- Product Listings and Management
- Product Search and Filtering
- Shopping Cart and Wishlist
- Checkout Flow with Payment Processing
- Admin Panel for Product Moderation

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account (required)

### Setting up MongoDB Atlas

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Create a new project
3. Build a new cluster (the free tier is sufficient to get started)
4. Once your cluster is created, click on "Connect"
5. Choose "Connect your application"
6. Select Node.js as your driver and copy the connection string
7. Replace the `<username>`, `<password>`, and `<dbname>` placeholders with your MongoDB Atlas username, password, and database name

### Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```
# MongoDB Atlas Connection (required)
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>?retryWrites=true&w=majority

# JWT Secret for Auth
JWT_SECRET=your_jwt_secret_should_be_secure_and_unique_at_least_32_characters

# Cloudinary Configuration (if using Cloudinary for image uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Stripe API Keys (if using Stripe for payments)
STRIPE_PUBLIC_KEY=your_stripe_public_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

# App Environment
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up your MongoDB Atlas connection in .env.local (required)
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Database Models

- **User**: User accounts and authentication
- **Product**: Product listings with details
- **Order**: Orders and payment information
- **Cart**: Shopping cart items
- **Wishlist**: User's wishlist items

## API Routes

- `/api/auth`: Authentication endpoints (register, login, logout)
- `/api/products`: Product management endpoints
- `/api/cart`: Shopping cart endpoints
- `/api/wishlist`: Wishlist endpoints
- `/api/orders`: Order processing endpoints
- `/api/admin`: Admin-only endpoints for moderation

## Deployment

- **Frontend**: Deploy to Vercel
- **Backend**: Deploy to Vercel (serverless functions)
- **Database**: MongoDB Atlas cloud hosting

## Contributing

Contributions are welcome! Please feel free to submit a pull request. 