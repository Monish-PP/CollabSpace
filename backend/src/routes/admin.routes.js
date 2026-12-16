const express = require('express');
const {
  getAllUsers,
  updateUserStatus,
  getAllPosts,
  deletePostByAdmin,
  deleteCommentByAdmin,
  getStatistics,
} = require('../controllers/admin.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireAdmin } = require('../middleware/admin.middleware');
const { validate, validateObjectId } = require('../middleware/validate.middleware');
const { updateUserStatusValidator } = require('../validators/admin.validator');

const router = express.Router();

router.use(authenticate, requireAdmin);

router.get('/users', getAllUsers);
router.patch('/users/:id/status', validateObjectId('id'), updateUserStatusValidator, validate, updateUserStatus);
router.get('/posts', getAllPosts);
router.delete('/posts/:id', validateObjectId('id'), deletePostByAdmin);
router.delete('/comments/:id', validateObjectId('id'), deleteCommentByAdmin);
router.get('/statistics', getStatistics);

module.exports = router;
