const FollowUp = require('../models/FollowUp');
const Message = require('../models/Message');
const Workspace = require('../models/Workspace');
const Notification = require('../models/Notification');
const { asyncHandler } = require('../middleware/errorHandler');
const { isWorkspaceMember, canAccessChannel } = require('../utils/access');

const getFollowUps = asyncHandler(async (req, res) => {
  const { workspaceId, status, assignedTo, dueFilter } = req.query;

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

  if (status) query.status = status;
  if (assignedTo) query.assignedTo = assignedTo;

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  if (dueFilter === 'overdue') {
    query.dueDate = { $lt: startOfToday };
    query.status = { $ne: 'Completed' };
  } else if (dueFilter === 'today') {
    query.dueDate = { $gte: startOfToday, $lte: endOfToday };
  } else if (dueFilter === 'upcoming') {
    query.dueDate = { $gt: endOfToday };
  }

  const followUps = await FollowUp.find(query)
    .populate('assignedTo', 'name email avatarColor roleTitle organization isExternal')
    .populate('createdBy', 'name email avatarColor')
    .populate('channelId', 'name type workspaceId')
    .populate({
      path: 'sourceMessageId',
      select: 'content createdAt channelId senderId',
      populate: { path: 'senderId', select: 'name avatarColor isExternal' },
    })
    .sort({ dueDate: 1 })
    .lean();

  res.json({
    success: true,
    followUps,
  });
});

const createFollowUp = asyncHandler(async (req, res) => {
  const {
    workspaceId,
    sourceMessageId,
    channelId,
    title,
    description = '',
    assignedTo,
    dueDate,
    status = 'Pending',
  } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ success: false, message: 'Follow-up title is required' });
  }
  if (!dueDate) {
    return res.status(400).json({ success: false, message: 'Due date is required' });
  }

  let resolvedWorkspaceId = workspaceId;
  let resolvedChannelId = channelId || null;

  if (sourceMessageId) {
    const message = await Message.findById(sourceMessageId);
    if (!message) {
      return res.status(404).json({ success: false, message: 'Source message not found' });
    }
    const access = await canAccessChannel(message.channelId, req.user._id);
    if (!access.allowed) {
      return res.status(access.status).json({ success: false, message: access.reason });
    }
    resolvedWorkspaceId = access.channel.workspaceId;
    resolvedChannelId = access.channel._id;
  } else {
    if (!resolvedWorkspaceId) {
      return res.status(400).json({ success: false, message: 'workspaceId is required' });
    }
    const { isMember } = await isWorkspaceMember(resolvedWorkspaceId, req.user._id);
    if (!isMember) {
      return res.status(403).json({ success: false, message: 'Not a member of this workspace' });
    }
  }

  const assigneeId = assignedTo || req.user._id;

  const followUp = await FollowUp.create({
    workspaceId: resolvedWorkspaceId,
    sourceMessageId: sourceMessageId || null,
    channelId: resolvedChannelId,
    title: title.trim(),
    description: description.trim(),
    assignedTo: assigneeId,
    dueDate: new Date(dueDate),
    status,
    createdBy: req.user._id,
  });

  if (sourceMessageId && resolvedChannelId && assigneeId.toString() !== req.user._id.toString()) {
    await Notification.create({
      userId: assigneeId,
      messageId: sourceMessageId,
      channelId: resolvedChannelId,
      actorId: req.user._id,
      type: 'followup',
      summary: `${req.user.name} assigned a follow-up to you: "${title.trim()}"`,
    });
  }

  const populated = await FollowUp.findById(followUp._id)
    .populate('assignedTo', 'name email avatarColor roleTitle organization isExternal')
    .populate('createdBy', 'name email avatarColor')
    .populate('channelId', 'name type workspaceId')
    .populate({
      path: 'sourceMessageId',
      select: 'content createdAt channelId senderId',
      populate: { path: 'senderId', select: 'name avatarColor isExternal' },
    })
    .lean();

  res.status(201).json({
    success: true,
    followUp: populated,
  });
});

const updateFollowUp = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, description, assignedTo, dueDate, status } = req.body;

  const followUp = await FollowUp.findById(id);
  if (!followUp) {
    return res.status(404).json({ success: false, message: 'Follow-up not found' });
  }

  const { isMember } = await isWorkspaceMember(followUp.workspaceId, req.user._id);
  if (!isMember) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }

  if (title !== undefined) {
    if (!title.trim()) {
      return res.status(400).json({ success: false, message: 'Follow-up title cannot be empty' });
    }
    followUp.title = title.trim();
  }
  if (description !== undefined) followUp.description = description.trim();
  if (assignedTo) followUp.assignedTo = assignedTo;
  if (dueDate) followUp.dueDate = new Date(dueDate);
  if (status) followUp.status = status;

  await followUp.save();

  const populated = await FollowUp.findById(followUp._id)
    .populate('assignedTo', 'name email avatarColor roleTitle organization isExternal')
    .populate('createdBy', 'name email avatarColor')
    .populate('channelId', 'name type workspaceId')
    .populate({
      path: 'sourceMessageId',
      select: 'content createdAt channelId senderId',
      populate: { path: 'senderId', select: 'name avatarColor isExternal' },
    })
    .lean();

  res.json({
    success: true,
    followUp: populated,
  });
});

const deleteFollowUp = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const followUp = await FollowUp.findById(id);
  if (!followUp) {
    return res.status(404).json({ success: false, message: 'Follow-up not found' });
  }

  const { isMember } = await isWorkspaceMember(followUp.workspaceId, req.user._id);
  if (!isMember) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }

  await FollowUp.deleteOne({ _id: followUp._id });

  res.json({
    success: true,
    deletedId: id,
  });
});

module.exports = { getFollowUps, createFollowUp, updateFollowUp, deleteFollowUp };
