const Bookmark = require('../models/Bookmark');
const Post = require('../models/Post');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const { parsePagination, buildPaginationMeta } = require('../utils/pagination');

// POST /api/posts/:id/bookmark
const addBookmark = asyncHandler(async (req, res) => {
  const postExists = await Post.exists({ _id: req.params.id });
  if (!postExists) {
    throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
  }

  const existing = await Bookmark.exists({ user: req.user._id, post: req.params.id });
  if (existing) {
    throw new AppError('Post is already bookmarked', 409, 'ALREADY_BOOKMARKED');
  }

  const bookmark = await Bookmark.create({
    user: req.user._id,
    post: req.params.id,
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Post bookmarked successfully',
    data: { bookmark },
  });
});

// DELETE /api/posts/:id/bookmark
const removeBookmark = asyncHandler(async (req, res) => {
  const deleted = await Bookmark.findOneAndDelete({
    user: req.user._id,
    post: req.params.id,
  });

  if (!deleted) {
    throw new AppError('Bookmark not found', 404, 'BOOKMARK_NOT_FOUND');
  }

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Bookmark removed successfully',
    data: {},
  });
});

// GET /api/users/me/bookmarks
const getMyBookmarks = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 10);
  const filter = { user: req.user._id };

  const [bookmarks, total] = await Promise.all([
    Bookmark.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({
        path: 'post',
        select: '-likes',
        populate: { path: 'author', select: 'username fullName profilePicture' },
      }),
    Bookmark.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Bookmarks retrieved successfully',
    data: {
      bookmarks: bookmarks.filter((b) => b.post !== null),
      pagination: buildPaginationMeta({ page, limit, total }),
    },
  });
});

module.exports = {
  addBookmark,
  removeBookmark,
  getMyBookmarks,
};
