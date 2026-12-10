const SecurityReport = require('../models/SecurityReport');
const Message = require('../models/Message');
const Workspace = require('../models/Workspace');
const User = require('../models/User');
const { asyncHandler } = require('../middleware/errorHandler');
const { isWorkspaceMember, canAccessChannel } = require('../utils/access');

const getSecurityReports = asyncHandler(async (req, res) => {
  const { workspaceId, status } = req.query;

  const query = {};
  let wsIdFilter;

  if (workspaceId) {
    const { isMember } = await isWorkspaceMember(workspaceId, req.user._id);
    if (!isMember) {
      return res.status(403).json({ success: false, message: 'Not a member of this workspace' });
    }
    query.workspaceId = workspaceId;
    wsIdFilter = workspaceId;
  } else {
    const workspaces = await Workspace.find({ 'members.userId': req.user._id }).select('_id').lean();
    const ids = workspaces.map((w) => w._id);
    query.workspaceId = { $in: ids };
    wsIdFilter = { $in: ids };
  }

  if (status) {
    query.status = status;
  }

  const reports = await SecurityReport.find(query)
    .populate('reportedBy', 'name email avatarColor organization isExternal')
    .populate({
      path: 'messageId',
      select: 'content createdAt channelId senderId attachments',
      populate: [
        { path: 'senderId', select: 'name email avatarColor organization isExternal' },
        { path: 'channelId', select: 'name type workspaceId' },
      ],
    })
    .sort({ createdAt: -1 })
    .lean();

  // Also fetch external collaborators in the workspace for visibility in Security Centre
  const workspaces = await Workspace.find(
    workspaceId ? { _id: workspaceId } : { _id: wsIdFilter }
  )
    .select('members')
    .lean();

  const memberIds = Array.from(
    new Set(workspaces.flatMap((w) => w.members.map((m) => m.userId.toString())))
  );

  const externalUsers = await User.find({
    _id: { $in: memberIds },
    isExternal: true,
  })
    .select('name email avatarColor roleTitle organization isExternal status')
    .lean();

  res.json({
    success: true,
    reports,
    externalUsers,
  });
});

const createSecurityReport = asyncHandler(async (req, res) => {
  const { messageId, reason, description = '', flaggedUrl = '' } = req.body;

  if (!messageId || !reason) {
    return res.status(400).json({ success: false, message: 'messageId and reason are required' });
  }

  const message = await Message.findById(messageId);
  if (!message) {
    return res.status(404).json({ success: false, message: 'Reported message not found' });
  }

  const access = await canAccessChannel(message.channelId, req.user._id);
  if (!access.allowed) {
    return res.status(access.status).json({ success: false, message: access.reason });
  }

  const report = await SecurityReport.create({
    workspaceId: access.channel.workspaceId,
    reportedBy: req.user._id,
    messageId,
    reason,
    description: description.trim(),
    flaggedUrl: flaggedUrl.trim(),
    status: 'Open',
  });

  const populated = await SecurityReport.findById(report._id)
    .populate('reportedBy', 'name email avatarColor organization isExternal')
    .populate({
      path: 'messageId',
      select: 'content createdAt channelId senderId attachments',
      populate: [
        { path: 'senderId', select: 'name email avatarColor organization isExternal' },
        { path: 'channelId', select: 'name type workspaceId' },
      ],
    })
    .lean();

  res.status(201).json({
    success: true,
    report: populated,
  });
});

const updateSecurityReport = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const report = await SecurityReport.findById(id);
  if (!report) {
    return res.status(404).json({ success: false, message: 'Security report not found' });
  }

  const { isMember } = await isWorkspaceMember(report.workspaceId, req.user._id);
  if (!isMember) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }

  if (status) {
    report.status = status;
  }
  await report.save();

  const populated = await SecurityReport.findById(report._id)
    .populate('reportedBy', 'name email avatarColor organization isExternal')
    .populate({
      path: 'messageId',
      select: 'content createdAt channelId senderId attachments',
      populate: [
        { path: 'senderId', select: 'name email avatarColor organization isExternal' },
        { path: 'channelId', select: 'name type workspaceId' },
      ],
    })
    .lean();

  res.json({
    success: true,
    report: populated,
  });
});

module.exports = { getSecurityReports, createSecurityReport, updateSecurityReport };
