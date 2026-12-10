const Message = require('../models/Message');
const Channel = require('../models/Channel');
const FocusItem = require('../models/FocusItem');
const Decision = require('../models/Decision');
const FollowUp = require('../models/FollowUp');
const Notification = require('../models/Notification');
const Workspace = require('../models/Workspace');
const User = require('../models/User');
const { asyncHandler } = require('../middleware/errorHandler');
const { canAccessChannel } = require('../utils/access');
const { extractLinks } = require('../utils/linkUtils');

const enrichMessages = async (messages, userId) => {
  if (!messages.length) return [];
  const messageIds = messages.map((m) => m._id);

  const [replyCounts, focusItems, decisions, followUps] = await Promise.all([
    Message.aggregate([
      { $match: { parentMessageId: { $in: messageIds } } },
      { $group: { _id: '$parentMessageId', count: { $sum: 1 }, lastReplyAt: { $max: '$createdAt' } } },
    ]),
    FocusItem.find({ userId, messageId: { $in: messageIds } }).lean(),
    Decision.find({ messageId: { $in: messageIds } }).select('_id title messageId status').lean(),
    FollowUp.find({ sourceMessageId: { $in: messageIds } }).select('_id title sourceMessageId status').lean(),
  ]);

  const replyMap = new Map(replyCounts.map((r) => [r._id.toString(), r]));
  const focusMap = new Map(focusItems.map((f) => [f.messageId.toString(), f]));
  const decisionMap = new Map(decisions.map((d) => [d.messageId.toString(), d]));
  const followUpMap = new Map();
  for (const fu of followUps) {
    const key = fu.sourceMessageId.toString();
    if (!followUpMap.has(key)) followUpMap.set(key, []);
    followUpMap.get(key).push(fu);
  }

  return messages.map((m) => {
    const idStr = m._id.toString();
    const replyInfo = replyMap.get(idStr);
    const focus = focusMap.get(idStr);
    const decision = decisionMap.get(idStr);
    return {
      ...m,
      replyCount: replyInfo ? replyInfo.count : 0,
      lastReplyAt: replyInfo ? replyInfo.lastReplyAt : null,
      links: extractLinks(m.content),
      focusItem: focus || null,
      decision: decision || null,
      followUps: followUpMap.get(idStr) || [],
    };
  });
};

const getChannelMessages = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const access = await canAccessChannel(id, req.user._id);
  if (!access.allowed) {
    return res.status(access.status).json({ success: false, message: access.reason });
  }

  const messages = await Message.find({ channelId: id, parentMessageId: null })
    .populate('senderId', 'name email avatar avatarColor roleTitle organization isExternal status')
    .populate('mentions', 'name email isExternal')
    .sort({ createdAt: 1 })
    .lean();

  const enriched = await enrichMessages(messages, req.user._id);

  res.json({
    success: true,
    messages: enriched,
  });
});

const resolveMentionIds = async (workspaceId, content, explicitMentions) => {
  const ids = new Set(Array.isArray(explicitMentions) ? explicitMentions.map(String) : []);
  if (content && content.includes('@')) {
    const ws = await Workspace.findById(workspaceId).select('members').lean();
    if (ws) {
      const memberIds = ws.members.map((m) => m.userId);
      const users = await User.find({ _id: { $in: memberIds } }).select('name').lean();
      const lowerContent = content.toLowerCase();
      for (const u of users) {
        if (lowerContent.includes(`@${u.name.toLowerCase()}`)) {
          ids.add(u._id.toString());
        }
      }
    }
  }
  return Array.from(ids);
};

