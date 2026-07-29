const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { db } = require('../config/db');
const { ApiError } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

// Verifies the JWT and attaches the authenticated user to req.user
const requireAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) throw new ApiError(401, 'Authentication required');

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch (err) {
    throw new ApiError(401, 'Invalid or expired token');
  }

  const user = db.prepare('SELECT id, name, email, avatar_color FROM users WHERE id = ?').get(payload.userId);
  if (!user) throw new ApiError(401, 'User no longer exists');

  req.user = user;
  next();
});

// Ensures req.user is a member of the room referenced by :roomId, attaches req.roomMember
const requireRoomMember = asyncHandler(async (req, res, next) => {
  const roomId = req.params.roomId || req.body.roomId;
  if (!roomId) throw new ApiError(400, 'roomId is required');

  const member = db
    .prepare('SELECT * FROM room_members WHERE room_id = ? AND user_id = ?')
    .get(roomId, req.user.id);

  if (!member) throw new ApiError(403, 'You are not a member of this room');

  req.roomMember = member;
  next();
});

// Ensures req.roomMember has an elevated role (owner/admin)
const requireRoomAdmin = asyncHandler(async (req, res, next) => {
  if (!req.roomMember || !['owner', 'admin'].includes(req.roomMember.role)) {
    throw new ApiError(403, 'Admin privileges required for this action');
  }
  next();
});

module.exports = { requireAuth, requireRoomMember, requireRoomAdmin };
