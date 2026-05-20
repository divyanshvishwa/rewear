const mongoose = require('mongoose');

const STATUSES = ['pending', 'accepted', 'rejected', 'cancelled', 'completed'];

const swapRequestSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    offeredItem: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
    requestedItem: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
    note: { type: String, maxlength: 500, default: '' },
    status: { type: String, enum: STATUSES, default: 'pending', index: true },
    senderConfirmed: { type: Boolean, default: false },
    receiverConfirmed: { type: Boolean, default: false },
    valueDifference: { type: Number, default: 0 },
    completedAt: Date,
  },
  { timestamps: true }
);

swapRequestSchema.statics.STATUSES = STATUSES;

module.exports = mongoose.model('SwapRequest', swapRequestSchema);
