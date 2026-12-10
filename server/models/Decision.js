const mongoose = require('mongoose');

const decisionSchema = new mongoose.Schema(
  {
    workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
    channelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Channel', required: true },
    messageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Message', default: null },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, default: '', trim: true, maxlength: 2000 },
    status: {
      type: String,
      enum: ['Approved', 'Under Review', 'Superseded'],
      default: 'Approved',
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

decisionSchema.index({ workspaceId: 1, createdAt: -1 });
decisionSchema.index({ channelId: 1, createdAt: -1 });

module.exports = mongoose.model('Decision', decisionSchema);
