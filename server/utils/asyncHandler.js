// ============================================================
// asyncHandler - Higher-order function that wraps async
// controller functions to automatically catch rejected Promises
// and forward them to Express's next(err) error handler.
// Eliminates the need for try/catch in every controller.
// Usage: router.get('/path', asyncHandler(async (req, res) => { ... }))
// ============================================================
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
