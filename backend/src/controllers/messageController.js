const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { createNotification } = require('../services/notificationService');

let io = null;
const setIO = (instance) => { io = instance; };

exports.setIO = setIO;

exports.getConversations = asyncHandler(async (req, res) => {
  const items = await Conversation.find({ participants: req.user._id })
    .populate('participants', 'name avatar isOnline lastSeen')
    .populate('listing', 'title images')
    .sort('-lastMessageAt');
  res.json({ success: true, items });
});

exports.getOrCreateConversation = asyncHandler(async (req, res) => {
  const { userId, listingId } = req.body;
  if (!userId) throw new AppError('userId required', 400);
  if (userId === req.user._id.toString()) throw new AppError('Cannot message yourself', 400);

  let convo = await Conversation.findOne({
    participants: { $all: [req.user._id, userId] },
  });
  if (!convo) {
    convo = await Conversation.create({
      participants: [req.user._id, userId],
      listing: listingId,
    });
  }
  convo = await convo.populate('participants', 'name avatar isOnline lastSeen');
  res.json({ success: true, conversation: convo });
});

exports.getMessages = asyncHandler(async (req, res) => {
  const convo = await Conversation.findById(req.params.id);
  if (!convo) throw new AppError('Conversation not found', 404);
  if (!convo.participants.map((p) => p.toString()).includes(req.user._id.toString()))
    throw new AppError('Not allowed', 403);

  const messages = await Message.find({ conversation: convo._id })
    .sort('createdAt')
    .limit(500);

  // mark seen for current user
  await Message.updateMany(
    { conversation: convo._id, receiver: req.user._id, seen: false },
    { seen: true, seenAt: new Date() }
  );
  convo.unread.set(req.user._id.toString(), 0);
  await convo.save();
  await convo.populate('participants', 'name avatar isOnline lastSeen');

  res.json({ success: true, conversation: convo, messages });
});

exports.sendMessage = asyncHandler(async (req, res) => {
  const { content = '', offer } = req.body;
  const convo = await Conversation.findById(req.params.id);
  if (!convo) throw new AppError('Conversation not found', 404);
  const partIds = convo.participants.map((p) => p.toString());
  if (!partIds.includes(req.user._id.toString())) throw new AppError('Not allowed', 403);
  const receiverId = partIds.find((id) => id !== req.user._id.toString());

  const images = (req.files || []).map((f) => ({
    url: f.path || f.url,
    publicId: f.filename || f.public_id || '',
  }));

  if (!content && images.length === 0 && !offer) throw new AppError('Empty message', 400);

  const message = await Message.create({
    conversation: convo._id,
    sender: req.user._id,
    receiver: receiverId,
    content,
    images,
    offer: offer ? (typeof offer === 'string' ? JSON.parse(offer) : offer) : undefined,
  });

  convo.lastMessage = content || (images.length ? '📷 Photo' : 'Offer');
  convo.lastMessageAt = new Date();
  convo.unread.set(receiverId, (convo.unread.get(receiverId) || 0) + 1);
  await convo.save();

  // realtime
  if (io) {
    io.to(`conversation:${convo._id}`).emit('message:new', message);
    io.to(`user:${receiverId}`).emit('conversation:update', { conversation: convo, message });
  }

  await createNotification({
    user: receiverId,
    type: 'new_message',
    message: `${req.user.name}: ${(content || 'Sent an image').slice(0, 60)}`,
    link: `/chat/${convo._id}`,
    meta: { conversation: convo._id },
  });

  res.status(201).json({ success: true, message });
});
