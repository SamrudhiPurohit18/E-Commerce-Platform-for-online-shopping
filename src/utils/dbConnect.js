import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

// Optional MongoDB connection - allows the app to run even without MongoDB configured
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!MONGODB_URI) {
    console.error('MongoDB URI not found. Please configure MONGODB_URI in your environment variables.');
    throw new Error('MongoDB URI not configured');
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts)
      .then((mongoose) => {
        console.log('Connected to MongoDB');
        return mongoose;
      })
      .catch((err) => {
        console.error('MongoDB connection error:', err);
        throw err;
      });
  }
  
  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    console.error('Error establishing MongoDB connection:', error);
    throw error;
  }
}

export default dbConnect; 