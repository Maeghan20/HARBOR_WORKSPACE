const mongoose = require('mongoose');

const focusItemSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    messageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Message', required: true },
    priority: {
      type: String,
      enum: ['High', 'Medium', 'Low'],
      default: 'Medium',
    },
    category: {
      type: String,
      enum: ['Action Required', 'Mention', 'Decision', 'Follow-up', 'Reading'],
      default: 'Action Required',
    },
    status: {
      type: String,
      enum: ['pending', 'snoozed', 'completed'],
      default: 'pending',
    },
    snoozedUntil: { type: Date, default: null },
    notes: { type: String, default: '', maxlength: 500 },
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

focusItemSchema.index({ userId: 1, status: 1, priority: 1 });
focusItemSchema.index({ userId: 1, messageId: 1 }, { unique: true });

module.exports = mongoose.model('FocusItem', focusItemSchema);
