const crypto = require('crypto');
const { db } = require('../config/db');

const generateInviteCode = () => crypto.randomBytes(4).toString('hex').toUpperCase();

const create = ({ name, description, currency, ownerId }) => {
  let inviteCode = generateInviteCode();
  // extremely unlikely collision, but guard anyway
  while (db.prepare('SELECT 1 FROM rooms WHERE invite_code = ?').get(inviteCode)) {
    inviteCode = generateInviteCode();
  }

  const createRoomTxn = db.transaction(() => {
    const result = db
      .prepare('INSERT INTO rooms (name, description, currency, invite_code, owner_id) VALUES (?, ?, ?, ?, ?)')
      .run(name, description || null, currency || 'INR', inviteCode, ownerId);

    const roomId = result.lastInsertRowid;

    db.prepare(
      'INSERT INTO room_members (room_id, user_id, display_name, role, is_placeholder) VALUES (?, ?, ?, ?, 0)'
    ).run(roomId, ownerId, db.prepare('SELECT name FROM users WHERE id = ?').get(ownerId).name, 'owner');

    db.prepare(
      'INSERT INTO settings (room_id, currency) VALUES (?, ?)'
    ).run(roomId, currency || 'INR');

    return roomId;
  });

  const roomId = createRoomTxn();
  return findById(roomId);
};

const findById = (id) => db.prepare('SELECT * FROM rooms WHERE id = ?').get(id);

const findByInviteCode = (code) => db.prepare('SELECT * FROM rooms WHERE invite_code = ?').get(code.toUpperCase());

const listForUser = (userId) =>
  db
    .prepare(
      `SELECT r.*,
        (SELECT COUNT(*) FROM room_members WHERE room_id = r.id) AS member_count,
        (SELECT COALESCE(SUM(amount), 0) FROM expenses WHERE room_id = r.id) AS total_expense
       FROM rooms r
       INNER JOIN room_members rm ON rm.room_id = r.id
       WHERE rm.user_id = ?
       ORDER BY r.updated_at DESC`
    )
    .all(userId);

const listMembers = (roomId) =>
  db
    .prepare(
      `SELECT rm.*, u.email AS user_email
       FROM room_members rm
       LEFT JOIN users u ON u.id = rm.user_id
       WHERE rm.room_id = ?
       ORDER BY rm.joined_at ASC`
    )
    .all(roomId);

const addMember = (roomId, { userId, displayName, role, isPlaceholder }) => {
  const stmt = db.prepare(
    'INSERT INTO room_members (room_id, user_id, display_name, role, is_placeholder) VALUES (?, ?, ?, ?, ?)'
  );
  const result = stmt.run(roomId, userId || null, displayName, role || 'member', isPlaceholder ? 1 : 0);
  return db.prepare('SELECT * FROM room_members WHERE id = ?').get(result.lastInsertRowid);
};

const findMemberByDisplayName = (roomId, displayName) =>
  db.prepare('SELECT * FROM room_members WHERE room_id = ? AND display_name = ? COLLATE NOCASE').get(roomId, displayName);

const findMemberById = (memberId) => db.prepare('SELECT * FROM room_members WHERE id = ?').get(memberId);

const removeMember = (memberId) => db.prepare('DELETE FROM room_members WHERE id = ?').run(memberId);

const updateRoom = (roomId, { name, description, currency }) => {
  db.prepare(
    "UPDATE rooms SET name = ?, description = ?, currency = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(name, description || null, currency, roomId);
  return findById(roomId);
};

const deleteRoom = (roomId) => db.prepare('DELETE FROM rooms WHERE id = ?').run(roomId);

module.exports = {
  create,
  findById,
  findByInviteCode,
  listForUser,
  listMembers,
  addMember,
  findMemberByDisplayName,
  findMemberById,
  removeMember,
  updateRoom,
  deleteRoom,
  generateInviteCode,
};
