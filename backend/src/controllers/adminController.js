const User = require('../models/User');
const Listing = require('../models/Listing');
const SwapRequest = require('../models/SwapRequest');
const Report = require('../models/Report');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

exports.stats = asyncHandler(async (_req, res) => {
  const [users, listings, swaps, reports, completedSwaps] = await Promise.all([
    User.countDocuments(),
    Listing.countDocuments(),
    SwapRequest.countDocuments(),
    Report.countDocuments({ status: 'open' }),
    SwapRequest.countDocuments({ status: 'completed' }),
  ]);

  const swapsByStatus = await SwapRequest.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const last30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const dailySignups = await User.aggregate([
    { $match: { createdAt: { $gte: last30 } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.json({
    success: true,
    stats: { users, listings, swaps, openReports: reports, completedSwaps },
    swapsByStatus,
    dailySignups,
  });
});

exports.listUsers = asyncHandler(async (req, res) => {
  const { q, page = 1, limit = 20 } = req.query;
  const filter = q ? { $or: [{ name: new RegExp(q, 'i') }, { email: new RegExp(q, 'i') }] } : {};
  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    User.find(filter).sort('-createdAt').skip(skip).limit(Number(limit)),
    User.countDocuments(filter),
  ]);
  res.json({ success: true, items, total, page: Number(page) });
});

exports.toggleUserRole = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);
  user.role = user.role === 'admin' ? 'user' : 'admin';
  await user.save();
  res.json({ success: true, user });
});

exports.deleteUser = asyncHandler(async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

exports.listListings = asyncHandler(async (req, res) => {
  const { q, status, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (q) filter.title = new RegExp(q, 'i');
  if (status) filter.status = status;
  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    Listing.find(filter).populate('owner', 'name email').sort('-createdAt').skip(skip).limit(Number(limit)),
    Listing.countDocuments(filter),
  ]);
  res.json({ success: true, items, total, page: Number(page) });
});

exports.moderateListing = asyncHandler(async (req, res) => {
  const { action } = req.body; // approve | remove
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw new AppError('Listing not found', 404);
  if (action === 'approve') {
    listing.isApproved = true;
    listing.status = 'available';
  } else if (action === 'remove') {
    listing.status = 'removed';
    listing.isApproved = false;
  }
  await listing.save();
  res.json({ success: true, listing });
});

exports.listReports = asyncHandler(async (req, res) => {
  const items = await Report.find()
    .populate('reportedBy', 'name email')
    .populate('listing', 'title images')
    .populate('reportedUser', 'name email')
    .sort('-createdAt');
  res.json({ success: true, items });
});

exports.updateReport = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.id);
  if (!report) throw new AppError('Report not found', 404);
  if (req.body.status) report.status = req.body.status;
  if (req.body.adminNote !== undefined) report.adminNote = req.body.adminNote;
  await report.save();
  res.json({ success: true, report });
});

exports.listSwaps = asyncHandler(async (req, res) => {
  const items = await SwapRequest.find()
    .populate('sender receiver', 'name email')
    .populate('offeredItem requestedItem', 'title images')
    .sort('-createdAt')
    .limit(200);
  res.json({ success: true, items });
});
