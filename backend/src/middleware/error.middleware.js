const AppError = require('../utils/AppError');
const { sendError } = require('../utils/apiResponse');
const { env } = require('../config/environment');

/**
 * Handles requests that do not match any defined route.
 */
const notFoundHandler = (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, 'ROUTE_NOT_FOUND'));
};

/**
 * Normalizes known framework/database errors into safe, consistent AppError responses.
 * @param {Error} err
 * @returns {{ statusCode: number, message: string, code: string, details: any }}
 */
const normalizeError = (err) => {
  if (err instanceof AppError) {
    return {
      statusCode: err.statusCode,
      message: err.message,
      code: err.code,
      details: err.details,
    };
  }

  // Malformed JSON request body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return {
      statusCode: 400,
      message: 'Malformed JSON payload',
      code: 'INVALID_JSON',
      details: null,
    };
  }

  // Mongoose invalid ObjectId / type cast error
  if (err.name === 'CastError') {
    return {
      statusCode: 400,
      message: `Invalid value for parameter '${err.path}'`,
      code: 'INVALID_ID',
      details: null,
    };
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors || {}).map((item) => ({
      field: item.path,
      message: item.message,
    }));
    return {
      statusCode: 422,
      message: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details,
    };
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    const fields = Object.keys(err.keyPattern || err.keyValue || {});
    const fieldLabel = fields.length > 0 ? fields.join(', ') : 'resource';
    return {
      statusCode: 409,
      message: `Duplicate value for ${fieldLabel}`,
      code: 'DUPLICATE_RESOURCE',
      details: fields.map((field) => ({ field, message: `${field} already exists` })),
    };
  }

  // JWT verification errors
  if (err.name === 'JsonWebTokenError') {
    return {
      statusCode: 401,
      message: 'Invalid authentication token',
      code: 'INVALID_TOKEN',
      details: null,
    };
  }

  if (err.name === 'TokenExpiredError') {
    return {
      statusCode: 401,
      message: 'Authentication token has expired',
      code: 'TOKEN_EXPIRED',
      details: null,
    };
  }

  return {
    statusCode: err.statusCode && err.statusCode >= 400 ? err.statusCode : 500,
    message: err.statusCode && err.statusCode < 500 ? err.message : 'Internal server error',
    code: err.code || 'INTERNAL_ERROR',
    details: null,
  };
};

/**
 * Centralized Express error-handling middleware.
 * Never exposes stack traces, secrets, or database internals to API clients.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const normalized = normalizeError(err);

  if (normalized.statusCode >= 500 && !env.isTest) {
    console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err);
  }

  return sendError(res, normalized);
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
