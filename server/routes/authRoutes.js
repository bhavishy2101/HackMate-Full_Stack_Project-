// AUTH ROUTES - Rate-limited login/register
const express          = require('express');
const router           = express.Router();
const { body }         = require('express-validator');
const { register, login, googleAuth, logout, getMe } = require('../controllers/authController');
const { protect }      = require('../middleware/authMiddleware');
const { authLimiter }  = require('../middleware/rateLimiter');
const validateRequest  = require('../middleware/validateRequest');

// Validation rules for registration
const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

router.post('/register', authLimiter, registerValidation, validateRequest, register);
router.post('/login',    authLimiter, loginValidation,    validateRequest, login);
router.post('/google',   authLimiter, googleAuth);
router.post('/logout',   protect, logout);
router.get('/me',        protect, getMe);

module.exports = router;
