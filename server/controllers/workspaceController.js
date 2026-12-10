const Workspace = require('../models/Workspace');
const { asyncHandler } = require('../middleware/errorHandler');
const { isWorkspaceMember } = require('../utils/access');

const getWorkspaces = asyncHandler(async (req, res) => {
  const workspaces = await Workspace.find({ 'members.userId': req.user._id })
    .populate('members.userId', 'name email avatar avatarColor roleTitle organization isExternal status statusText')
    .sort({ createdAt: 1 })
    .lean();

  res.json({
    success: true,
    workspaces,
  });
});

const getWorkspaceMembers = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { isMember } = await isWorkspaceMember(id, req.user._id);
  if (!isMember) {
    return res.status(403).json({ success: false, message: 'Access denied to this workspace' });
  }

  const workspace = await Workspace.findById(id)
    .populate('members.userId', 'name email avatar avatarColor roleTitle organization isExternal status statusText')
    .lean();

  const members = (workspace?.members || []).map((m) => ({
    ...m.userId,
    workspaceRole: m.role,
  }));

  res.json({
    success: true,
    members,
  });
});

module.exports = { getWorkspaces, getWorkspaceMembers };
