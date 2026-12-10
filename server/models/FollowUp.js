const mongoose = require('mongoose');

const followUpSchema = new mongoose.Schema(
  {
    workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
    sourceMessageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Message', default: null },
    channelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Channel', default: null },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, default: '', trim: true, maxlength: 1500 },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    dueDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Completed'],
      default: 'Pending',
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

followUpSchema.index({ workspaceId: 1, status: 1, dueDate: 1 });
followUpSchema.index({ assignedTo: 1, status: 1 });

module.exports = mongoose.model('FollowUp', followUpSchema);
