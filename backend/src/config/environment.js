const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from backend/.env if present
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const parseClientOrigins = (raw) => {
  if (!raw || !raw.trim()) {
    return ['http://localhost:3000', 'http://localhost:5173'];
  }
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const nodeEnv = process.env.NODE_ENV || 'development';

const env = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigins: parseClientOrigins(process.env.CLIENT_URL),
  nodeEnv,
  isProduction: nodeEnv === 'production',
  isDevelopment: nodeEnv === 'development',
  isTest: nodeEnv === 'test',
};

/**
 * Ensures required runtime environment variables are configured before starting the server.
 * Throws a descriptive error listing missing variables without falling back to insecure defaults.
 */
const validateEnv = () => {
  const missing = [];

  if (!env.mongoUri) {
    missing.push('MONGODB_URI');
  }
  if (!env.jwtSecret) {
    missing.push('JWT_SECRET');
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(', ')}. ` +
        'Copy backend/.env.example to backend/.env and set valid values before starting the server.'
    );
  }
};

module.exports = {
  env,
  validateEnv,
};
