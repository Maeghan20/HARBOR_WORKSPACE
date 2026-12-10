const mongoose = require('mongoose');

const notificationPreferencesSchema = new mongoose.Schema(
  {
    mentionsOnly: { type: Boolean, default: false },
    desktopAlerts: { type: Boolean, default: true },
    dailyDigestTime: { type: String, default: '09:00' },
    muteNonPriorityChannels: { type: Boolean, default: false },
    compactMode: { type: Boolean, default: false },
    externalLinkWarnings: { type: Boolean, default: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    avatar: { type: String, default: '' },
    avatarColor: { type: String, default: '#6879A8' },
    roleTitle: { type: String, default: 'Team Member', trim: true },
    organization: { type: String, default: 'Harbor Internal', trim: true },
    isExternal: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['online', 'away', 'focus', 'offline'],
      default: 'online',
    },
    statusText: { type: String, default: '', maxlength: 100 },
    notificationPreferences: {
      type: notificationPreferencesSchema,
      default: () => ({}),
    },
  },
  { timestamps: true }
);

userSchema.index({ isExternal: 1 });

userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    _id: this._id,
    name: this.name,
    email: this.email,
    avatar: this.avatar,
    avatarColor: this.avatarColor,
    roleTitle: this.roleTitle,
    organization: this.organization,
    isExternal: this.isExternal,
    status: this.status,
    statusText: this.statusText,
    notificationPreferences: this.notificationPreferences,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);
