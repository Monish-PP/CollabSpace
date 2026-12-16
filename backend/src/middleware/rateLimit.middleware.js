const rateLimit = require('express-rate-limit');
const { env } = require('../config/environment');

const createRateLimitHandler = (message) => (req, res) => {
  res.status(429).json({
    success: false,
    message,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
    },
  });
};

/**
 * Strict rate limiter for authentication endpoints (register, login, etc.).
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.isProduction ? 20 : 100,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.isTest,
  handler: createRateLimitHandler('Too many authentication attempts. Please try again later.'),
});

/**
 * General API rate limiter applied across /api routes.
 */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.isProduction ? 300 : 1000,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.isTest,
  handler: createRateLimitHandler('Too many requests. Please slow down and try again later.'),
});

module.exports = {
  authLimiter,
  apiLimiter,
};
