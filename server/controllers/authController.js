// ============================================================
// AUTH CONTROLLER
// Handles: register, login, logout, getMe
// JWT is stored in an httpOnly cookie (secure, not accessible by JS).
// Passwords are hashed with bcryptjs (10 salt rounds).
// ============================================================
const bcrypt       = require('bcryptjs');
const jwt          = require('jsonwebtoken');
const User         = require('../models/User');
const Notification = require('../models/Notification');
const AppError     = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// ── Helper: Create and send JWT cookie ───────────────────────
// Sets httpOnly cookie so JS cannot access the token (XSS protection)
const sendTokenCookie = (user, statusCode, res) => {
  const token = jwt.sign(
    { id: user._id, name: user.name, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  const isProd = process.env.NODE_ENV === 'production';
  const cookieOptions = {
    httpOnly: true,          // Prevents XSS attacks (JS can't read this cookie)
    secure:   isProd,        // HTTPS only in production (required for sameSite: 'none')
    sameSite: isProd ? 'none' : 'lax', // 'none' allows Vercel frontend -> Render API cookies
    maxAge:   7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
  };

  res.cookie('token', token, cookieOptions);

  // Remove passwordHash from the response object
  user.passwordHash = undefined;

  res.status(statusCode).json({
    success: true,
    message: statusCode === 201 ? 'Account created successfully!' : 'Login successful!',
    data:    { user, token },
  });
};

// ── POST /api/auth/register ───────────────────────────────────
// Validated by express-validator chains in authRoutes.js
const register = asyncHandler(async (req, res, next) => {
  const { name, email, password, college, courseOrRole } = req.body;

  // Check for duplicate email (also caught by MongoDB unique index → 11000 error)
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return next(new AppError('An account with this email already exists.', 400));
  }

  // Hash password with bcrypt (10 rounds ≈ 100ms - secure but not too slow)
  const passwordHash = await bcrypt.hash(password, 10);

  const newUser = await User.create({
    name,
    email:     email.toLowerCase(),
    passwordHash,
    college:   college   || '',
    courseOrRole: courseOrRole || '',
  });

  sendTokenCookie(newUser, 201, res);
});

// ── POST /api/auth/login ──────────────────────────────────────
const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // Explicitly select passwordHash (excluded by default in schema)
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  if (!user) {
    // Generic message to prevent email enumeration attacks
    return next(new AppError('Invalid email or password.', 401));
  }

  // Compare submitted password against stored hash
  if (!user.passwordHash) {
    return next(new AppError('This account uses Google Sign-In. Please continue with Google.', 401));
  }
  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    return next(new AppError('Invalid email or password.', 401));
  }

  sendTokenCookie(user, 200, res);
});

// ── POST /api/auth/google ─────────────────────────────────────
// Verifies a Google ID token (credential) or OAuth2 accessToken with Google,
// then signs in an existing user or creates a new participant account.
const googleAuth = asyncHandler(async (req, res, next) => {
  const { credential, accessToken } = req.body;

  if (!credential && !accessToken) {
    return next(new AppError('Google authentication token is required.', 400));
  }

  let googleProfile = null;

  if (credential) {
    const tokenInfoRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );
    if (!tokenInfoRes.ok) {
      return next(new AppError('Invalid or expired Google credential.', 401));
    }
    const payload = await tokenInfoRes.json();
    if (
      process.env.GOOGLE_CLIENT_ID &&
      payload.aud !== process.env.GOOGLE_CLIENT_ID
    ) {
      return next(new AppError('Google token audience mismatch.', 401));
    }
    if (payload.email_verified !== 'true' && payload.email_verified !== true) {
      return next(new AppError('Google account email is not verified.', 401));
    }
    googleProfile = {
      googleId: payload.sub,
      email: payload.email,
      name: payload.name || payload.email.split('@')[0],
      avatarUrl: payload.picture || '',
    };
  } else if (accessToken) {
    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!userInfoRes.ok) {
      return next(new AppError('Invalid or expired Google access token.', 401));
    }
    const payload = await userInfoRes.json();
    if (!payload.email_verified) {
      return next(new AppError('Google account email is not verified.', 401));
    }
    googleProfile = {
      googleId: payload.sub,
      email: payload.email,
      name: payload.name || payload.email.split('@')[0],
      avatarUrl: payload.picture || '',
    };
  }

  const normalizedEmail = googleProfile.email.toLowerCase();
  let user = await User.findOne({
    $or: [{ googleId: googleProfile.googleId }, { email: normalizedEmail }],
  });

  let statusCode = 200;
  if (!user) {
    user = await User.create({
      name: googleProfile.name,
      email: normalizedEmail,
      authProvider: 'google',
      googleId: googleProfile.googleId,
      avatarUrl: googleProfile.avatarUrl,
    });
    statusCode = 201;
  } else {
    let updated = false;
    if (!user.googleId) {
      user.googleId = googleProfile.googleId;
      updated = true;
    }
    if (!user.avatarUrl && googleProfile.avatarUrl) {
      user.avatarUrl = googleProfile.avatarUrl;
      updated = true;
    }
    if (updated) await user.save();
  }

  sendTokenCookie(user, statusCode, res);
});

// ── POST /api/auth/logout ─────────────────────────────────────
const logout = asyncHandler(async (req, res) => {
  const isProd = process.env.NODE_ENV === 'production';
  // Clear the cookie by setting it to expire immediately
  res.cookie('token', '', {
    httpOnly: true,
    secure:   isProd,
    sameSite: isProd ? 'none' : 'lax',
    expires:  new Date(0), // Epoch - causes browser to delete the cookie
  });
  res.status(200).json({ success: true, message: 'Logged out successfully.' });
});

// ── GET /api/auth/me ──────────────────────────────────────────
// Returns the currently authenticated user's profile
const getMe = asyncHandler(async (req, res) => {
  // req.user is populated by the protect middleware
  const user = await User.findById(req.user.id).populate('interestedHackathons', 'title startDate mode');
  res.status(200).json({ success: true, data: { user } });
});

module.exports = { register, login, googleAuth, logout, getMe };
