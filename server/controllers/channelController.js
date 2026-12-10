const Channel = require('../models/Channel');
const Notification = require('../models/Notification');
const Workspace = require('../models/Workspace');
const User = require('../models/User');
const { asyncHandler } = require('../middleware/errorHandler');
const { isWorkspaceMember, canAccessChannel } = require('../utils/access');

const getChannels = asyncHandler(async (req, res) => {
  const { workspaceId } = req.query;

  let workspaceFilter;
  if (workspaceId) {
    const { isMember } = await isWorkspaceMember(workspaceId, req.user._id);
    if (!isMember) {
      return res.status(403).json({ success: false, message: 'Not a member of this workspace' });
    }
    workspaceFilter = workspaceId;
  } else {
    const workspaces = await Workspace.find({ 'members.userId': req.user._id }).select('_id').lean();
    workspaceFilter = { $in: workspaces.map((w) => w._id) };
  }

  // User sees all public channels in workspace, plus private/dm/group_dm they are a member of
  const channels = await Channel.find({
    workspaceId: workspaceFilter,
    $or: [{ type: 'public' }, { members: req.user._id }],
  })
    .populate('members', 'name email avatar avatarColor roleTitle organization isExternal status statusText')
    .sort({ type: 1, name: 1 })
    .lean();

  // Compute unread counts per channel from unread notifications
  const unreadAgg = await Notification.aggregate([
    {
      $match: {
        userId: req.user._id,
        readAt: null,
      },
    },
    {
      $group: {
        _id: '$channelId',
        count: { $sum: 1 },
      },
    },
  ]);

  const unreadMap = new Map(unreadAgg.map((item) => [item._id.toString(), item.count]));

  const enriched = channels.map((ch) => ({
    ...ch,
    unreadCount: unreadMap.get(ch._id.toString()) || 0,
    isJoined: ch.members.some((m) => m._id.toString() === req.user._id.toString()),
  }));

  res.json({
    success: true,
    channels: enriched,
  });
});

const createChannel = asyncHandler(async (req, res) => {
  const { workspaceId, name, description, type = 'public', memberIds = [] } = req.body;

  if (!workspaceId) {
    return res.status(400).json({ success: false, message: 'workspaceId is required' });
  }

  const { isMember } = await isWorkspaceMember(workspaceId, req.user._id);
  if (!isMember) {
    return res.status(403).json({ success: false, message: 'Not a member of this workspace' });
  }

  // Handle opening or creating 1:1 DM or Group DM
  if (type === 'dm' || type === 'group_dm') {
    const uniqueMembers = Array.from(
      new Set([req.user._id.toString(), ...memberIds.map((id) => id.toString())])
    );
    if (uniqueMembers.length < 2) {
      return res
        .status(400)
        .json({ success: false, message: 'Select at least one other member for a conversation' });
    }

    const existingDm = await Channel.findOne({
      workspaceId,
      type: uniqueMembers.length === 2 ? 'dm' : 'group_dm',
      members: { $all: uniqueMembers, $size: uniqueMembers.length },
    }).populate('members', 'name email avatar avatarColor roleTitle organization isExternal status statusText');

    if (existingDm) {
      return res.json({ success: true, channel: existingDm });
    }

    const memberDocs = await User.find({ _id: { $in: uniqueMembers } }).select('name').lean();
    const generatedName =
      name?.trim() ||
      memberDocs
        .filter((u) => u._id.toString() !== req.user._id.toString())
        .map((u) => u.name)
        .join(', ');

    const created = await Channel.create({
      workspaceId,
      name: generatedName || 'Direct Message',
      description: description?.trim() || '',
      type: uniqueMembers.length === 2 ? 'dm' : 'group_dm',
      members: uniqueMembers,
      createdBy: req.user._id,
    });

    const populated = await Channel.findById(created._id)
      .populate('members', 'name email avatar avatarColor roleTitle organization isExternal status statusText')
      .lean();

    return res.status(201).json({ success: true, channel: { ...populated, isJoined: true, unreadCount: 0 } });
  }

  if (!name || !name.trim()) {
    return res.status(400).json({ success: false, message: 'Channel name is required' });
  }

  const cleanName = name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-_]/g, '');

  if (!cleanName) {
    return res.status(400).json({ success: false, message: 'Channel name contains no valid characters' });
  }

  const duplicate = await Channel.findOne({ workspaceId, name: cleanName, type: { $in: ['public', 'private'] } });
  if (duplicate) {
    return res.status(409).json({ success: false, message: `Channel #${cleanName} already exists` });
  }

  const membersSet = new Set([req.user._id.toString(), ...memberIds.map((id) => id.toString())]);

  const channel = await Channel.create({
    workspaceId,
    name: cleanName,
    description: description?.trim() || '',
    type: type === 'private' ? 'private' : 'public',
    members: Array.from(membersSet),
    createdBy: req.user._id,
  });

  const populated = await Channel.findById(channel._id)
    .populate('members', 'name email avatar avatarColor roleTitle organization isExternal status statusText')
    .lean();

  res.status(201).json({
    success: true,
    channel: { ...populated, isJoined: true, unreadCount: 0 },
  });
});

const joinChannel = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const channel = await Channel.findById(id);
  if (!channel) {
    return res.status(404).json({ success: false, message: 'Channel not found' });
  }

  const { isMember } = await isWorkspaceMember(channel.workspaceId, req.user._id);
  if (!isMember) {
    return res.status(403).json({ success: false, message: 'Not a member of this workspace' });
  }

  if (channel.type !== 'public') {
    return res.status(403).json({ success: false, message: 'Cannot self-join a private conversation' });
  }

  if (!channel.members.some((m) => m.toString() === req.user._id.toString())) {
    channel.members.push(req.user._id);
    await channel.save();
  }

  const populated = await Channel.findById(channel._id)
    .populate('members', 'name email avatar avatarColor roleTitle organization isExternal status statusText')
    .lean();

  res.json({
    success: true,
    channel: { ...populated, isJoined: true },
  });
});

const markChannelRead = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const access = await canAccessChannel(id, req.user._id);
  if (!access.allowed) {
    return res.status(access.status).json({ success: false, message: access.reason });
  }

  await Notification.updateMany(
    { userId: req.user._id, channelId: id, readAt: null },
    { $set: { readAt: new Date() } }
  );

  res.json({ success: true });
});

module.exports = { getChannels, createChannel, joinChannel, markChannelRead };
