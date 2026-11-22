// ============================================================
// GLOBAL ERROR HANDLER MIDDLEWARE
// Must be registered LAST in the Express middleware chain.
// Formats all errors into a consistent JSON payload:
//   { success: false, message: '...', errors?: [...] }
// Handles: Mongoose CastError, duplicate key, ValidationError,
//          JWT errors, express-validator errors, and generic errors.
// ============================================================
const AppError = require('../utils/AppError');

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log full details in development (shows stack trace in console)
  if (process.env.NODE_ENV === 'development') {
    console.error('Error:', err);
  }

  // ── Mongoose CastError: invalid MongoDB ObjectId format ───────
  // Triggered when :id param is not a valid 24-char hex string
  if (err.name === 'CastError') {
    error = new AppError(`Resource not found: invalid ID format`, 404);
  }

  // ── MongoDB Duplicate Key Error (unique index violation) ───────
  // e.g. registering with an email that already exists
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    error = new AppError(
      `Duplicate value: '${err.keyValue[field]}' already exists for field '${field}'`,
      400
    );
  }

  // ── Mongoose SchemaValidationError (required, enum, maxlength) ─
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    error = new AppError(messages.join('. '), 400);
  }

  // ── JWT: malformed token ───────────────────────────────────────
  if (err.name === 'JsonWebTokenError') {
    error = new AppError('Invalid token. Please log in again.', 401);
  }

  // ── JWT: expired token ────────────────────────────────────────
  if (err.name === 'TokenExpiredError') {
    error = new AppError('Your session has expired. Please log in again.', 401);
  }

  // ── express-validator ValidationResult errors ─────────────────
  // Set by validateRequest middleware when field-level validation fails
  if (err.isValidationError) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors:  err.errors,
    });
  }

  // ── Fallback for unhandled errors ─────────────────────────────
  const statusCode = error.statusCode || 500;
  const message    = error.message    || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    message,
    // Expose stack trace only in development for debugging
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
