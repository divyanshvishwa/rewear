const Report = require('../models/Report');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

exports.create = asyncHandler(async (req, res) => {
  const { listingId, reportedUserId, reason } = req.body;
  if (!reason || (!listingId && !reportedUserId))
    throw new AppError('Reason and a target are required', 400);
  const report = await Report.create({
    reportedBy: req.user._id,
    listing: listingId,
    reportedUser: reportedUserId,
    reason,
  });
  res.status(201).json({ success: true, report });
});

exports.listMine = asyncHandler(async (req, res) => {
  const items = await Report.find({ reportedBy: req.user._id }).sort('-createdAt');
  res.json({ success: true, items });
});
