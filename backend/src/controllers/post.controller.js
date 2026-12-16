const mongoose = require('mongoose');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Bookmark = require('../models/Bookmark');
const Notification = require('../models/Notification');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const { parsePagination, buildPaginationMeta } = require('../utils/pagination');

const AUTHOR_FIELDS = 'username fullName profilePicture';

const parseTagsInput = (tags) => {
  if (Array.isArray(tags)) return tags;
  if (typeof tags === 'string') {
    return tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return [];
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const formatPostForUser = (postDoc, currentUser, bookmarkedPostIds = new Set()) => {
  const obj = postDoc.toObject ? postDoc.toObject() : { ...postDoc };
  const userId = currentUser ? currentUser._id.toString() : null;
  const likes = Array.isArray(obj.likes) ? obj.likes : [];

  obj.isLiked = userId ? likes.some((id) => id.toString() === userId) : false;
  obj.isBookmarked = userId ? bookmarkedPostIds.has(obj._id.toString()) : false;
  delete obj.likes;
  return obj;
};

const deletePostCascade = async (postId) => {
  await Promise.all([
    Post.findByIdAndDelete(postId),
    Comment.deleteMany({ post: postId }),
    Bookmark.deleteMany({ post: postId }),
    Notification.deleteMany({ post: postId }),
  ]);
};

// POST /api/posts
const createPost = asyncHandler(async (req, res) => {
  const { title, content, tags, category } = req.body;

  const post = await Post.create({
    title: title.trim(),
    content: content.trim(),
    author: req.user._id,
    category: category ? String(category).trim().toLowerCase() : 'general',
    tags: parseTagsInput(tags),
  });

  await post.populate('author', AUTHOR_FIELDS);

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Post created successfully',
    data: { post: formatPostForUser(post, req.user) },
  });
});

// GET /api/posts
const getPosts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 10);
  const filter = {};

  const searchTerm = (req.query.search || req.query.q || '').trim();
  if (searchTerm) {
    const regex = new RegExp(escapeRegex(searchTerm), 'i');
    filter.$or = [{ title: regex }, { content: regex }, { tags: regex }];
  }

  const rawTags = req.query.tags || req.query.tag;
  if (rawTags) {
    const tagList = parseTagsInput(rawTags).map((t) => t.toLowerCase());
    if (tagList.length > 0) {
      filter.tags = { $in: tagList };
    }
  }

  if (req.query.category && req.query.category !== 'all') {
    filter.category = String(req.query.category).trim().toLowerCase();
  }

  if (req.query.author) {
    if (!mongoose.Types.ObjectId.isValid(req.query.author)) {
      throw new AppError('Invalid author ID filter', 400, 'INVALID_ID');
    }
    filter.author = req.query.author;
  }

  let sortOption = { createdAt: -1 };
  if (req.query.sort === 'popular' || req.query.sort === 'trending') {
    sortOption = { likesCount: -1, commentsCount: -1, createdAt: -1 };
  } else if (req.query.sort === 'oldest') {
    sortOption = { createdAt: 1 };
  }

  const [posts, total] = await Promise.all([
    Post.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .populate('author', AUTHOR_FIELDS),
    Post.countDocuments(filter),
  ]);

  let bookmarkedIds = new Set();
  if (req.user && posts.length > 0) {
    const bookmarks = await Bookmark.find({
      user: req.user._id,
      post: { $in: posts.map((p) => p._id) },
    })
      .select('post')
      .lean();
    bookmarkedIds = new Set(bookmarks.map((b) => b.post.toString()));
  }

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Posts retrieved successfully',
    data: {
      posts: posts.map((post) => formatPostForUser(post, req.user, bookmarkedIds)),
      pagination: buildPaginationMeta({ page, limit, total }),
    },
  });
});

// GET /api/posts/trending
const getTrendingPosts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 10);

  const [posts, total] = await Promise.all([
    Post.find()
      .sort({ likesCount: -1, commentsCount: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('author', AUTHOR_FIELDS),
    Post.countDocuments(),
  ]);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Trending posts retrieved successfully',
    data: {
      posts: posts.map((post) => formatPostForUser(post, req.user)),
      pagination: buildPaginationMeta({ page, limit, total }),
    },
  });
});

// GET /api/posts/user/:userId
const getUserPosts = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId).select('_id isActive').lean();
  if (!user || !user.isActive) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  const { page, limit, skip } = parsePagination(req.query, 10);
  const filter = { author: req.params.userId };

  const [posts, total] = await Promise.all([
    Post.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('author', AUTHOR_FIELDS),
    Post.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'User posts retrieved successfully',
    data: {
      posts: posts.map((post) => formatPostForUser(post, req.user)),
      pagination: buildPaginationMeta({ page, limit, total }),
    },
  });
});

// GET /api/posts/:id
const getPostById = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id).populate('author', AUTHOR_FIELDS);
  if (!post) {
    throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
  }

  const bookmarkedIds = new Set();
  if (req.user) {
    const bookmark = await Bookmark.exists({ user: req.user._id, post: post._id });
    if (bookmark) bookmarkedIds.add(post._id.toString());
  }

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Post retrieved successfully',
    data: { post: formatPostForUser(post, req.user, bookmarkedIds) },
  });
});

// PUT /api/posts/:id
const updatePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
  }

  const isOwner = post.author.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('You are not authorized to update this post', 403, 'FORBIDDEN');
  }

  const { title, content, tags, category } = req.body;
  if (title === undefined && content === undefined && tags === undefined && category === undefined) {
    throw new AppError('No fields provided for update', 400, 'EMPTY_UPDATE');
  }

  if (title !== undefined) post.title = title.trim();
  if (content !== undefined) post.content = content.trim();
  if (tags !== undefined) post.tags = parseTagsInput(tags);
  if (category !== undefined) post.category = String(category).trim().toLowerCase() || 'general';

  await post.save();
  await post.populate('author', AUTHOR_FIELDS);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Post updated successfully',
    data: { post: formatPostForUser(post, req.user) },
  });
});

// DELETE /api/posts/:id
const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
  }

  const isOwner = post.author.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new AppError('You are not authorized to delete this post', 403, 'FORBIDDEN');
  }

  await deletePostCascade(post._id);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Post deleted successfully',
    data: {},
  });
});

module.exports = {
  createPost,
  getPosts,
  getTrendingPosts,
  getUserPosts,
  getPostById,
  updatePost,
  deletePost,
  deletePostCascade,
};
