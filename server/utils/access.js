const Workspace = require('../models/Workspace');
const Channel = require('../models/Channel');

const isWorkspaceMember = async (workspaceId, userId) => {
  const workspace = await Workspace.findById(workspaceId).lean();
  if (!workspace) return { workspace: null, isMember: false };
  const isMember = workspace.members.some((m) => m.userId.toString() === userId.toString());
  return { workspace, isMember };
};

const canAccessChannel = async (channelId, userId) => {
  const channel = await Channel.findById(channelId);
  if (!channel) return { channel: null, allowed: false, reason: 'Channel not found', status: 404 };

  const { isMember } = await isWorkspaceMember(channel.workspaceId, userId);
  if (!isMember) {
    return { channel: null, allowed: false, reason: 'Not a member of this workspace', status: 403 };
  }

  if (channel.type === 'public') {
    return { channel, allowed: true };
  }

  const inChannel = channel.members.some((id) => id.toString() === userId.toString());
  if (!inChannel) {
    return { channel: null, allowed: false, reason: 'Access denied to this conversation', status: 403 };
  }

  return { channel, allowed: true };
};

const getAccessibleChannelsForUser = async (workspaceId, userId) => {
  const query = {
    $or: [{ type: 'public' }, { members: userId }],
  };
  if (workspaceId) {
    query.workspaceId = workspaceId;
  } else {
    const workspaces = await Workspace.find({ 'members.userId': userId }).select('_id').lean();
    query.workspaceId = { $in: workspaces.map((w) => w._id) };
  }
  return Channel.find(query).lean();
};

module.exports = {
  isWorkspaceMember,
  canAccessChannel,
  getAccessibleChannelsForUser,
};
