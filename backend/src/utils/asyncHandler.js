/**
 * Wraps an async Express route/middleware handler so rejected promises
 * are forwarded to Express centralized error handling.
 * @param {Function} fn
 * @returns {Function}
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
