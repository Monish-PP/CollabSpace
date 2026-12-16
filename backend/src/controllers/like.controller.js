const Post = require('../models/Post');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const { createNotification } = require('./notification.controller');

// POST /api/posts/:id/like
const likePost = asyncHandler(async (req, res) => {
  const updated = await Post.findOneAndUpdate(
    { _id: req.params.id, likes: { $ne: req.user._id } },
    { $addToSet: { likes: req.user._id }, $inc: { likesCount: 1 } },
    { new: true }
  );

  if (!updated) {
    const exists = await Post.exists({ _id: req.params.id });
    if (!exists) {
      throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
    }
    throw new AppError('You have already liked this post', 409, 'ALREADY_LIKED');
  }

  await createNotification({
    recipient: updated.author,
    sender: req.user._id,
    type: 'POST_LIKED',
    post: updated._id,
    message: `${req.user.username} liked your post "${updated.title}"`,
  });

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Post liked successfully',
    data: { liked: true, likesCount: updated.likesCount },
  });
});

// DELETE /api/posts/:id/like
const unlikePost = asyncHandler(async (req, res) => {
  const updated = await Post.findOneAndUpdate(
    { _id: req.params.id, likes: req.user._id },
    { $pull: { likes: req.user._id }, $inc: { likesCount: -1 } },
    { new: true }
  );

  if (!updated) {
    const exists = await Post.exists({ _id: req.params.id });
    if (!exists) {
      throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
    }
    throw new AppError('You have not liked this post yet', 400, 'NOT_LIKED');
  }

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Post unliked successfully',
    data: { liked: false, likesCount: updated.likesCount },
  });
});

// GET /api/posts/:id/like-status
const getLikeStatus = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id).select('likes likesCount');
  if (!post) {
    throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
  }

  const liked = post.likes.some((userId) => userId.equals(req.user._id));

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Like status retrieved successfully',
    data: { liked, likesCount: post.likesCount },
  });
});

module.exports = {
  likePost,
  unlikePost,
  getLikeStatus,
};
