const settingsRepository = require('../repositories/settingsRepository');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getSettings = asyncHandler(async (req, res) => {
  const settings = settingsRepository.findByRoom(req.params.roomId);
  success(res, { settings });
});

const updateSettings = asyncHandler(async (req, res) => {
  const { currency, language, theme, monthStartDay } = req.body;
  const settings = settingsRepository.update(req.params.roomId, { currency, language, theme, monthStartDay });
  success(res, { settings }, 'Settings updated');
});

module.exports = { getSettings, updateSettings };
