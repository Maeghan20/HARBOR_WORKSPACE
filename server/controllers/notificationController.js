const Notification = require('../models/Notification');
const { asyncHandler } = require('../middleware/errorHandler');

const getNotifications = asyncHandler(async (req, res) => {
  const { unreadOnly, type } = req.query;
  const query = { userId: req.user._id };

  if (unreadOnly === 'true') {
    query.readAt = null;
  }
  if (type) {
    query.type = type;
  }

  const notifications = await Notification.find(query)
    .populate('actorId', 'name email avatarColor roleTitle organization isExternal')
    .populate('channelId', 'name type workspaceId')
    .populate('messageId', 'content createdAt parentMessageId')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  const unreadCount = await Notification.countDocuments({ userId: req.user._id, readAt: null });

  res.json({
    success: true,
    notifications,
    unreadCount,
  });
});

const updateNotification = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { read } = req.body;

  const notification = await Notification.findById(id);
  if (!notification) {
    return res.status(404).json({ success: false, message: 'Notification not found' });
  }

  if (notification.userId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }

  notification.readAt = read === false ? null : new Date();
  await notification.save();

  res.json({
    success: true,
    notification,
  });
});

const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { userId: req.user._id, readAt: null },
    { $set: { readAt: new Date() } }
  );

  res.json({ success: true });
});

module.exports = { getNotifications, updateNotification, markAllRead };
