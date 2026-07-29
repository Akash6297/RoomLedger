const multer = require('multer');
const path = require('path');
const fs = require('fs');
const env = require('../config/env');
const { ApiError } = require('../utils/apiResponse');

const tmpDir = path.resolve(process.cwd(), env.uploadDir, 'tmp');
fs.mkdirSync(tmpDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, tmpDir),
  filename: (req, file, cb) => cb(null, `restore-${Date.now()}.sqlite`),
});

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!['.sqlite', '.db'].includes(ext)) {
    return cb(new ApiError(400, 'Only .sqlite database backup files are supported'));
  }
  cb(null, true);
};

const uploadBackup = multer({ storage, fileFilter, limits: { fileSize: 200 * 1024 * 1024 } });

module.exports = { uploadBackup };
