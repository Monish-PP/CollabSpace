const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const ALLOWED_PROFILE_FIELDS = ['username', 'fullName', 'bio', 'profilePicture'];

/**
 * GET /api/users/me
 */
const getMyProfile = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Profile retrieved successfully',
    data: {
      user: req.user.toJSON(),
    },
  });
});

/**
 * PUT /api/users/me
 */
const updateMyProfile = asyncHandler(async (req, res) => {
  const updates = {};

  for (const field of ALLOWED_PROFILE_FIELDS) {
    if (req.body[field] !== undefined) {
      updates[field] = typeof req.body[field] === 'string' ? req.body[field].trim() : req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError('No valid profile fields provided for update', 400, 'EMPTY_UPDATE');
  }

  if (updates.username && updates.username !== req.user.username) {
    const existing = await User.findOne({
      username: updates.username,
      _id: { $ne: req.user._id },
    }).lean();

    if (existing) {
      throw new AppError('Username is already taken', 409, 'DUPLICATE_RESOURCE', [
        { field: 'username', message: 'username is already taken' },
      ]);
    }
  }

  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Profile updated successfully',
    data: {
      user: updatedUser.toJSON(),
    },
  });
});

/**
 * GET /api/users/:id
 */
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select(
    'username fullName profilePicture bio role isActive createdAt'
  );

  if (!user || !user.isActive) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  return sendSuccess(res, {
    statusCode: 200,
    message: 'User profile retrieved successfully',
    data: {
      user: user.toJSON(),
    },
  });
});

module.exports = {
  getMyProfile,
  updateMyProfile,
  getUserById,
};
