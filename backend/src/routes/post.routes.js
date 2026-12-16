const express = require('express');
const {
  createPost,
  getPosts,
  getTrendingPosts,
  getUserPosts,
  getPostById,
  updatePost,
  deletePost,
} = require('../controllers/post.controller');
const { addComment, getPostComments } = require('../controllers/comment.controller');
const { authenticate, optionalAuthenticate } = require('../middleware/auth.middleware');
const { validate, validateObjectId } = require('../middleware/validate.middleware');
const { createPostValidator, updatePostValidator } = require('../validators/post.validator');
const { commentValidator } = require('../validators/comment.validator');

const router = express.Router();

router.get('/trending', optionalAuthenticate, getTrendingPosts);
router.get('/user/:userId', validateObjectId('userId'), optionalAuthenticate, getUserPosts);

router.post('/', authenticate, createPostValidator, validate, createPost);
router.get('/', optionalAuthenticate, getPosts);
router.get('/:id', validateObjectId('id'), optionalAuthenticate, getPostById);
router.put('/:id', authenticate, validateObjectId('id'), updatePostValidator, validate, updatePost);
router.delete('/:id', authenticate, validateObjectId('id'), deletePost);

// Post comments
router.post('/:postId/comments', authenticate, validateObjectId('postId'), commentValidator, validate, addComment);
router.get('/:postId/comments', validateObjectId('postId'), getPostComments);

module.exports = router;
