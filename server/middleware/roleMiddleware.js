// ============================================================
// ROLE MIDDLEWARE - Role-Based Access Control (RBAC)
// Checks req.user.role against the allowed roles list.
// Always use AFTER protect middleware (requires req.user to be set).
// Usage: router.get('/admin-only', protect, restrictTo('admin'), handler)
// ============================================================
const AppError = require('../utils/AppError');

/**
 * restrictTo - Returns middleware that only allows specified roles.
 * @param {...string} roles - e.g. restrictTo('admin') or restrictTo('admin', 'participant')
 */
const restrictTo = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return next(
      new AppError(
        `Access denied: your role '${req.user.role}' is not permitted to perform this action.`,
        403
      )
    );
  }
  next();
};

module.exports = { restrictTo };
