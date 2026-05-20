const SwapRequest = require('../models/SwapRequest');
const Listing = require('../models/Listing');
const Conversation = require('../models/Conversation');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { createNotification } = require('../services/notificationService');

exports.createSwap = asyncHandler(async (req, res) => {
  const { offeredItem, requestedItem, note } = req.body;
  if (!offeredItem || !requestedItem) throw new AppError('Both items are required', 400);
  if (offeredItem === requestedItem) throw new AppError('Items must differ', 400);

  const [offered, requested] = await Promise.all([
    Listing.findById(offeredItem),
    Listing.findById(requestedItem),
  ]);
  if (!offered || !requested) throw new AppError('Listing not found', 404);
  if (offered.owner.toString() !== req.user._id.toString())
    throw new AppError('You can only offer your own item', 403);
  if (requested.owner.toString() === req.user._id.toString())
    throw new AppError('Cannot request your own item', 400);
  if (offered.status !== 'available' || requested.status !== 'available')
    throw new AppError('One of the items is unavailable', 400);

  const swap = await SwapRequest.create({
    sender: req.user._id,
    receiver: requested.owner,
    offeredItem,
    requestedItem,
    note,
    valueDifference: (requested.swapValue || 0) - (offered.swapValue || 0),
  });

  // Auto-create conversation context
  let convo = await Conversation.findOne({
    participants: { $all: [req.user._id, requested.owner] },
  });
  if (!convo) {
    convo = await Conversation.create({
      participants: [req.user._id, requested.owner],
      listing: requestedItem,
      swap: swap._id,
    });
  } else {
    convo.swap = swap._id;
    convo.listing = requestedItem;
    await convo.save();
  }

  await createNotification({
    user: requested.owner,
    type: 'swap_request',
    message: `${req.user.name} wants to swap for "${requested.title}"`,
    link: `/swaps/${swap._id}`,
    meta: { swap: swap._id },
  });

  res.status(201).json({ success: true, swap, conversation: convo });
});

exports.getMySwaps = asyncHandler(async (req, res) => {
  const { role = 'all', status } = req.query;
  const filter = {};
  if (role === 'sent') filter.sender = req.user._id;
  else if (role === 'received') filter.receiver = req.user._id;
  else filter.$or = [{ sender: req.user._id }, { receiver: req.user._id }];
  if (status) filter.status = status;

  const items = await SwapRequest.find(filter)
    .populate('sender receiver', 'name avatar')
    .populate('offeredItem requestedItem')
    .sort('-createdAt');
  res.json({ success: true, items });
});

exports.getSwap = asyncHandler(async (req, res) => {
  const swap = await SwapRequest.findById(req.params.id)
    .populate('sender receiver', 'name avatar location ratingAverage')
    .populate('offeredItem requestedItem');
  if (!swap) throw new AppError('Swap not found', 404);
  const me = req.user._id.toString();
  if (swap.sender._id.toString() !== me && swap.receiver._id.toString() !== me && req.user.role !== 'admin')
    throw new AppError('Not allowed', 403);
  res.json({ success: true, swap });
});

const transition = (swap, action, userId) => {
  const isSender = swap.sender.toString() === userId.toString();
  const isReceiver = swap.receiver.toString() === userId.toString();
  if (!isSender && !isReceiver) throw new AppError('Not allowed', 403);

  switch (action) {
    case 'accept':
      if (!isReceiver) throw new AppError('Only the receiver can accept', 403);
      if (swap.status !== 'pending') throw new AppError('Swap not pending', 400);
      swap.status = 'accepted';
      break;
    case 'reject':
      if (!isReceiver) throw new AppError('Only the receiver can reject', 403);
      if (swap.status !== 'pending') throw new AppError('Swap not pending', 400);
      swap.status = 'rejected';
      break;
    case 'cancel':
      if (!isSender) throw new AppError('Only the sender can cancel', 403);
      if (!['pending', 'accepted'].includes(swap.status)) throw new AppError('Cannot cancel', 400);
      swap.status = 'cancelled';
      break;
    case 'complete':
      if (swap.status !== 'accepted') throw new AppError('Must be accepted first', 400);
      if (isSender) swap.senderConfirmed = true;
      if (isReceiver) swap.receiverConfirmed = true;
      if (swap.senderConfirmed && swap.receiverConfirmed) {
        swap.status = 'completed';
        swap.completedAt = new Date();
      }
      break;
    default:
      throw new AppError('Unknown action', 400);
  }
};

exports.updateSwapStatus = asyncHandler(async (req, res) => {
  const { action } = req.body; // accept | reject | cancel | complete
  const swap = await SwapRequest.findById(req.params.id);
  if (!swap) throw new AppError('Swap not found', 404);

  transition(swap, action, req.user._id);
  await swap.save();

  // Side-effects on listings
  if (swap.status === 'accepted') {
    await Listing.updateMany({ _id: { $in: [swap.offeredItem, swap.requestedItem] } }, { status: 'pending' });
  } else if (swap.status === 'completed') {
    await Listing.updateMany({ _id: { $in: [swap.offeredItem, swap.requestedItem] } }, { status: 'swapped' });
  } else if (['rejected', 'cancelled'].includes(swap.status)) {
    await Listing.updateMany(
      { _id: { $in: [swap.offeredItem, swap.requestedItem] }, status: 'pending' },
      { status: 'available' }
    );
  }

  const otherUser = swap.sender.toString() === req.user._id.toString() ? swap.receiver : swap.sender;
  await createNotification({
    user: otherUser,
    type: `swap_${swap.status}`,
    message: `Your swap is now ${swap.status}`,
    link: `/swaps/${swap._id}`,
    meta: { swap: swap._id },
  });

  res.json({ success: true, swap });
});

// Value balancing suggestion: returns listings of "other" owner that would balance value within tolerance
exports.getBalancingSuggestions = asyncHandler(async (req, res) => {
  const { listingId, targetValue, tolerance = 10 } = req.query;
  if (!listingId || !targetValue) throw new AppError('listingId and targetValue required', 400);
  const target = Number(targetValue);
  const tol = Number(tolerance);

  const reference = await Listing.findById(listingId);
  if (!reference) throw new AppError('Listing not found', 404);

  const suggestions = await Listing.find({
    owner: reference.owner,
    _id: { $ne: reference._id },
    status: 'available',
    swapValue: { $gte: target - tol, $lte: target + tol },
  }).limit(8);

  res.json({ success: true, suggestions });
});
