const express = require('express');
const { likePost, unlikePost, getLikeStatus } = require('../controllers/like.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validateObjectId } = require('../middleware/validate.middleware');

const router = express.Router();

router.post('/:id/like', authenticate, validateObjectId('id'), likePost);
router.delete('/:id/like', authenticate, validateObjectId('id'), unlikePost);
router.get('/:id/like-status', authenticate, validateObjectId('id'), getLikeStatus);

module.exports = router;
