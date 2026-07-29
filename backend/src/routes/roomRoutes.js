const express = require('express');
const { body } = require('express-validator');
const roomController = require('../controllers/roomController');
const { requireAuth, requireRoomMember, requireRoomAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(requireAuth);

router.post(
  '/',
  [body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Room name must be 2-80 characters')],
  validate,
  roomController.createRoom
);

router.get('/', roomController.listRooms);

router.post(
  '/join',
  [body('inviteCode').trim().isLength({ min: 4 }).withMessage('A valid invite code is required')],
  validate,
  roomController.joinRoom
);

router.get('/:roomId', requireRoomMember, roomController.getRoom);
router.put('/:roomId', requireRoomMember, requireRoomAdmin, roomController.updateRoom);
router.delete('/:roomId', requireRoomMember, roomController.deleteRoom);

router.post(
  '/:roomId/members',
  requireRoomMember,
  requireRoomAdmin,
  [body('displayName').trim().isLength({ min: 1, max: 60 })],
  validate,
  roomController.addMember
);
router.delete('/:roomId/members/:memberId', requireRoomMember, requireRoomAdmin, roomController.removeMember);
router.post('/:roomId/invite/regenerate', requireRoomMember, requireRoomAdmin, roomController.regenerateInvite);

module.exports = router;
