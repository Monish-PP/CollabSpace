const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Bookmark = require('../models/Bookmark');
const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const { parsePagination, buildPaginationMeta } = require('../utils/pagination');
const { deletePostCascade } = require('./post.controller');
const { deleteCommentCascade } = require('./comment.controller');

// GET /api/admin/users
const getAllUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 20);
  const filter = {};

  if (req.query.role === 'user' || req.query.role === 'admin') {
    filter.role = req.query.role;
  }
  if (req.query.isActive === 'true' || req.query.isActive === 'false') {
    filter.isActive = req.query.isActive === 'true';
  }
  if (req.query.search) {
    const regex = new RegExp(req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ username: regex }, { fullName: regex }, { email: regex }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Users retrieved successfully',
    data: {
      users,
      pagination: buildPaginationMeta({ page, limit, total }),
    },
  });
});

// PATCH /api/admin/users/:id/status
const updateUserStatus = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    throw new AppError('Administrators cannot change their own active status', 400, 'SELF_ACTION_FORBIDDEN');
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { $set: { isActive: Boolean(req.body.isActive) } },
    { new: true }
  );

  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  return sendSuccess(res, {
    statusCode: 200,
    message: `User account ${user.isActive ? 'activated' : 'deactivated'} successfully`,
    data: { user },
  });
});

// GET /api/admin/posts
const getAllPosts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 20);

  const [posts, total] = await Promise.all([
    Post.find()
      .select('-likes')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('author', 'username fullName email role isActive'),
    Post.countDocuments(),
  ]);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Posts retrieved successfully',
    data: {
      posts,
      pagination: buildPaginationMeta({ page, limit, total }),
    },
  });
});

// DELETE /api/admin/posts/:id
const deletePostByAdmin = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
  }

  await deletePostCascade(post._id);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Post removed by administrator',
    data: {},
  });
});

// DELETE /api/admin/comments/:id
const deleteCommentByAdmin = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) {
    throw new AppError('Comment not found', 404, 'COMMENT_NOT_FOUND');
  }

  const deletedCount = await deleteCommentCascade(comment);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Comment removed by administrator',
    data: { deletedCount },
  });
});

// GET /api/admin/statistics
const getStatistics = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    activeUsers,
    totalPosts,
    totalComments,
    totalBookmarks,
    totalNotifications,
    recentPosts,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    Post.countDocuments(),
    Comment.countDocuments(),
    Bookmark.countDocuments(),
    Notification.countDocuments(),
    Post.find()
      .select('title likesCount commentsCount createdAt author')
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('author', 'username fullName'),
  ]);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Platform statistics retrieved successfully',
    data: {
      statistics: {
        users: {
          total: totalUsers,
          active: activeUsers,
          inactive: totalUsers - activeUsers,
        },
        posts: totalPosts,
        comments: totalComments,
        bookmarks: totalBookmarks,
        notifications: totalNotifications,
      },
      recentPosts,
    },
  });
});

module.exports = {
  getAllUsers,
  updateUserStatus,
  getAllPosts,
  deletePostByAdmin,
  deleteCommentByAdmin,
  getStatistics,
};
