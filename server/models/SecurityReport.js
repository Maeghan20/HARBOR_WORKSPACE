const mongoose = require('mongoose');

const securityReportSchema = new mongoose.Schema(
  {
    workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    messageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Message', required: true },
    reason: {
      type: String,
      enum: [
        'Suspicious Link',
        'Unverified External Sender',
        'Unexpected File Attachment',
        'Sensitive Information Request',
        'Other',
      ],
      required: true,
    },
    description: { type: String, default: '', trim: true, maxlength: 1000 },
    flaggedUrl: { type: String, default: '', trim: true, maxlength: 500 },
    status: {
      type: String,
      enum: ['Open', 'Under Review', 'Resolved', 'Dismissed'],
      default: 'Open',
    },
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

securityReportSchema.index({ workspaceId: 1, status: 1, createdAt: -1 });
securityReportSchema.index({ reportedBy: 1, createdAt: -1 });

module.exports = mongoose.model('SecurityReport', securityReportSchema);
