// ============================================================
// AppError - Custom error class for all operational errors.
// Usage: throw new AppError('Not found', 404)
// isOperational:true distinguishes from unexpected programming errors.
// The centralized errorHandler in middleware/errorHandler.js reads this.
// ============================================================
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode    = statusCode;
    this.status        = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true; // Mark as expected/handled error
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
