// ============================================================
// RATE LIMITER MIDDLEWARE
// Protects sensitive routes from brute-force and spam attacks.
// Returns HTTP 429 Too Many Requests with JSON body.
// Uses express-rate-limit with standard RateLimit-* headers.
// ============================================================
const rateLimit = require('express-rate-limit');

// ── Auth limiter (login & register): 50 attempts per 15 min ───
const authLimiter = rateLimit({
  windowMs:        15 * 60 * 1000,
  max:             50,
  standardHeaders: true,  // Returns 'RateLimit-*' headers (RFC 6585)
  legacyHeaders:   false, // Disables old 'X-RateLimit-*' headers
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many login attempts from this IP. Please try again after 15 minutes.',
    });
  },
});

// ── Hackathon submission limiter: 5 per hour ──────────────────
// Prevents users from flooding the moderation queue with spam
const hackathonSubmitLimiter = rateLimit({
  windowMs:        60 * 60 * 1000,
  max:             5,
  standardHeaders: true,
  legacyHeaders:   false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many hackathon submissions. Please wait before submitting again.',
    });
  },
});

// ── General API limiter: 500 requests per 15 min ──────────────
// Applied in server.js to ALL /api/* routes as a base protection
const generalLimiter = rateLimit({
  windowMs:        15 * 60 * 1000,
  max:             500,
  standardHeaders: true,
  legacyHeaders:   false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many requests from this IP. Please try again later.',
    });
  },
});

module.exports = { authLimiter, hackathonSubmitLimiter, generalLimiter };
