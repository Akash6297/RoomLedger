const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const userRepository = require('../repositories/userRepository');
const { ApiError, success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const AVATAR_PALETTE = ['#6366F1', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#06B6D4', '#EF4444'];
const randomColor = () => AVATAR_PALETTE[Math.floor(Math.random() * AVATAR_PALETTE.length)];

const signToken = (userId) => jwt.sign({ userId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (userRepository.findByEmail(email)) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = userRepository.create({ name, email, passwordHash, avatarColor: randomColor() });
  const token = signToken(user.id);

  success(res, { user, token }, 'Account created successfully', 201);
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = userRepository.findByEmail(email);
  if (!user) throw new ApiError(401, 'Invalid email or password');

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) throw new ApiError(401, 'Invalid email or password');

  const token = signToken(user.id);
  const { password_hash, ...safeUser } = user;

  success(res, { user: safeUser, token }, 'Logged in successfully');
});

const me = asyncHandler(async (req, res) => {
  success(res, { user: req.user });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, avatarColor } = req.body;
  const user = userRepository.updateProfile(req.user.id, { name, avatarColor });
  success(res, { user }, 'Profile updated');
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const fullUser = userRepository.findByEmail(req.user.email);

  const valid = await bcrypt.compare(currentPassword, fullUser.password_hash);
  if (!valid) throw new ApiError(401, 'Current password is incorrect');

  const passwordHash = await bcrypt.hash(newPassword, 12);
  userRepository.updatePassword(req.user.id, passwordHash);

  success(res, null, 'Password changed successfully');
});

module.exports = { register, login, me, updateProfile, changePassword };
