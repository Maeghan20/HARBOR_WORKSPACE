const FocusItem = require('../models/FocusItem');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const FollowUp = require('../models/FollowUp');
const { asyncHandler } = require('../middleware/errorHandler');
const { canAccessChannel, getAccessibleChannelsForUser } = require('../utils/access');

const getFocusItems = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();

  // Wake up expired snoozed items automatically using rule-based check
  await FocusItem.updateMany(
    { userId, status: 'snoozed', snoozedUntil: { $lte: now } },
    { $set: { status: 'pending', snoozedUntil: null } }
  );

  const items = await FocusItem.find({ userId })
    .populate({
      path: 'messageId',
      populate: [
        { path: 'senderId', select: 'name email avatar avatarColor roleTitle organization isExternal status' },
        { path: 'channelId', select: 'name type workspaceId' },
      ],
    })
    .sort({ createdAt: -1 })
    .lean();

  const validItems = items.filter((item) => item.messageId);

  // Rule-based Daily Digest & Queue insights from MongoDB data
  const accessibleChannels = await getAccessibleChannelsForUser(null, userId);
  const accessibleChannelIds = accessibleChannels.map((c) => c._id);

  const [unreadMentions, pendingFollowUps, recentQuestionMessages] = await Promise.all([
    Notification.find({ userId, type: 'mention', readAt: null })
      .populate('actorId', 'name avatarColor isExternal organization')
      .populate('channelId', 'name type workspaceId')
      .populate({
        path: 'messageId',
        select: 'content createdAt channelId senderId',
        populate: { path: 'senderId', select: 'name avatarColor isExternal' },
      })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean(),
    FollowUp.find({ assignedTo: userId, status: { $ne: 'Completed' } })
      .populate('channelId', 'name workspaceId')
      .sort({ dueDate: 1 })
      .limit(10)
      .lean(),
    // Messages from others containing a question mark that user hasn't saved yet
    Message.find({
      channelId: { $in: accessibleChannelIds },
      senderId: { $ne: userId },
      parentMessageId: null,
      content: /\?/,
    })
      .populate('senderId', 'name avatarColor organization isExternal')
      .populate('channelId', 'name type workspaceId')
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  const savedMessageIds = new Set(validItems.map((i) => i.messageId._id.toString()));
  const messagesRequiringReply = recentQuestionMessages.filter(
    (msg) => !savedMessageIds.has(msg._id.toString())
  );

  const summary = {
    totalPending: validItems.filter((i) => i.status === 'pending').length,
    highPriority: validItems.filter((i) => i.status === 'pending' && i.priority === 'High').length,
    snoozedCount: validItems.filter((i) => i.status === 'snoozed').length,
    completedCount: validItems.filter((i) => i.status === 'completed').length,
    unreadMentionsCount: unreadMentions.length,
    pendingFollowUpsCount: pendingFollowUps.length,
    needsReplyCount: messagesRequiringReply.length,
  };

  res.json({
    success: true,
    items: validItems,
    unreadMentions,
    messagesRequiringReply,
    pendingFollowUps,
    summary,
  });
});

const createFocusItem = asyncHandler(async (req, res) => {
  const { messageId, priority = 'Medium', category = 'Action Required', notes = '' } = req.body;
  if (!messageId) {
    return res.status(400).json({ success: false, message: 'messageId is required' });
  }

  const message = await Message.findById(messageId);
  if (!message) {
    return res.status(404).json({ success: false, message: 'Message not found' });
  }

  const access = await canAccessChannel(message.channelId, req.user._id);
  if (!access.allowed) {
    return res.status(access.status).json({ success: false, message: access.reason });
  }

  let focusItem = await FocusItem.findOne({ userId: req.user._id, messageId });
  if (focusItem) {
    focusItem.priority = priority;
    focusItem.category = category;
    focusItem.status = 'pending';
    focusItem.snoozedUntil = null;
    if (notes) focusItem.notes = notes;
    await focusItem.save();
  } else {
    focusItem = await FocusItem.create({
      userId: req.user._id,
      messageId,
      priority,
      category,
      status: 'pending',
      notes,
    });
  }

  const populated = await FocusItem.findById(focusItem._id)
    .populate({
      path: 'messageId',
      populate: [
        { path: 'senderId', select: 'name email avatar avatarColor roleTitle organization isExternal status' },
        { path: 'channelId', select: 'name type workspaceId' },
      ],
    })
    .lean();

  res.status(201).json({
    success: true,
    item: populated,
  });
});

const updateFocusItem = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { priority, category, status, snoozedUntil, notes } = req.body;

  const focusItem = await FocusItem.findById(id);
  if (!focusItem) {
    return res.status(404).json({ success: false, message: 'Focus item not found' });
  }

  if (focusItem.userId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'You can only update your own focus items' });
  }

  if (priority) focusItem.priority = priority;
  if (category) focusItem.category = category;
  if (notes !== undefined) focusItem.notes = notes;

  if (status) {
    focusItem.status = status;
    if (status === 'snoozed') {
      if (!snoozedUntil) {
        return res.status(400).json({ success: false, message: 'snoozedUntil date/time is required when snoozing' });
      }
      focusItem.snoozedUntil = new Date(snoozedUntil);
    } else {
      focusItem.snoozedUntil = null;
    }
  } else if (snoozedUntil) {
    focusItem.status = 'snoozed';
    focusItem.snoozedUntil = new Date(snoozedUntil);
  }

  await focusItem.save();

  const populated = await FocusItem.findById(focusItem._id)
    .populate({
      path: 'messageId',
      populate: [
        { path: 'senderId', select: 'name email avatar avatarColor roleTitle organization isExternal status' },
        { path: 'channelId', select: 'name type workspaceId' },
      ],
    })
    .lean();

  res.json({
    success: true,
    item: populated,
  });
});

const deleteFocusItem = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const focusItem = await FocusItem.findById(id);
  if (!focusItem) {
    return res.status(404).json({ success: false, message: 'Focus item not found' });
  }

  if (focusItem.userId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'You can only remove your own focus items' });
  }

  // Only remove the FocusItem record; the original Message remains untouched
  await FocusItem.deleteOne({ _id: focusItem._id });

  res.json({
    success: true,
    deletedId: id,
  });
});

module.exports = {
  getFocusItems,
  createFocusItem,
  updateFocusItem,
  deleteFocusItem,
};
