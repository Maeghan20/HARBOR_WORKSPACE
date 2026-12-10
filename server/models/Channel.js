const mongoose = require('mongoose');

const channelSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, default: '', maxlength: 300 },
    type: {
      type: String,
      enum: ['public', 'private', 'dm', 'group_dm'],
      default: 'public',
    },
    workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    lastActivityAt: { type: Date, default: Date.now },
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

channelSchema.index({ workspaceId: 1, type: 1 });
channelSchema.index({ members: 1 });
channelSchema.index({ workspaceId: 1, lastActivityAt: -1 });

module.exports = mongoose.model('Channel', channelSchema);
