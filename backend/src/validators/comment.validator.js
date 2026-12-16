const { body } = require('express-validator');

const commentValidator = [
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Comment content is required')
    .isLength({ max: 5000 })
    .withMessage('Comment cannot exceed 5000 characters'),
];

module.exports = {
  commentValidator,
};
