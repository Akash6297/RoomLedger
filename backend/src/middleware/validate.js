const { validationResult } = require('express-validator');
const { ApiError } = require('../utils/apiResponse');

// Runs after express-validator chains; throws a 422 with field-level details if any failed
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError(422, 'Validation failed', errors.array().map((e) => ({ field: e.path, message: e.msg })));
  }
  next();
};

module.exports = validate;
