const { body } = require('express-validator');

const updateUserStatusValidator = [
  body('isActive')
    .exists({ values: 'null' })
    .withMessage('isActive is required')
    .isBoolean()
    .withMessage('isActive must be a boolean'),
];

module.exports = {
  updateUserStatusValidator,
};
