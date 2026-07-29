const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const expenseRepository = require('../repositories/expenseRepository');
const roomRepository = require('../repositories/roomRepository');
const settlementService = require('./settlementService');

function toCsv(roomId, filters) {
  const expenses = expenseRepository.listByRoom(roomId, filters);
  const header = ['Date', 'Item', 'Amount', 'Payer', 'Category', 'Source'];
  const lines = [header.join(',')];

  for (const e of expenses) {
    const row = [
      e.expense_date.slice(0, 10),
      `"${(e.item_name || '').replace(/"/g, '""')}"`,
      e.amount,
      `"${(e.payer_name || '').replace(/"/g, '""')}"`,
      `"${(e.category_name || 'Other').replace(/"/g, '""')}"`,
      e.source,
    ];
    lines.push(row.join(','));
  }

  return lines.join('\n');
}

async function toExcel(roomId, filters) {
  const room = roomRepository.findById(roomId);
  const expenses = expenseRepository.listByRoom(roomId, filters);
  const settlement = settlementService.computeSettlement(roomId, filters);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'RoomLedger';
  workbook.created = new Date();

  const expenseSheet = workbook.addWorksheet('Expenses');
  expenseSheet.columns = [
    { header: 'Date', key: 'date', width: 14 },
    { header: 'Item', key: 'item', width: 24 },
    { header: 'Amount', key: 'amount', width: 12 },
    { header: 'Payer', key: 'payer', width: 18 },
    { header: 'Category', key: 'category', width: 18 },
    { header: 'Source', key: 'source', width: 12 },
  ];
  expenseSheet.getRow(1).font = { bold: true };
  expenses.forEach((e) => {
    expenseSheet.addRow({
      date: e.expense_date.slice(0, 10),
      item: e.item_name,
      amount: e.amount,
      payer: e.payer_name,
      category: e.category_name || 'Other',
      source: e.source,
    });
  });

  const settlementSheet = workbook.addWorksheet('Settlement');
  settlementSheet.columns = [
    { header: 'Member', key: 'member', width: 20 },
    { header: 'Paid', key: 'paid', width: 14 },
    { header: 'Fair Share', key: 'share', width: 14 },
    { header: 'Balance', key: 'balance', width: 14 },
  ];
  settlementSheet.getRow(1).font = { bold: true };
  settlement.balances.forEach((b) => {
    settlementSheet.addRow({ member: b.name, paid: b.paid, share: b.share, balance: b.balance });
  });
  settlementSheet.addRow({});
  settlementSheet.addRow({ member: 'Suggested Transfers' }).font = { bold: true };
  settlement.transfers.forEach((t) => {
    settlementSheet.addRow({ member: `${t.from} -> ${t.to}`, paid: t.amount });
  });

  return workbook;
}

function toPdf(roomId, filters, res) {
  const room = roomRepository.findById(roomId);
  const expenses = expenseRepository.listByRoom(roomId, filters);
  const settlement = settlementService.computeSettlement(roomId, filters);

  const doc = new PDFDocument({ margin: 40 });
  doc.pipe(res);

  doc.fontSize(20).text('RoomLedger Report', { align: 'center' });
  doc.fontSize(12).fillColor('#666').text(room ? room.name : '', { align: 'center' });
  doc.moveDown(1.5);

  doc.fillColor('#000').fontSize(14).text('Expenses');
  doc.moveDown(0.5);
  doc.fontSize(10);
  expenses.forEach((e) => {
    doc.text(
      `${e.expense_date.slice(0, 10)}   ${e.item_name.padEnd(20)}   ₹${e.amount.toFixed(2).padStart(10)}   ${e.payer_name}`
    );
  });

  doc.moveDown(1);
  doc.fontSize(14).text(`Total: ₹${settlement.totalExpense.toFixed(2)}`);
  doc.moveDown(1);

  doc.fontSize(14).text('Settlement Summary');
  doc.moveDown(0.5);
  doc.fontSize(10);
  settlement.balances.forEach((b) => {
    doc.text(`${b.name}: paid ₹${b.paid.toFixed(2)}, share ₹${b.share.toFixed(2)}, balance ₹${b.balance.toFixed(2)}`);
  });

  doc.moveDown(1);
  doc.fontSize(12).text('Suggested Transfers');
  doc.fontSize(10);
  if (settlement.transfers.length === 0) {
    doc.text('Everyone is settled up.');
  } else {
    settlement.transfers.forEach((t) => {
      doc.text(`${t.from} pays ${t.to}: ₹${t.amount.toFixed(2)}`);
    });
  }

  doc.end();
}

module.exports = { toCsv, toExcel, toPdf };
