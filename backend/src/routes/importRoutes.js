const express = require('express');
const importController = require('../controllers/importController');
const { requireAuth, requireRoomMember } = require('../middleware/auth');
const { uploadChat } = require('../middleware/upload');

const router = express.Router({ mergeParams: true });

router.use(requireAuth, requireRoomMember);

router.post('/preview', uploadChat.single('chatFile'), importController.previewImport);
router.post('/confirm', importController.confirmImport);
router.get('/history', importController.listImportHistory);

module.exports = router;
