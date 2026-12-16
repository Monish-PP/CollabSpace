const express = require('express');
const { replyToComment, updateComment, deleteComment } = require('../controllers/comment.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate, validateObjectId } = require('../middleware/validate.middleware');
const { commentValidator } = require('../validators/comment.validator');

const router = express.Router();

router.post('/:id/replies', authenticate, validateObjectId('id'), commentValidator, validate, replyToComment);
router.put('/:id', authenticate, validateObjectId('id'), commentValidator, validate, updateComment);
router.delete('/:id', authenticate, validateObjectId('id'), deleteComment);

module.exports = router;
