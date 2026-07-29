const roomRepository = require('../repositories/roomRepository');
const settingsRepository = require('../repositories/settingsRepository');
const { ApiError, success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const createRoom = asyncHandler(async (req, res) => {
  const { name, description, currency } = req.body;
  const room = roomRepository.create({ name, description, currency, ownerId: req.user.id });
  success(res, { room }, 'Room created successfully', 201);
});

const listRooms = asyncHandler(async (req, res) => {
  const rooms = roomRepository.listForUser(req.user.id);
  success(res, { rooms });
});

const getRoom = asyncHandler(async (req, res) => {
  const room = roomRepository.findById(req.params.roomId);
  if (!room) throw new ApiError(404, 'Room not found');
  const members = roomRepository.listMembers(room.id);
  const settings = settingsRepository.findByRoom(room.id);
  success(res, { room, members, settings, myRole: req.roomMember.role });
});

const updateRoom = asyncHandler(async (req, res) => {
  const { name, description, currency } = req.body;
  const room = roomRepository.updateRoom(req.params.roomId, { name, description, currency });
  success(res, { room }, 'Room updated');
});

const deleteRoom = asyncHandler(async (req, res) => {
  if (req.roomMember.role !== 'owner') throw new ApiError(403, 'Only the room owner can delete the room');
  roomRepository.deleteRoom(req.params.roomId);
  success(res, null, 'Room deleted');
});

const joinRoom = asyncHandler(async (req, res) => {
  const { inviteCode } = req.body;
  const room = roomRepository.findByInviteCode(inviteCode);
  if (!room) throw new ApiError(404, 'Invalid invite code');

  const existing = roomRepository
    .listMembers(room.id)
    .find((m) => m.user_id === req.user.id);
  if (existing) throw new ApiError(409, 'You are already a member of this room');

  const linkedPlaceholder = roomRepository.findMemberByDisplayName(room.id, req.user.name);
  let member;
  if (linkedPlaceholder && linkedPlaceholder.is_placeholder && !linkedPlaceholder.user_id) {
    const { db } = require('../config/db');
    db.prepare('UPDATE room_members SET user_id = ?, is_placeholder = 0 WHERE id = ?').run(req.user.id, linkedPlaceholder.id);
    member = roomRepository.findMemberById(linkedPlaceholder.id);
  } else {
    member = roomRepository.addMember(room.id, { userId: req.user.id, displayName: req.user.name, role: 'member' });
  }

  success(res, { room, member }, 'Joined room successfully');
});

const addMember = asyncHandler(async (req, res) => {
  const { displayName } = req.body;
  const existing = roomRepository.findMemberByDisplayName(req.params.roomId, displayName);
  if (existing) throw new ApiError(409, 'A member with this name already exists in the room');

  const member = roomRepository.addMember(req.params.roomId, {
    displayName,
    role: 'member',
    isPlaceholder: true,
  });
  success(res, { member }, 'Member added', 201);
});

const removeMember = asyncHandler(async (req, res) => {
  const member = roomRepository.findMemberById(req.params.memberId);
  if (!member || member.room_id !== Number(req.params.roomId)) throw new ApiError(404, 'Member not found');
  if (member.role === 'owner') throw new ApiError(400, 'Cannot remove the room owner');

  roomRepository.removeMember(member.id);
  success(res, null, 'Member removed');
});

const regenerateInvite = asyncHandler(async (req, res) => {
  const { db } = require('../config/db');
  const newCode = roomRepository.generateInviteCode();
  db.prepare('UPDATE rooms SET invite_code = ? WHERE id = ?').run(newCode, req.params.roomId);
  success(res, { inviteCode: newCode }, 'Invite code regenerated');
});

module.exports = {
  createRoom,
  listRooms,
  getRoom,
  updateRoom,
  deleteRoom,
  joinRoom,
  addMember,
  removeMember,
  regenerateInvite,
};
