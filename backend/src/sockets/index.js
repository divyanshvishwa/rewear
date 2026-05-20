const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');

function initSocket(io) {
  // auth middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!token) return next(new Error('Unauthorized'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('_id name avatar');
      if (!user) return next(new Error('Unauthorized'));
      socket.user = user;
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', async (socket) => {
    const uid = socket.user._id.toString();
    socket.join(`user:${uid}`);
    await User.findByIdAndUpdate(uid, { isOnline: true, lastSeen: new Date() });
    io.emit('presence:update', { userId: uid, isOnline: true });

    socket.on('conversation:join', (conversationId) => {
      if (conversationId) socket.join(`conversation:${conversationId}`);
    });
    socket.on('conversation:leave', (conversationId) => {
      if (conversationId) socket.leave(`conversation:${conversationId}`);
    });

    socket.on('typing', ({ conversationId, isTyping }) => {
      if (!conversationId) return;
      socket.to(`conversation:${conversationId}`).emit('typing', { userId: uid, isTyping });
    });

    socket.on('message:seen', async ({ conversationId }) => {
      if (!conversationId) return;
      await Message.updateMany(
        { conversation: conversationId, receiver: uid, seen: false },
        { seen: true, seenAt: new Date() }
      );
      const convo = await Conversation.findById(conversationId);
      if (convo) {
        convo.unread.set(uid, 0);
        await convo.save();
      }
      io.to(`conversation:${conversationId}`).emit('message:seen', { userId: uid, conversationId });
    });

    socket.on('disconnect', async () => {
      await User.findByIdAndUpdate(uid, { isOnline: false, lastSeen: new Date() });
      io.emit('presence:update', { userId: uid, isOnline: false });
    });
  });
}

module.exports = initSocket;
