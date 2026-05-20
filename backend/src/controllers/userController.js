const { z } = require('zod');
const User = require('../models/User');
const Rating = require('../models/Rating');
const Listing = require('../models/Listing');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const updateProfileSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  bio: z.string().max(400).optional(),
  preferences: z.array(z.string()).optional(),
  location: z
    .object({
      city: z.string().optional(),
      country: z.string().optional(),
      coords: z.object({ coordinates: z.array(z.number()).length(2) }).optional(),
    })
    .optional(),
});

exports.schemas = { updateProfileSchema };

exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('wishlist');
  res.json({ success: true, user });
});

exports.updateMe = asyncHandler(async (req, res) => {
  const updates = { ...req.body };
  delete updates.password;
  delete updates.role;
  delete updates.email;
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  res.json({ success: true, user });
});

exports.updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('No image uploaded', 400);
  const url = req.file.path || req.file.url;
  const publicId = req.file.filename || req.file.public_id || '';
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { avatar: { url, publicId } },
    { new: true }
  );
  res.json({ success: true, user });
});

exports.getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);
  const ratings = await Rating.find({ toUser: user._id })
    .populate('fromUser', 'name avatar')
    .sort('-createdAt')
    .limit(20);
  const listings = await Listing.find({ owner: user._id, status: 'available' }).limit(12);
  res.json({ success: true, user, ratings, listings });
});

exports.toggleWishlist = asyncHandler(async (req, res) => {
  const listingId = req.params.listingId;
  const user = await User.findById(req.user._id);
  const idx = user.wishlist.findIndex((id) => id.toString() === listingId);
  let added;
  if (idx === -1) {
    user.wishlist.push(listingId);
    added = true;
    await Listing.findByIdAndUpdate(listingId, { $inc: { favoritesCount: 1 } });
  } else {
    user.wishlist.splice(idx, 1);
    added = false;
    await Listing.findByIdAndUpdate(listingId, { $inc: { favoritesCount: -1 } });
  }
  await user.save();
  res.json({ success: true, added, wishlist: user.wishlist });
});

exports.getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'wishlist',
    populate: { path: 'owner', select: 'name avatar location' },
  });
  res.json({ success: true, listings: user.wishlist });
});

exports.recordView = asyncHandler(async (req, res) => {
  const listingId = req.params.listingId;
  // Atomic: remove any existing entry for this listing, then prepend a fresh one (cap at 20).
  await User.updateOne(
    { _id: req.user._id },
    { $pull: { recentlyViewed: { listing: listingId } } }
  );
  await User.updateOne(
    { _id: req.user._id },
    {
      $push: {
        recentlyViewed: {
          $each: [{ listing: listingId, viewedAt: new Date() }],
          $position: 0,
          $slice: 20,
        },
      },
    }
  );
  res.json({ success: true });
});

exports.getRecentlyViewed = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'recentlyViewed.listing',
    populate: { path: 'owner', select: 'name avatar' },
  });
  res.json({ success: true, items: user.recentlyViewed.filter((v) => v.listing) });
});

exports.rateUser = asyncHandler(async (req, res) => {
  const { score, comment, swapId } = req.body;
  if (!score || score < 1 || score > 5) throw new AppError('Score must be 1-5', 400);
  if (req.params.id === req.user._id.toString()) throw new AppError('Cannot rate yourself', 400);

  const rating = await Rating.findOneAndUpdate(
    { fromUser: req.user._id, swap: swapId },
    { fromUser: req.user._id, toUser: req.params.id, swap: swapId, score, comment },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const agg = await Rating.aggregate([
    { $match: { toUser: rating.toUser } },
    { $group: { _id: '$toUser', avg: { $avg: '$score' }, count: { $sum: 1 } } },
  ]);
  if (agg[0]) {
    await User.findByIdAndUpdate(rating.toUser, {
      ratingAverage: Math.round(agg[0].avg * 10) / 10,
      ratingCount: agg[0].count,
    });
  }
  res.json({ success: true, rating });
});
