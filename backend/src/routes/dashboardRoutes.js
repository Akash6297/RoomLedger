const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { requireAuth, requireRoomMember } = require('../middleware/auth');

const router = express.Router({ mergeParams: true });

router.use(requireAuth, requireRoomMember);

router.get('/stats', dashboardController.getStats);
router.get('/analytics', dashboardController.getAnalytics);
router.get('/settlement', dashboardController.getSettlement);

module.exports = router;
