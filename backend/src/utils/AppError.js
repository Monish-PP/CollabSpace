/**
 * Operational application error carrying HTTP status code and machine-readable error code.
 */
class AppError extends Error {
  /**
   * @param {string} message - Human-readable error summary.
   * @param {number} [statusCode=500] - HTTP status code.
   * @param {string} [code='INTERNAL_ERROR'] - Stable error code for API clients.
   * @param {Array|Object|null} [details=null] - Optional structured error details (e.g., validation errors).
   */
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
