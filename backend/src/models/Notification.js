const mongoose = require('mongoose');

const TYPES = [
  'swap_request',
  'swap_accepted',
  'swap_rejected',
  'swap_cancelled',
  'swap_completed',
  'new_message',
  'listing_approved',
  'listing_removed',
  'system',
];

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: TYPES, required: true },
    message: { type: String, required: true },
    link: { type: String, default: '' },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.statics.TYPES = TYPES;

module.exports = mongoose.model('Notification', notificationSchema);
