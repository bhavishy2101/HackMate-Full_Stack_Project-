// ============================================================
// SOCKET.IO REAL-TIME HANDLER
// Handles all WebSocket events for HackMate:
//   1. JWT authentication on handshake (cookie or auth.token)
//   2. Personal notification rooms (user:<id>)
//   3. Conversation rooms (conv:<id>) for chat
//   4. 'send_message' → saves to MongoDB → broadcasts 'receive_message'
//   5. Typing indicators ('typing', 'stop_typing')
//   6. Online presence ('user_online', 'user_offline')
//
// global.io is exposed so controllers can emit notifications:
//   global.io.to(`user:${userId}`).emit('new_notification', data)
// ============================================================
const { Server } = require('socket.io');
const jwt        = require('jsonwebtoken');
const cookie     = require('cookie');

// Models (lazy-loaded after DB connects)
let Message, Conversation;

// Map of userId (string) → socket.id for online presence tracking
const onlineUsers = new Map();

const socketHandler = (server, corsOptions) => {
  const io = new Server(server, {
    cors: {
      origin:      corsOptions.origin,
      methods:     corsOptions.methods,
      credentials: corsOptions.credentials,
    },
  });

  // ── Lazy-load models after Mongoose is connected ────────────
  // Avoids circular dependency issues at startup
  const getModels = () => {
    if (!Message)       Message       = require('../models/Message');
    if (!Conversation)  Conversation  = require('../models/Conversation');
  };

  // ── Socket.IO Auth Middleware ───────────────────────────────
  // Runs before 'connection' event; rejects unauthenticated sockets
  io.use((socket, next) => {
    try {
      let token;

      // 1. Try parsing JWT from the httpOnly cookie header
      if (socket.handshake.headers.cookie) {
        const parsedCookies = cookie.parse(socket.handshake.headers.cookie);
        token = parsedCookies.token;
      }

      // 2. Fallback: socket.auth.token sent by client on connect()
      if (!token && socket.handshake.auth?.token) {
        token = socket.handshake.auth.token;
      }

      if (!token) return next(new Error('Authentication error: no token provided'));

      // 3. Verify and attach user info to socket instance
      const decoded    = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId    = decoded.id;
      socket.userName  = decoded.name;
      socket.userRole  = decoded.role;
      next();
    } catch (err) {
      next(new Error('Authentication error: invalid or expired token'));
    }
  });

  // ── Main Connection Handler ─────────────────────────────────
  io.on('connection', (socket) => {
    const userId = socket.userId;
    getModels(); // Ensure models are loaded

    console.log(`Socket connected: userId=${userId}, socketId=${socket.id}`);

    // Track this user as online
    onlineUsers.set(userId, socket.id);

    // Join personal room so controllers can push notifications directly
    socket.join(`user:${userId}`);

    // Broadcast online status to all connected clients
    io.emit('user_online', { userId });

    // ── Event: Join a conversation room ─────────────────────
    // Client calls this when navigating to a chat window
    socket.on('join_conversation', async (conversationId) => {
      try {
        if (!conversationId) return;
        const conversation = await Conversation.findById(conversationId).select('participantIds');
        if (!conversation) return;
        const isParticipant = conversation.participantIds.some(
          (id) => id.toString() === userId
        );
        if (!isParticipant && socket.userRole !== 'admin') {
          socket.emit('error', { message: 'Not authorized to join this conversation' });
          return;
        }
        socket.join(`conv:${conversationId}`);
      } catch (err) {
        console.error('join_conversation error:', err.message);
      }
    });

    // ── Event: Send a chat message ───────────────────────────
    // Saves to DB then broadcasts to all room members
    socket.on('send_message', async ({ conversationId, content }) => {
      try {
        if (!conversationId || !content?.trim()) return;

        // Validate the sender is a conversation participant
        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
          socket.emit('error', { message: 'Conversation not found' });
          return;
        }

        const isParticipant = conversation.participantIds.some(
          (id) => id.toString() === userId
        );
        if (!isParticipant && socket.userRole !== 'admin') {
          socket.emit('error', { message: 'Not authorized for this conversation' });
          return;
        }

        // Persist the message to MongoDB
        const message = await Message.create({
          conversationId,
          senderId:  userId,
          content:   content.trim(),
          readBy:    [userId], // Sender has already 'read' their own message
        });

        // Update conversation's last message preview (for conversation list UI)
        await Conversation.findByIdAndUpdate(conversationId, {
          lastMessage:   content.trim().substring(0, 100),
          lastMessageAt: new Date(),
        });

        // Populate sender info so the client can display avatar + name
        await message.populate('senderId', 'name avatarUrl role');

        const payload = message.toObject();
        if (payload.senderId?.role === 'admin') {
          payload.senderId = {
            _id: payload.senderId._id,
            name: 'HackMate Admin',
            avatarUrl: '',
            isAdmin: true,
          };
        } else if (payload.senderId) {
          delete payload.senderId.role;
        }

        // Broadcast to ALL clients in this conversation room
        io.to(`conv:${conversationId}`).emit('receive_message', payload);
      } catch (error) {
        console.error('send_message socket error:', error.message);
        socket.emit('error', { message: 'Failed to send message. Please try again.' });
      }
    });

    // ── Event: Typing indicator ──────────────────────────────
    // Broadcasts to other room members (not back to sender)
    socket.on('typing', ({ conversationId }) => {
      socket.to(`conv:${conversationId}`).emit('user_typing', {
        userId,
        conversationId,
      });
    });

    socket.on('stop_typing', ({ conversationId }) => {
      socket.to(`conv:${conversationId}`).emit('user_stop_typing', {
        userId,
        conversationId,
      });
    });

    // ── Event: Disconnect ────────────────────────────────────
    socket.on('disconnect', () => {
      onlineUsers.delete(userId);
      io.emit('user_offline', { userId });
      console.log(`Socket disconnected: userId=${userId}`);
    });
  });

  // ── Expose globally so controllers can push notifications ─
  // Usage in controllers: global.io.to(`user:${userId}`).emit('new_notification', payload)
  global.io          = io;
  global.onlineUsers = onlineUsers;

  return io;
};

module.exports = socketHandler;
