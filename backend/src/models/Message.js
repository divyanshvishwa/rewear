const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    conversation: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true, index: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, default: '' },
    images: [{ url: String, publicId: String }],
    offer: {
      amount: Number,
      note: String,
      accepted: { type: Boolean, default: false },
    },
    seen: { type: Boolean, default: false },
    seenAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Message', messageSchema);
