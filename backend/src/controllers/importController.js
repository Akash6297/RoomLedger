const fs = require('fs');
const parserService = require('../services/parserService');
const roomRepository = require('../repositories/roomRepository');
const expenseRepository = require('../repositories/expenseRepository');
const categoryRepository = require('../repositories/categoryRepository');
const { db } = require('../config/db');
const { ApiError, success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

// Parses the uploaded chat and returns a preview without writing anything to the database
const previewImport = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'A .txt chat export file is required');

  const rawText = fs.readFileSync(req.file.path, 'utf8');
  fs.unlink(req.file.path, () => {});

  const { totalLines, matchedLines, expenses } = parserService.parseChat(rawText);
  const existingMembers = roomRepository.listMembers(req.params.roomId);
  const existingNames = new Set(existingMembers.map((m) => m.display_name.toLowerCase()));

  const preview = expenses.map((exp, index) => {
    const category = categoryRepository.detectCategory(req.params.roomId, exp.itemName);
    return {
      tempId: index,
      ...exp,
      categoryId: category ? category.id : null,
      categoryName: category ? category.name : 'Other',
      isNewMember: !existingNames.has(exp.sender.toLowerCase()),
      include: true,
    };
  });

  const newMembers = [...new Set(expenses.map((e) => e.sender).filter((s) => !existingNames.has(s.toLowerCase())))];

  success(res, {
    fileName: req.file.originalname,
    totalLines,
    matchedLines,
    unmatchedLines: totalLines - matchedLines,
    newMembers,
    expenses: preview,
  });
});

// Persists a reviewed/edited set of parsed expenses, auto-creating placeholder members as needed
const confirmImport = asyncHandler(async (req, res) => {
  const { fileName, expenses } = req.body;
  if (!Array.isArray(expenses) || expenses.length === 0) {
    throw new ApiError(400, 'No expenses to import');
  }

  const roomId = req.params.roomId;
  const members = roomRepository.listMembers(roomId);
  const memberByName = new Map(members.map((m) => [m.display_name.toLowerCase(), m]));

  const rows = [];
  for (const exp of expenses) {
    if (exp.include === false) continue;
    if (!exp.sender || !exp.itemName || !exp.amount) continue;

    let member = memberByName.get(exp.sender.toLowerCase());
    if (!member) {
      member = roomRepository.addMember(roomId, {
        displayName: exp.sender,
        role: 'member',
        isPlaceholder: true,
      });
      memberByName.set(exp.sender.toLowerCase(), member);
    }

    rows.push({
      roomId: Number(roomId),
      payerMemberId: member.id,
      itemName: exp.itemName,
      amount: parseFloat(exp.amount),
      categoryId: exp.categoryId || null,
      source: 'import',
      message: exp.message || null,
      expenseDate: exp.expenseDate,
      createdBy: req.user.id,
    });
  }

  if (rows.length === 0) throw new ApiError(400, 'No valid expenses to import');

  expenseRepository.createMany(rows);

  db.prepare(
    `INSERT INTO imports (room_id, file_name, total_lines, matched_lines, imported_expenses, imported_by)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(roomId, fileName || 'chat.txt', expenses.length, expenses.length, rows.length, req.user.id);

  db.prepare("UPDATE rooms SET updated_at = datetime('now') WHERE id = ?").run(roomId);

  success(res, { imported: rows.length }, `${rows.length} expenses imported successfully`, 201);
});

const listImportHistory = asyncHandler(async (req, res) => {
  const history = db
    .prepare('SELECT * FROM imports WHERE room_id = ? ORDER BY created_at DESC')
    .all(req.params.roomId);
  success(res, { history });
});

module.exports = { previewImport, confirmImport, listImportHistory };