const createMessage = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { content = '', mentions } = req.body;
  const access = await canAccessChannel(id, req.user._id);
  if (!access.allowed) {
    return res.status(access.status).json({ success: false, message: access.reason });
  }

  const trimmed = content.trim();
  const files = req.files || [];

  if (!trimmed && files.length === 0) {
    return res.status(400).json({ success: false, message: 'Message content or attachment is required' });
  }

  // Ensure sender joins public channel automatically when posting
  if (
    access.channel.type === 'public' &&
    !access.channel.members.some((m) => m.toString() === req.user._id.toString())
  ) {
    access.channel.members.push(req.user._id);
  }

  let parsedMentions = [];
  if (typeof mentions === 'string') {
    try {
      parsedMentions = JSON.parse(mentions);
    } catch {
      parsedMentions = [];
    }
  } else if (Array.isArray(mentions)) {
    parsedMentions = mentions;
  }

  const mentionIds = await resolveMentionIds(access.channel.workspaceId, trimmed, parsedMentions);

  const attachments = files.map((file) => ({
    filename: file.filename,
    originalName: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
    url: `/uploads/${file.filename}`,
  }));

  const created = await Message.create({
    channelId: id,
    senderId: req.user._id,
    content: trimmed,
    parentMessageId: null,
    mentions: mentionIds,
    attachments,
  });

  access.channel.lastActivityAt = new Date();
  await access.channel.save();

  // Create notifications for mentioned users (excluding sender)
  const notifyUsers = mentionIds.filter((uid) => uid.toString() !== req.user._id.toString());
  if (notifyUsers.length > 0) {
    await Notification.insertMany(
      notifyUsers.map((uid) => ({
        userId: uid,
        messageId: created._id,
        channelId: id,
        actorId: req.user._id,
        type: 'mention',
        summary: `${req.user.name} mentioned you in #${access.channel.name}`,
      }))
    );
  }

  const populated = await Message.findById(created._id)
    .populate('senderId', 'name email avatar avatarColor roleTitle organization isExternal status')
    .populate('mentions', 'name email isExternal')
    .lean();

  const [enriched] = await enrichMessages([populated], req.user._id);

  res.status(201).json({
    success: true,
    message: enriched,
  });
});

const updateMessage = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { content } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ success: false, message: 'Message content cannot be empty' });
  }

  const message = await Message.findById(id);
  if (!message) {
    return res.status(404).json({ success: false, message: 'Message not found' });
  }

  if (message.senderId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'You can only edit your own messages' });
  }

  message.content = content.trim();
  message.editedAt = new Date();
  await message.save();

  const populated = await Message.findById(message._id)
    .populate('senderId', 'name email avatar avatarColor roleTitle organization isExternal status')
    .populate('mentions', 'name email isExternal')
    .lean();

  const [enriched] = await enrichMessages([populated], req.user._id);

  res.json({
    success: true,
    message: enriched,
  });
});

const deleteMessage = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const message = await Message.findById(id);
  if (!message) {
    return res.status(404).json({ success: false, message: 'Message not found' });
  }

  if (message.senderId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'You can only delete your own messages' });
  }

  const replies = await Message.find({ parentMessageId: message._id }).select('_id').lean();
  const idsToDelete = [message._id, ...replies.map((r) => r._id)];

  await Promise.all([
    Message.deleteMany({ _id: { $in: idsToDelete } }),
    FocusItem.deleteMany({ messageId: { $in: idsToDelete } }),
    Notification.deleteMany({ messageId: { $in: idsToDelete } }),
  ]);

  res.json({
    success: true,
    deletedId: id,
  });
});

const toggleReaction = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { key } = req.body;

  if (!key || !key.trim()) {
    return res.status(400).json({ success: false, message: 'Reaction key is required' });
  }

  const message = await Message.findById(id);
  if (!message) {
    return res.status(404).json({ success: false, message: 'Message not found' });
  }

  const access = await canAccessChannel(message.channelId, req.user._id);
  if (!access.allowed) {
    return res.status(access.status).json({ success: false, message: access.reason });
  }

  const cleanKey = key.trim().toLowerCase();
  const existingReaction = message.reactions.find((r) => r.key === cleanKey);

  if (existingReaction) {
    const userIndex = existingReaction.users.findIndex(
      (uid) => uid.toString() === req.user._id.toString()
    );
    if (userIndex > -1) {
      existingReaction.users.splice(userIndex, 1);
      if (existingReaction.users.length === 0) {
        message.reactions = message.reactions.filter((r) => r.key !== cleanKey);
      }
    } else {
      existingReaction.users.push(req.user._id);
    }
  } else {
    message.reactions.push({ key: cleanKey, users: [req.user._id] });
  }

  await message.save();

  const populated = await Message.findById(message._id)
    .populate('senderId', 'name email avatar avatarColor roleTitle organization isExternal status')
    .populate('mentions', 'name email isExternal')
    .lean();

  const [enriched] = await enrichMessages([populated], req.user._id);

  res.json({
    success: true,
    message: enriched,
  });
});

