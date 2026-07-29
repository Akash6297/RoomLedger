const { db } = require('../config/db');

const findByRoom = (roomId) => db.prepare('SELECT * FROM settings WHERE room_id = ?').get(roomId);

const update = (roomId, { currency, language, theme, monthStartDay }) => {
  const existing = findByRoom(roomId);
  if (!existing) {
    db.prepare(
      'INSERT INTO settings (room_id, currency, language, theme, month_start_day) VALUES (?, ?, ?, ?, ?)'
    ).run(roomId, currency || 'INR', language || 'en', theme || 'system', monthStartDay || 1);
  } else {
    db.prepare(
      `UPDATE settings SET currency = ?, language = ?, theme = ?, month_start_day = ?, updated_at = datetime('now')
       WHERE room_id = ?`
    ).run(
      currency || existing.currency,
      language || existing.language,
      theme || existing.theme,
      monthStartDay || existing.month_start_day,
      roomId
    );
  }
  return findByRoom(roomId);
};

module.exports = { findByRoom, update };
