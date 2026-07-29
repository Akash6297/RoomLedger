const express = require('express');
const adminController = require('../controllers/adminController');
const { requireAuth, requireRoomMember, requireRoomAdmin } = require('../middleware/auth');
const { uploadBackup } = require('../middleware/uploadBackup');

const router = express.Router({ mergeParams: true });

router.use(requireAuth, requireRoomMember, requireRoomAdmin);

router.get('/backup', adminController.backupDatabase);
router.post('/restore', uploadBackup.single('backupFile'), adminController.restoreDatabase);

module.exports = router;
