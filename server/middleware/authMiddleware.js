const jwt          = require('jsonwebtoken');
const User         = require('../models/User');
const AppError     = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Try httpOnly cookie first (secure, production auth method)
  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }
  // Fallback: Authorization header for API testing (Postman, Thunder Client)
  else if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(new AppError('Not authenticated. Please log in to access this resource.', 401));
  }

  // Decode and verify - throws JsonWebTokenError or TokenExpiredError on failure
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  // Fetch current user to ensure account still exists and is not deleted
  const currentUser = await User.findById(decoded.id).select('-passwordHash');
  if (!currentUser) {
    return next(new AppError('The user belonging to this token no longer exists.', 401));
  }

  req.user = currentUser; // Available to all subsequent middleware and controllers
  next();
});

module.exports = { protect };