const getThreadReplies = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const parent = await Message.findById(id)
    .populate('senderId', 'name email avatar avatarColor roleTitle organization isExternal status')
    .populate('mentions', 'name email isExternal')
    .lean();

  if (!parent) {
    return res.status(404).json({ success: false, message: 'Thread message not found' });
  }

  const access = await canAccessChannel(parent.channelId, req.user._id);
  if (!access.allowed) {
    return res.status(access.status).json({ success: false, message: access.reason });
  }

  const replies = await Message.find({ parentMessageId: id })
    .populate('senderId', 'name email avatar avatarColor roleTitle organization isExternal status')
    .populate('mentions', 'name email isExternal')
    .sort({ createdAt: 1 })
    .lean();

  const enrichedParentList = await enrichMessages([parent], req.user._id);
  const enrichedReplies = await enrichMessages(replies, req.user._id);

  res.json({
    success: true,
    parent: enrichedParentList[0],
    replies: enrichedReplies,
  });
});

const createThreadReply = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { content = '', mentions } = req.body;

  const parent = await Message.findById(id);
  if (!parent) {
    return res.status(404).json({ success: false, message: 'Parent message not found' });
  }

  const access = await canAccessChannel(parent.channelId, req.user._id);
  if (!access.allowed) {
    return res.status(access.status).json({ success: false, message: access.reason });
  }

  const trimmed = content.trim();
  const files = req.files || [];
  if (!trimmed && files.length === 0) {
    return res.status(400).json({ success: false, message: 'Reply content is required' });
  }

  let parsedMentions = [];
  if (typeof mentions === 'string') {
    try {
      parsedMentions = JSON.parse(mentions);
    } catch {
      parsedMentions = [];
    }
  } else if (Array.isArray(mentions)) {
    parsedMentions = mentions;
  }

  const mentionIds = await resolveMentionIds(access.channel.workspaceId, trimmed, parsedMentions);
  const attachments = files.map((file) => ({
    filename: file.filename,
    originalName: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
    url: `/uploads/${file.filename}`,
  }));

  const reply = await Message.create({
    channelId: parent.channelId,
    senderId: req.user._id,
    content: trimmed,
    parentMessageId: parent._id,
    mentions: mentionIds,
    attachments,
  });

  access.channel.lastActivityAt = new Date();
  await access.channel.save();

  // Notify parent message author & mentioned users
  const notifySet = new Set(mentionIds.map(String));
  notifySet.add(parent.senderId.toString());
  notifySet.delete(req.user._id.toString());

  if (notifySet.size > 0) {
    await Notification.insertMany(
      Array.from(notifySet).map((uid) => ({
        userId: uid,
        messageId: reply._id,
        channelId: parent.channelId,
        actorId: req.user._id,
        type: 'reply',
        summary: `${req.user.name} replied in a thread in #${access.channel.name}`,
      }))
    );
  }

  const populated = await Message.findById(reply._id)
    .populate('senderId', 'name email avatar avatarColor roleTitle organization isExternal status')
    .populate('mentions', 'name email isExternal')
    .lean();

  const [enriched] = await enrichMessages([populated], req.user._id);

  res.status(201).json({
    success: true,
    reply: enriched,
  });
});

module.exports = {
  getChannelMessages,
  createMessage,
  updateMessage,
  deleteMessage,
  toggleReaction,
  getThreadReplies,
  createThreadReply,
};
