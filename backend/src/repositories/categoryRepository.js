const { db } = require('../config/db');

// Returns global default categories plus any room-specific custom categories
const listForRoom = (roomId) =>
  db
    .prepare('SELECT * FROM categories WHERE room_id IS NULL OR room_id = ? ORDER BY room_id IS NULL DESC, name ASC')
    .all(roomId);

const findById = (id) => db.prepare('SELECT * FROM categories WHERE id = ?').get(id);

const create = (roomId, { name, icon, keywords }) => {
  const result = db
    .prepare('INSERT INTO categories (room_id, name, icon, keywords) VALUES (?, ?, ?, ?)')
    .run(roomId, name, icon || 'tag', JSON.stringify(keywords || []));
  return findById(result.lastInsertRowid);
};

// Best-effort keyword match against an item name; falls back to the "Other" category
const detectCategory = (roomId, itemName) => {
  const categories = listForRoom(roomId);
  const normalized = itemName.toLowerCase();

  for (const category of categories) {
    const keywords = JSON.parse(category.keywords || '[]');
    if (keywords.some((kw) => normalized.includes(kw.toLowerCase()))) {
      return category;
    }
  }

  return categories.find((c) => c.name === 'Other') || null;
};

module.exports = { listForRoom, findById, create, detectCategory };
