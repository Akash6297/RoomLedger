const { db } = require('../config/db');

const findByEmail = (email) => db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());

const findById = (id) => db.prepare('SELECT id, name, email, avatar_color, created_at FROM users WHERE id = ?').get(id);

const create = ({ name, email, passwordHash, avatarColor }) => {
  const stmt = db.prepare(
    'INSERT INTO users (name, email, password_hash, avatar_color) VALUES (?, ?, ?, ?)'
  );
  const result = stmt.run(name, email.toLowerCase(), passwordHash, avatarColor);
  return findById(result.lastInsertRowid);
};

const updateProfile = (id, { name, avatarColor }) => {
  db.prepare('UPDATE users SET name = ?, avatar_color = ?, updated_at = datetime(\'now\') WHERE id = ?').run(
    name,
    avatarColor,
    id
  );
  return findById(id);
};

const updatePassword = (id, passwordHash) => {
  db.prepare('UPDATE users SET password_hash = ?, updated_at = datetime(\'now\') WHERE id = ?').run(passwordHash, id);
};

module.exports = { findByEmail, findById, create, updateProfile, updatePassword };
