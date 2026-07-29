const { db } = require('../config/db');

const create = ({ roomId, payerMemberId, itemName, amount, categoryId, source, message, expenseDate, createdBy }) => {
  const result = db
    .prepare(
      `INSERT INTO expenses (room_id, payer_member_id, item_name, amount, category_id, source, message, expense_date, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(roomId, payerMemberId, itemName, amount, categoryId || null, source || 'manual', message || null, expenseDate, createdBy || null);
  return findById(result.lastInsertRowid);
};

const createMany = (rows) => {
  const insert = db.prepare(
    `INSERT INTO expenses (room_id, payer_member_id, item_name, amount, category_id, source, message, expense_date, created_by)
     VALUES (@roomId, @payerMemberId, @itemName, @amount, @categoryId, @source, @message, @expenseDate, @createdBy)`
  );
  const txn = db.transaction((items) => {
    for (const item of items) insert.run(item);
  });
  txn(rows);
};

const findById = (id) =>
  db
    .prepare(
      `SELECT e.*, rm.display_name AS payer_name, c.name AS category_name, c.icon AS category_icon
       FROM expenses e
       LEFT JOIN room_members rm ON rm.id = e.payer_member_id
       LEFT JOIN categories c ON c.id = e.category_id
       WHERE e.id = ?`
    )
    .get(id);

const listByRoom = (roomId, filters = {}) => {
  let query = `
    SELECT e.*, rm.display_name AS payer_name, c.name AS category_name, c.icon AS category_icon
    FROM expenses e
    LEFT JOIN room_members rm ON rm.id = e.payer_member_id
    LEFT JOIN categories c ON c.id = e.category_id
    WHERE e.room_id = ?`;
  const params = [roomId];

  if (filters.month) {
    query += " AND strftime('%Y-%m', e.expense_date) = ?";
    params.push(filters.month);
  }
  if (filters.categoryId) {
    query += ' AND e.category_id = ?';
    params.push(filters.categoryId);
  }
  if (filters.payerMemberId) {
    query += ' AND e.payer_member_id = ?';
    params.push(filters.payerMemberId);
  }
  if (filters.startDate) {
    query += ' AND e.expense_date >= ?';
    params.push(filters.startDate);
  }
  if (filters.endDate) {
    query += ' AND e.expense_date <= ?';
    params.push(filters.endDate);
  }
  if (filters.search) {
    query += ' AND (e.item_name LIKE ? OR e.message LIKE ?)';
    params.push(`%${filters.search}%`, `%${filters.search}%`);
  }
  if (filters.minAmount) {
    query += ' AND e.amount >= ?';
    params.push(filters.minAmount);
  }
  if (filters.maxAmount) {
    query += ' AND e.amount <= ?';
    params.push(filters.maxAmount);
  }

  query += ' ORDER BY e.expense_date DESC, e.created_at DESC';

  if (filters.limit) {
    query += ' LIMIT ?';
    params.push(filters.limit);
    if (filters.offset) {
      query += ' OFFSET ?';
      params.push(filters.offset);
    }
  }

  return db.prepare(query).all(...params);
};

const update = (id, { itemName, amount, categoryId, payerMemberId, expenseDate }) => {
  db.prepare(
    `UPDATE expenses
     SET item_name = ?, amount = ?, category_id = ?, payer_member_id = ?, expense_date = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(itemName, amount, categoryId || null, payerMemberId, expenseDate, id);
  return findById(id);
};

const remove = (id) => db.prepare('DELETE FROM expenses WHERE id = ?').run(id);

const removeByRoomAndMonth = (roomId, month) =>
  db.prepare("DELETE FROM expenses WHERE room_id = ? AND strftime('%Y-%m', expense_date) = ?").run(roomId, month);

module.exports = { create, createMany, findById, listByRoom, update, remove, removeByRoomAndMonth };
