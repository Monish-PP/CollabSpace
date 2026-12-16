const jwt = require('jsonwebtoken');
const User = require('../models/User');
const TokenBlacklist = require('../models/TokenBlacklist');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { env } = require('../config/environment');

const getBearerToken = (header) => {
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
};

const loadUserFromToken = async (token) => {
  const decoded = jwt.verify(token, env.jwtSecret);

  if (decoded.jti && (await TokenBlacklist.exists({ jti: decoded.jti }))) {
    throw new AppError('Authentication token has been invalidated', 401, 'TOKEN_REVOKED');
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new AppError('Authenticated user no longer exists', 401, 'UNAUTHORIZED');
  }
  if (!user.isActive) {
    throw new AppError('Your account has been deactivated', 403, 'ACCOUNT_DEACTIVATED');
  }

  return { user, decoded };
};

const authenticate = asyncHandler(async (req, res, next) => {
  const token = getBearerToken(req.headers.authorization);
  if (!token) {
    throw new AppError('Authentication token is required', 401, 'UNAUTHORIZED');
  }

  const { user, decoded } = await loadUserFromToken(token);
  req.user = user;
  req.auth = decoded;
  next();
});

const optionalAuthenticate = asyncHandler(async (req, res, next) => {
  const token = getBearerToken(req.headers.authorization);
  if (!token) {
    req.user = null;
    return next();
  }

  const { user, decoded } = await loadUserFromToken(token);
  req.user = user;
  req.auth = decoded;
  return next();
});

module.exports = { authenticate, optionalAuthenticate };
