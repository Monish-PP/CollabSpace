const mongoose = require('mongoose');
const { env } = require('./environment');

/**
 * Establishes a MongoDB connection via Mongoose.
 * @param {string} [uri] - Optional MongoDB URI override (useful in integration tests).
 * @returns {Promise<typeof mongoose>}
 */
const connectDB = async (uri = env.mongoUri) => {
  if (!uri) {
    throw new Error('MONGODB_URI is not configured. Provide a valid MongoDB connection string.');
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(uri);

  if (!env.isTest) {
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  }

  return conn;
};

/**
 * Gracefully closes the active Mongoose connection.
 * @returns {Promise<void>}
 */
const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
};

module.exports = {
  connectDB,
  disconnectDB,
};
