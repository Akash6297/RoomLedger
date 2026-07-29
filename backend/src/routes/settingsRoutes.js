const express = require('express');
const settingsController = require('../controllers/settingsController');
const { requireAuth, requireRoomMember, requireRoomAdmin } = require('../middleware/auth');

const router = express.Router({ mergeParams: true });

router.use(requireAuth, requireRoomMember);

router.get('/', settingsController.getSettings);
router.put('/', requireRoomAdmin, settingsController.updateSettings);

module.exports = router;
