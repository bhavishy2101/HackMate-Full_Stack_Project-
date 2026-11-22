// ============================================================
// HACKMATE SERVER ENTRY POINT
// Starts the Express + Socket.IO server.
// Order of middleware MATTERS:
//   1. helmet (security headers)   2. cors   3. body parsers
//   4. cookieParser   5. rateLimiter   6. routes   7. errorHandler
// ============================================================
require('dotenv').config(); // Must be first line to load .env

const express      = require('express');
const http         = require('http');
const cors         = require('cors');
const helmet       = require('helmet');
const cookieParser = require('cookie-parser');

const connectDB      = require('./config/db');
const corsOptions    = require('./config/corsOptions');
const errorHandler   = require('./middleware/errorHandler');
const { generalLimiter } = require('./middleware/rateLimiter');
const socketHandler  = require('./sockets/socketHandler');

// ── Route modules ─────────────────────────────────────────────
const authRoutes         = require('./routes/authRoutes');
const userRoutes         = require('./routes/userRoutes');
const hackathonRoutes    = require('./routes/hackathonRoutes');
const teamRoutes         = require('./routes/teamRoutes');
const applicationRoutes  = require('./routes/applicationRoutes');
const invitationRoutes   = require('./routes/invitationRoutes');
const matchingRoutes     = require('./routes/matchingRoutes');
const chatRoutes         = require('./routes/chatRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const reportRoutes       = require('./routes/reportRoutes');
const adminRoutes        = require('./routes/adminRoutes');

// ── Connect to MongoDB Atlas ──────────────────────────────────
connectDB();

// ── Initialize Express app ────────────────────────────────────
const app = express();

// 1. SECURITY HEADERS - helmet sets X-Frame-Options, XSS protection, etc.
//    crossOriginResourcePolicy: 'cross-origin' allows Cloudinary images to load
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// 2. CORS - Only the CLIENT_URL can access this API with credentials
app.use(cors(corsOptions));

// 3. BODY PARSERS - Parse JSON and URL-encoded request bodies (10kb limit)
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// 4. COOKIE PARSER - Required to read httpOnly JWT cookie from requests
app.use(cookieParser());

// 5. GENERAL RATE LIMITER - Applies 100 req/15min limit to all /api routes
app.use('/api', generalLimiter);

// ── Mount API routers ─────────────────────────────────────────
app.use('/api/auth',          authRoutes);
app.use('/api/users',         userRoutes);
app.use('/api/hackathons',    hackathonRoutes);
app.use('/api/teams',         teamRoutes);
app.use('/api/applications',  applicationRoutes);
app.use('/api/invitations',   invitationRoutes);
app.use('/api/matching',      matchingRoutes);
app.use('/api/conversations', chatRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reports',       reportRoutes);
app.use('/api/admin',         adminRoutes);

// ── Health check (no auth needed) ─────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    success:   true,
    message:   'HackMate API is running',
    timestamp: new Date().toISOString(),
    env:       process.env.NODE_ENV || 'development',
  });
});

// ── GLOBAL ERROR HANDLER (must be last middleware registered) ─
app.use(errorHandler);

// ── Create HTTP server and attach Socket.IO ───────────────────
const server = http.createServer(app);
socketHandler(server, corsOptions);

// ── Start the server ──────────────────────────────────────────
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(
    `HackMate server running on http://localhost:${PORT} [${process.env.NODE_ENV || 'development'}]`
  );
});

module.exports = { app, server }; // Exported for testing purposes
