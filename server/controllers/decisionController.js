const Decision = require('../models/Decision');
const Message = require('../models/Message');
const Workspace = require('../models/Workspace');
const Notification = require('../models/Notification');
const { asyncHandler } = require('../middleware/errorHandler');
const { isWorkspaceMember, canAccessChannel } = require('../utils/access');

const getDecisions = asyncHandler(async (req, res) => {
  const { workspaceId, channelId, status } = req.query;

  const query = {};
  if (workspaceId) {
    const { isMember } = await isWorkspaceMember(workspaceId, req.user._id);
    if (!isMember) {
      return res.status(403).json({ success: false, message: 'Not a member of this workspace' });
    }
    query.workspaceId = workspaceId;
  } else {
    const workspaces = await Workspace.find({ 'members.userId': req.user._id }).select('_id').lean();
    query.workspaceId = { $in: workspaces.map((w) => w._id) };
  }

  if (channelId) query.channelId = channelId;
  if (status) query.status = status;

  const decisions = await Decision.find(query)
    .populate('channelId', 'name type workspaceId')
    .populate('createdBy', 'name email avatarColor roleTitle organization isExternal')
    .populate({
      path: 'messageId',
      select: 'content createdAt senderId parentMessageId',
      populate: { path: 'senderId', select: 'name avatarColor isExternal organization' },
    })
    .sort({ createdAt: -1 })
    .lean();

  res.json({
    success: true,
    decisions,
  });
});

const createDecision = asyncHandler(async (req, res) => {
  const { workspaceId, channelId, messageId, title, description, status = 'Approved' } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ success: false, message: 'Decision title is required' });
  }

  let resolvedChannelId = channelId;
  let resolvedWorkspaceId = workspaceId;

  if (messageId) {
    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ success: false, message: 'Source message not found' });
    }
    const access = await canAccessChannel(message.channelId, req.user._id);
    if (!access.allowed) {
      return res.status(access.status).json({ success: false, message: access.reason });
    }
    resolvedChannelId = access.channel._id;
    resolvedWorkspaceId = access.channel.workspaceId;
  } else if (resolvedChannelId) {
    const access = await canAccessChannel(resolvedChannelId, req.user._id);
    if (!access.allowed) {
      return res.status(access.status).json({ success: false, message: access.reason });
    }
    resolvedWorkspaceId = access.channel.workspaceId;
  } else {
    return res.status(400).json({ success: false, message: 'channelId or messageId is required' });
  }

  const decision = await Decision.create({
    workspaceId: resolvedWorkspaceId,
    channelId: resolvedChannelId,
    messageId: messageId || null,
    title: title.trim(),
    description: description?.trim() || '',
    status,
    createdBy: req.user._id,
  });

  if (messageId) {
    const msg = await Message.findById(messageId).select('senderId').lean();
    if (msg && msg.senderId.toString() !== req.user._id.toString()) {
      await Notification.create({
        userId: msg.senderId,
        messageId,
        channelId: resolvedChannelId,
        actorId: req.user._id,
        type: 'decision',
        summary: `${req.user.name} logged your message as a decision: "${title.trim()}"`,
      });
    }
  }

  const populated = await Decision.findById(decision._id)
    .populate('channelId', 'name type workspaceId')
    .populate('createdBy', 'name email avatarColor roleTitle organization isExternal')
    .populate({
      path: 'messageId',
      select: 'content createdAt senderId parentMessageId',
      populate: { path: 'senderId', select: 'name avatarColor isExternal organization' },
    })
    .lean();

  res.status(201).json({
    success: true,
    decision: populated,
  });
});

const updateDecision = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, description, status } = req.body;

  const decision = await Decision.findById(id);
  if (!decision) {
    return res.status(404).json({ success: false, message: 'Decision record not found' });
  }

  const { isMember } = await isWorkspaceMember(decision.workspaceId, req.user._id);
  if (!isMember) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }

  if (title !== undefined) {
    if (!title.trim()) {
      return res.status(400).json({ success: false, message: 'Decision title cannot be empty' });
    }
    decision.title = title.trim();
  }
  if (description !== undefined) decision.description = description.trim();
  if (status) decision.status = status;

  await decision.save();

  const populated = await Decision.findById(decision._id)
    .populate('channelId', 'name type workspaceId')
    .populate('createdBy', 'name email avatarColor roleTitle organization isExternal')
    .populate({
      path: 'messageId',
      select: 'content createdAt senderId parentMessageId',
      populate: { path: 'senderId', select: 'name avatarColor isExternal organization' },
    })
    .lean();

  res.json({
    success: true,
    decision: populated,
  });
});

const deleteDecision = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const decision = await Decision.findById(id);
  if (!decision) {
    return res.status(404).json({ success: false, message: 'Decision record not found' });
  }

  const { isMember } = await isWorkspaceMember(decision.workspaceId, req.user._id);
  if (!isMember) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }

  await Decision.deleteOne({ _id: decision._id });

  res.json({
    success: true,
    deletedId: id,
  });
});

module.exports = { getDecisions, createDecision, updateDecision, deleteDecision };
