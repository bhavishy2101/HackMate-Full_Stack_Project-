const { validationResult } = require('express-validator');

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Create a custom error object that errorHandler recognizes
    const err             = new Error('Validation failed');
    err.isValidationError = true;
    err.errors            = errors.array().map((e) => ({
      field:   e.path,     // Which request field failed (e.g. 'email')
      message: e.msg,      // Human-readable error message
    }));
    return next(err);
  }

  next(); // All validations passed - proceed to controller
};

module.exports = validateRequest;
