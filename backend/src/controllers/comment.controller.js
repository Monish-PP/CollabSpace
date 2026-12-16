const Comment = require('../models/Comment');
const Post = require('../models/Post');
const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const { createNotification } = require('./notification.controller');

const AUTHOR_FIELDS = 'username fullName profilePicture';

const buildCommentTree = (comments) => {
  const map = new Map();
  const roots = [];

  for (const comment of comments) {
    const item = comment.toObject ? comment.toObject() : { ...comment };
    item.replies = [];
    map.set(item._id.toString(), item);
  }

  for (const item of map.values()) {
    if (item.parentComment) {
      const parent = map.get(item.parentComment.toString());
      if (parent) {
        parent.replies.push(item);
        continue;
      }
    }
    roots.push(item);
  }

  return roots;
};

const deleteCommentCascade = async (comment) => {
  const postComments = await Comment.find({ post: comment.post }).select('_id parentComment').lean();

  const childrenMap = new Map();
  for (const item of postComments) {
    if (item.parentComment) {
      const parentKey = item.parentComment.toString();
      if (!childrenMap.has(parentKey)) childrenMap.set(parentKey, []);
      childrenMap.get(parentKey).push(item._id.toString());
    }
  }

  const idsToDelete = [];
  const queue = [comment._id.toString()];

  while (queue.length > 0) {
    const currentId = queue.shift();
    idsToDelete.push(currentId);
    const children = childrenMap.get(currentId) || [];
    queue.push(...children);
  }

  const deleteResult = await Comment.deleteMany({ _id: { $in: idsToDelete } });
  await Notification.deleteMany({ comment: { $in: idsToDelete } });

  const remainingCount = await Comment.countDocuments({ post: comment.post });
  await Post.findByIdAndUpdate(comment.post, { $set: { commentsCount: remainingCount } });

  return deleteResult.deletedCount;
};

// POST /api/posts/:postId/comments
const addComment = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.postId);
  if (!post) {
    throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
  }

  const comment = await Comment.create({
    post: post._id,
    author: req.user._id,
    content: req.body.content.trim(),
    parentComment: null,
  });

  await Promise.all([
    Post.findByIdAndUpdate(post._id, { $inc: { commentsCount: 1 } }),
    comment.populate('author', AUTHOR_FIELDS),
    createNotification({
      recipient: post.author,
      sender: req.user._id,
      type: 'POST_COMMENTED',
      post: post._id,
      comment: comment._id,
      message: `${req.user.username} commented on your post "${post.title}"`,
    }),
  ]);

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Comment added successfully',
    data: { comment },
  });
});

// GET /api/posts/:postId/comments
const getPostComments = asyncHandler(async (req, res) => {
  const postExists = await Post.exists({ _id: req.params.postId });
  if (!postExists) {
    throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
  }

  const comments = await Comment.find({ post: req.params.postId })
    .sort({ createdAt: 1 })
    .populate('author', AUTHOR_FIELDS);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Comments retrieved successfully',
    data: {
      comments: buildCommentTree(comments),
      total: comments.length,
    },
  });
});

// POST /api/comments/:id/replies
const replyToComment = asyncHandler(async (req, res) => {
  const parentComment = await Comment.findById(req.params.id);
  if (!parentComment) {
    throw new AppError('Parent comment not found', 404, 'COMMENT_NOT_FOUND');
  }

  const reply = await Comment.create({
    post: parentComment.post,
    author: req.user._id,
    content: req.body.content.trim(),
    parentComment: parentComment._id,
  });

  await Promise.all([
    Post.findByIdAndUpdate(parentComment.post, { $inc: { commentsCount: 1 } }),
    reply.populate('author', AUTHOR_FIELDS),
    createNotification({
      recipient: parentComment.author,
      sender: req.user._id,
      type: 'COMMENT_REPLIED',
      post: parentComment.post,
      comment: reply._id,
      message: `${req.user.username} replied to your comment`,
    }),
  ]);

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Reply added successfully',
    data: { reply },
  });
});

// PUT /api/comments/:id
const updateComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) {
    throw new AppError('Comment not found', 404, 'COMMENT_NOT_FOUND');
  }

  const isOwner = comment.author.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('You are not authorized to update this comment', 403, 'FORBIDDEN');
  }

  comment.content = req.body.content.trim();
  await comment.save();
  await comment.populate('author', AUTHOR_FIELDS);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Comment updated successfully',
    data: { comment },
  });
});

// DELETE /api/comments/:id
const deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) {
    throw new AppError('Comment not found', 404, 'COMMENT_NOT_FOUND');
  }

  const isOwner = comment.author.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('You are not authorized to delete this comment', 403, 'FORBIDDEN');
  }

  const deletedCount = await deleteCommentCascade(comment);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Comment deleted successfully',
    data: { deletedCount },
  });
});

module.exports = {
  addComment,
  getPostComments,
  replyToComment,
  updateComment,
  deleteComment,
  deleteCommentCascade,
};
