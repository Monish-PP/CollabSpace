const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

/**
 * Checks express-validator results and forwards a 422 AppError if any validation failed.
 */
const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const details = result.array({ onlyFirstError: true }).map((error) => ({
    field: error.path || error.param,
    message: error.msg,
  }));

  return next(new AppError('Validation failed', 422, 'VALIDATION_ERROR', details));
};

/**
 * Middleware factory to reject invalid MongoDB ObjectId route parameters with 400.
 * @param {...string} paramNames
 * @returns {Function}
 */
const validateObjectId = (...paramNames) => (req, res, next) => {
  const targets = paramNames.length > 0 ? paramNames : ['id'];

  for (const name of targets) {
    const value = req.params[name];
    if (value !== undefined && !mongoose.Types.ObjectId.isValid(value)) {
      return next(new AppError(`Invalid MongoDB ID for parameter '${name}'`, 400, 'INVALID_ID'));
    }
  }

  return next();
};

module.exports = {
  validate,
  validateObjectId,
};
