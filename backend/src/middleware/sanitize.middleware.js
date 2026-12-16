/**
 * Recursively strips MongoDB operator keys (starting with '$' or containing '.')
 * from user-supplied objects in place to mitigate NoSQL injection attacks.
 * @param {*} value
 */
const sanitizeValue = (value) => {
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      sanitizeValue(value[i]);
    }
    return value;
  }

  if (value && typeof value === 'object' && !(value instanceof Date)) {
    for (const key of Object.keys(value)) {
      if (key.startsWith('$') || key.includes('.')) {
        delete value[key];
      } else {
        sanitizeValue(value[key]);
      }
    }
  }

  return value;
};

/**
 * Express middleware that sanitizes req.body, req.query, and req.params against NoSQL operators.
 */
const sanitizeInput = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    sanitizeValue(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    sanitizeValue(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    sanitizeValue(req.params);
  }
  next();
};

module.exports = {
  sanitizeInput,
  sanitizeValue,
};
