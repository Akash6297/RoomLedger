const dashboardService = require('../services/dashboardService');
const settlementService = require('../services/settlementService');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getStats = asyncHandler(async (req, res) => {
  const stats = dashboardService.getStats(req.params.roomId);
  success(res, stats);
});

const getAnalytics = asyncHandler(async (req, res) => {
  const analytics = dashboardService.getAnalytics(req.params.roomId);
  success(res, analytics);
});

const getSettlement = asyncHandler(async (req, res) => {
  const { month, startDate, endDate } = req.query;
  const settlement = settlementService.computeSettlement(req.params.roomId, { month, startDate, endDate });
  success(res, settlement);
});

module.exports = { getStats, getAnalytics, getSettlement };
