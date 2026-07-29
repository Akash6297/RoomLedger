const reportService = require('../services/reportService');
const asyncHandler = require('../utils/asyncHandler');

const exportCsv = asyncHandler(async (req, res) => {
  const csv = reportService.toCsv(req.params.roomId, req.query);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="roomledger-expenses-${req.params.roomId}.csv"`);
  res.send(csv);
});

const exportExcel = asyncHandler(async (req, res) => {
  const workbook = await reportService.toExcel(req.params.roomId, req.query);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="roomledger-report-${req.params.roomId}.xlsx"`);
  await workbook.xlsx.write(res);
  res.end();
});

const exportPdf = asyncHandler(async (req, res) => {
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="roomledger-report-${req.params.roomId}.pdf"`);
  reportService.toPdf(req.params.roomId, req.query, res);
});

module.exports = { exportCsv, exportExcel, exportPdf };
