const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const TokenBlacklist = require('../models/TokenBlacklist');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const { env } = require('../config/environment');

const createToken = (user) =>
  jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
    jwtid: crypto.randomUUID(),
  });

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { username, fullName, email, password, profilePicture, bio } = req.body;
  const cleanEmail = email.trim().toLowerCase();
  const cleanUsername = username.trim();

  const existing = await User.findOne({
    $or: [{ email: cleanEmail }, { username: cleanUsername }],
  }).lean();

  if (existing) {
    const field = existing.email === cleanEmail ? 'email' : 'username';
    throw new AppError(`${field} is already taken`, 409, 'DUPLICATE_RESOURCE');
  }

  const user = await User.create({
    username: cleanUsername,
    fullName: fullName.trim(),
    email: cleanEmail,
    password,
    profilePicture: profilePicture || '',
    bio: bio || '',
    role: 'user',
  });

  const token = createToken(user);

  return sendSuccess(res, {
    statusCode: 201,
    message: 'User registered successfully',
    data: { user: user.toJSON(), token },
  });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  if (!user.isActive) {
    throw new AppError('Your account has been deactivated', 403, 'ACCOUNT_DEACTIVATED');
  }

  const token = createToken(user);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Login successful',
    data: { user: user.toJSON(), token },
  });
});

// POST /api/auth/logout
const logout = asyncHandler(async (req, res) => {
  if (req.auth?.jti && req.auth?.exp) {
    await TokenBlacklist.findOneAndUpdate(
      { jti: req.auth.jti },
      { jti: req.auth.jti, user: req.auth.sub, expiresAt: new Date(req.auth.exp * 1000) },
      { upsert: true }
    );
  }

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Logged out successfully',
    data: {},
  });
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Authenticated user retrieved successfully',
    data: { user: req.user.toJSON() },
  });
});

module.exports = { register, login, logout, getMe };
