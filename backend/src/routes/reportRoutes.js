const express = require('express');
const reportController = require('../controllers/reportController');
const { requireAuth, requireRoomMember } = require('../middleware/auth');

const router = express.Router({ mergeParams: true });

router.use(requireAuth, requireRoomMember);

router.get('/csv', reportController.exportCsv);
router.get('/excel', reportController.exportExcel);
router.get('/pdf', reportController.exportPdf);

module.exports = router;
