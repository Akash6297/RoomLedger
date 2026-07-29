const express = require('express');
const authRoutes = require('./authRoutes');
const roomRoutes = require('./roomRoutes');
const expenseRoutes = require('./expenseRoutes');
const importRoutes = require('./importRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const reportRoutes = require('./reportRoutes');
const settingsRoutes = require('./settingsRoutes');
const adminRoutes = require('./adminRoutes');

const router = express.Router();

router.get('/health', (req, res) => res.json({ success: true, message: 'RoomLedger API is running' }));

router.use('/auth', authRoutes);
router.use('/rooms', roomRoutes);
router.use('/rooms/:roomId/expenses', expenseRoutes);
router.use('/rooms/:roomId/import', importRoutes);
router.use('/rooms/:roomId/dashboard', dashboardRoutes);
router.use('/rooms/:roomId/reports', reportRoutes);
router.use('/rooms/:roomId/settings', settingsRoutes);
router.use('/rooms/:roomId/admin', adminRoutes);

module.exports = router;
