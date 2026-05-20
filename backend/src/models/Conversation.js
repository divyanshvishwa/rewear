const mongoose = require('mongoose');

// Conversation is a unique 2-user thread, optionally tied to a listing/swap context
const conversationSchema = new mongoose.Schema(
  {
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
    listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing' },
    swap: { type: mongoose.Schema.Types.ObjectId, ref: 'SwapRequest' },
    lastMessage: { type: String, default: '' },
    lastMessageAt: { type: Date, default: Date.now },
    unread: { type: Map, of: Number, default: {} }, // userId -> count
  },
  { timestamps: true }
);

conversationSchema.index({ participants: 1 });

module.exports = mongoose.model('Conversation', conversationSchema);
