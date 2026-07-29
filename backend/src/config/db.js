// Uses Node's built-in SQLite driver (stable in Node 22.5+) instead of a native
// addon like better-sqlite3, so the app runs with zero native build tooling.
const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');
const env = require('./env');

const dbPath = path.resolve(process.cwd(), env.dbPath);
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL');
db.exec('PRAGMA foreign_keys = ON');

// Thin shim so repository code can keep using the familiar
// `db.transaction(fn)` -> returns a callable, better-sqlite3-style API.
db.transaction = (fn) => (...args) => {
  db.exec('BEGIN');
  try {
    const result = fn(...args);
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
};

function initDb() {
  const schema = fs.readFileSync(path.join(__dirname, '..', 'models', 'schema.sql'), 'utf8');
  db.exec(schema);
  seedDefaultCategories();
}

const DEFAULT_CATEGORIES = [
  { name: 'Groceries', icon: 'shopping-cart', keywords: ['rice', 'oil', 'milk', 'sugar', 'atta', 'flour', 'dal', 'egg', 'bread', 'vegetable', 'sabji', 'fruit', 'grocery', 'kirana'] },
  { name: 'Utilities', icon: 'zap', keywords: ['electricity', 'bijli', 'water', 'gas', 'wifi', 'internet', 'recharge', 'bill'] },
  { name: 'Household', icon: 'home', keywords: ['balti', 'mug', 'soap', 'detergent', 'cleaning', 'saman', 'broom', 'brush', 'tissue', 'bin bag'] },
  { name: 'Food & Snacks', icon: 'coffee', keywords: ['nasta', 'nashta', 'snack', 'tea', 'chai', 'coffee', 'biscuit', 'maggi', 'chips'] },
  { name: 'Rent', icon: 'key', keywords: ['rent', 'maid', 'servant', 'cook'] },
  { name: 'Transport', icon: 'truck', keywords: ['auto', 'cab', 'petrol', 'diesel', 'fuel', 'uber', 'ola'] },
  { name: 'Other', icon: 'tag', keywords: [] },
];

function seedDefaultCategories() {
  const count = db.prepare('SELECT COUNT(*) AS c FROM categories WHERE room_id IS NULL').get().c;
  if (count > 0) return;
  const insert = db.prepare('INSERT INTO categories (room_id, name, icon, keywords) VALUES (NULL, ?, ?, ?)');
  const insertMany = db.transaction((rows) => {
    for (const row of rows) insert.run(row.name, row.icon, JSON.stringify(row.keywords));
  });
  insertMany(DEFAULT_CATEGORIES);
}

module.exports = { db, initDb };
