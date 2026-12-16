const AppError = require('../utils/AppError');

/**
 * Restricts route access to authenticated users with role === 'admin'.
 * Must be placed after `authenticate`.
 */
const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
  }

  if (req.user.role !== 'admin') {
    return next(new AppError('Administrator privileges required', 403, 'FORBIDDEN'));
  }

  return next();
};

module.exports = {
  requireAdmin,
};
