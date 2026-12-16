/**
 * Sends a standardized JSON success response.
 * @param {import('express').Response} res
 * @param {Object} options
 * @param {number} [options.statusCode=200]
 * @param {string} [options.message='Request successful']
 * @param {*} [options.data=null]
 */
const sendSuccess = (res, { statusCode = 200, message = 'Request successful', data = null } = {}) => {
  const payload = {
    success: true,
    message,
  };

  if (data !== null && data !== undefined) {
    payload.data = data;
  }

  return res.status(statusCode).json(payload);
};

/**
 * Sends a standardized JSON error response.
 * @param {import('express').Response} res
 * @param {Object} options
 * @param {number} [options.statusCode=500]
 * @param {string} [options.message='Internal server error']
 * @param {string} [options.code='INTERNAL_ERROR']
 * @param {Array|Object|null} [options.details=null]
 */
const sendError = (
  res,
  { statusCode = 500, message = 'Internal server error', code = 'INTERNAL_ERROR', details = null } = {}
) => {
  const error = { code };
  if (details !== null && details !== undefined) {
    error.details = details;
  }

  return res.status(statusCode).json({
    success: false,
    message,
    error,
  });
};

module.exports = {
  sendSuccess,
  sendError,
};
