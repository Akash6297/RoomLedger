const fs = require('fs');
const path = require('path');
const env = require('../config/env');
const { db } = require('../config/db');
const { ApiError, success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const dbPath = path.resolve(process.cwd(), env.dbPath);
const backupDir = path.join(path.dirname(dbPath), 'backups');
fs.mkdirSync(backupDir, { recursive: true });

// Creates a point-in-time copy of the SQLite database file and streams it to the client
const backupDatabase = asyncHandler(async (req, res) => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = path.join(backupDir, `roomledger-backup-${timestamp}.sqlite`);

  db.exec('PRAGMA wal_checkpoint(FULL)');
  fs.copyFileSync(dbPath, backupPath);

  res.download(backupPath, path.basename(backupPath), (err) => {
    if (err) console.error('Backup download error:', err);
  });
});

// Restores the database from an uploaded .sqlite file (destructive — replaces all data)
const restoreDatabase = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'A .sqlite backup file is required');

  const uploadedPath = req.file.path;
  const header = fs.readFileSync(uploadedPath, { start: 0, end: 15 }).toString('utf8', 0, 16);
  if (!header.startsWith('SQLite format 3')) {
    fs.unlinkSync(uploadedPath);
    throw new ApiError(400, 'Uploaded file is not a valid SQLite database');
  }

  db.close();
  fs.copyFileSync(uploadedPath, dbPath);
  fs.unlinkSync(uploadedPath);

  success(res, null, 'Database restored successfully. Please restart the server to reload the connection.');
});

module.exports = { backupDatabase, restoreDatabase };
