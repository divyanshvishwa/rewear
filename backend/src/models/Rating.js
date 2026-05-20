const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema(
  {
    fromUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    toUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    swap: { type: mongoose.Schema.Types.ObjectId, ref: 'SwapRequest' },
    score: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, maxlength: 400, default: '' },
  },
  { timestamps: true }
);

ratingSchema.index({ fromUser: 1, swap: 1 }, { unique: true, partialFilterExpression: { swap: { $exists: true } } });

module.exports = mongoose.model('Rating', ratingSchema);
