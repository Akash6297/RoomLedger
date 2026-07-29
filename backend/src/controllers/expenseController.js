const expenseRepository = require('../repositories/expenseRepository');
const categoryRepository = require('../repositories/categoryRepository');
const roomRepository = require('../repositories/roomRepository');
const { ApiError, success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const listExpenses = asyncHandler(async (req, res) => {
  const { month, categoryId, payerMemberId, startDate, endDate, search, minAmount, maxAmount, page = 1, pageSize = 25 } =
    req.query;

  const filters = {
    month,
    categoryId,
    payerMemberId,
    startDate,
    endDate,
    search,
    minAmount,
    maxAmount,
    limit: parseInt(pageSize, 10),
    offset: (parseInt(page, 10) - 1) * parseInt(pageSize, 10),
  };

  const expenses = expenseRepository.listByRoom(req.params.roomId, filters);
  success(res, { expenses, page: Number(page), pageSize: Number(pageSize) });
});

const createExpense = asyncHandler(async (req, res) => {
  const { itemName, amount, payerMemberId, categoryId, expenseDate, message } = req.body;

  const member = roomRepository.findMemberById(payerMemberId);
  if (!member || member.room_id !== Number(req.params.roomId)) {
    throw new ApiError(400, 'Invalid payer member for this room');
  }

  let resolvedCategoryId = categoryId;
  if (!resolvedCategoryId) {
    const detected = categoryRepository.detectCategory(req.params.roomId, itemName);
    resolvedCategoryId = detected ? detected.id : null;
  }

  const expense = expenseRepository.create({
    roomId: req.params.roomId,
    payerMemberId,
    itemName,
    amount,
    categoryId: resolvedCategoryId,
    source: 'manual',
    message: message || null,
    expenseDate: expenseDate || new Date().toISOString(),
    createdBy: req.user.id,
  });

  success(res, { expense }, 'Expense added', 201);
});

const updateExpense = asyncHandler(async (req, res) => {
  const existing = expenseRepository.findById(req.params.expenseId);
  if (!existing || existing.room_id !== Number(req.params.roomId)) throw new ApiError(404, 'Expense not found');

  const { itemName, amount, categoryId, payerMemberId, expenseDate } = req.body;
  const expense = expenseRepository.update(req.params.expenseId, {
    itemName: itemName ?? existing.item_name,
    amount: amount ?? existing.amount,
    categoryId: categoryId ?? existing.category_id,
    payerMemberId: payerMemberId ?? existing.payer_member_id,
    expenseDate: expenseDate ?? existing.expense_date,
  });

  success(res, { expense }, 'Expense updated');
});

const deleteExpense = asyncHandler(async (req, res) => {
  const existing = expenseRepository.findById(req.params.expenseId);
  if (!existing || existing.room_id !== Number(req.params.roomId)) throw new ApiError(404, 'Expense not found');

  expenseRepository.remove(req.params.expenseId);
  success(res, null, 'Expense deleted');
});

const resetMonth = asyncHandler(async (req, res) => {
  if (!['owner', 'admin'].includes(req.roomMember.role)) throw new ApiError(403, 'Admin privileges required');
  const { month } = req.body; // format YYYY-MM
  if (!/^\d{4}-\d{2}$/.test(month)) throw new ApiError(400, 'month must be in YYYY-MM format');

  const result = expenseRepository.removeByRoomAndMonth(req.params.roomId, month);
  success(res, { deleted: result.changes }, `Cleared ${result.changes} expenses for ${month}`);
});

const listCategories = asyncHandler(async (req, res) => {
  const categories = categoryRepository.listForRoom(req.params.roomId);
  success(res, { categories });
});

const createCategory = asyncHandler(async (req, res) => {
  const { name, icon, keywords } = req.body;
  const category = categoryRepository.create(req.params.roomId, { name, icon, keywords });
  success(res, { category }, 'Category created', 201);
});

module.exports = {
  listExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  resetMonth,
  listCategories,
  createCategory,
};
