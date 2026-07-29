const express = require('express');
const { body } = require('express-validator');
const expenseController = require('../controllers/expenseController');
const { requireAuth, requireRoomMember } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router({ mergeParams: true });

router.use(requireAuth, requireRoomMember);

router.get('/', expenseController.listExpenses);

router.post(
  '/',
  [
    body('itemName').trim().isLength({ min: 1, max: 120 }),
    body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than 0'),
    body('payerMemberId').isInt(),
  ],
  validate,
  expenseController.createExpense
);

router.put('/:expenseId', expenseController.updateExpense);
router.delete('/:expenseId', expenseController.deleteExpense);
router.post('/reset-month', expenseController.resetMonth);

router.get('/categories/all', expenseController.listCategories);
router.post(
  '/categories',
  [body('name').trim().isLength({ min: 1, max: 40 })],
  validate,
  expenseController.createCategory
);

module.exports = router;
