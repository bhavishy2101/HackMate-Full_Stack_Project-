// ============================================================
// AUTH CONTROLLER
// Handles: register, login, logout, getMe
// JWT is stored in an httpOnly cookie (secure, not accessible by JS).
// Passwords are hashed with bcryptjs (10 salt rounds).
// ============================================================
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');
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
    secure: isProd,        // HTTPS only in production (required for sameSite: 'none')
    sameSite: isProd ? 'none' : 'lax', // 'none' allows Vercel frontend -> Render API cookies
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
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
const ALLOWED_ROLES = new Set([
  'Frontend', 'Backend', 'Full Stack', 'UI/UX Designer',
  'AI/ML Engineer', 'Mobile Dev', 'DevOps', 'Product/Pitch',
]);
const ALLOWED_EXPERIENCE = new Set([
  'Beginner', '1-2 Hackathons', '3-5 Hackathons', '5+ Hackathons / Winner',
]);
const ALLOWED_AVAILABILITY = new Set(['Available', 'Busy', 'In a Team']);

const register = asyncHandler(async (req, res, next) => {
  const {
    name,
    email,
    password,
    college,
    courseOrRole,
    bio,
    city,
    state,
    location,
    experienceLevel,
    availability,
    lookingForTeam,
    skills,
    preferredRoles,
    links,
  } = req.body;

  // Check for duplicate email (also caught by MongoDB unique index → 11000 error)
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return next(new AppError('An account with this email already exists.', 400));
  }

  // Hash password with bcrypt (10 rounds ≈ 100ms - secure but not too slow)
  const passwordHash = await bcrypt.hash(password, 10);

  const sanitizedSkills = Array.isArray(skills)
    ? skills
        .filter((s) => s && typeof s.name === 'string' && s.name.trim())
        .map((s) => ({
          name: s.name.trim(),
          level: ['Beginner', 'Intermediate', 'Advanced'].includes(s.level) ? s.level : 'Intermediate',
        }))
    : [];

  const sanitizedRoles = Array.isArray(preferredRoles)
    ? preferredRoles.filter((r) => ALLOWED_ROLES.has(r))
    : [];

  const newUser = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    college: college || '',
    courseOrRole: courseOrRole || '',
    bio: typeof bio === 'string' ? bio.trim().slice(0, 500) : '',
    location: {
      city: (location?.city ?? city ?? '').trim(),
      state: (location?.state ?? state ?? '').trim(),
    },
    experienceLevel: ALLOWED_EXPERIENCE.has(experienceLevel) ? experienceLevel : 'Beginner',
    availability: ALLOWED_AVAILABILITY.has(availability) ? availability : 'Available',
    lookingForTeam: typeof lookingForTeam === 'boolean' ? lookingForTeam : true,
    skills: sanitizedSkills,
    preferredRoles: sanitizedRoles,
    links: {
      github: (links?.github || '').trim(),
      linkedin: (links?.linkedin || '').trim(),
      portfolio: (links?.portfolio || '').trim(),
    },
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
  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    return next(new AppError('Invalid email or password.', 401));
  }

  sendTokenCookie(user, 200, res);
});

// ── POST /api/auth/logout ─────────────────────────────────────
const logout = asyncHandler(async (req, res) => {
  const isProd = process.env.NODE_ENV === 'production';
  // Clear the cookie by setting it to expire immediately
  res.cookie('token', '', {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    expires: new Date(0), // Epoch - causes browser to delete the cookie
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

module.exports = { register, login, logout, getMe };
