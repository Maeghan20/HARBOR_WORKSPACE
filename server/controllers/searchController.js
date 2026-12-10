const Message = require('../models/Message');
const { asyncHandler } = require('../middleware/errorHandler');
const { getAccessibleChannelsForUser } = require('../utils/access');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const searchMessages = asyncHandler(async (req, res) => {
  const { q = '', channelId, senderId, startDate, endDate, workspaceId } = req.query;

  const accessibleChannels = await getAccessibleChannelsForUser(workspaceId || null, req.user._id);
  const accessibleIds = accessibleChannels.map((c) => c._id.toString());

  if (accessibleIds.length === 0) {
    return res.json({ success: true, results: [], grouped: [], total: 0 });
  }

  const query = {};

  if (channelId) {
    if (!accessibleIds.includes(channelId.toString())) {
      return res.status(403).json({ success: false, message: 'Access denied to selected channel' });
    }
    query.channelId = channelId;
  } else {
    query.channelId = { $in: accessibleIds };
  }

  if (senderId) {
    query.senderId = senderId;
  }

  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) {
      query.createdAt.$gte = new Date(startDate);
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      query.createdAt.$lte = end;
    }
  }

  const trimmedQ = q.trim();
  if (trimmedQ) {
    query.content = { $regex: escapeRegex(trimmedQ), $options: 'i' };
  }

  const messages = await Message.find(query)
    .populate('senderId', 'name email avatar avatarColor roleTitle organization isExternal')
    .populate('channelId', 'name type workspaceId members')
    .sort({ createdAt: -1 })
    .limit(80)
    .lean();

  // Group results by conversation (channelId)
  const groupedMap = new Map();
  for (const msg of messages) {
    if (!msg.channelId) continue;
    const chId = msg.channelId._id.toString();
    if (!groupedMap.has(chId)) {
      groupedMap.set(chId, {
        channel: msg.channelId,
        messages: [],
      });
    }
    groupedMap.get(chId).messages.push(msg);
  }

  res.json({
    success: true,
    total: messages.length,
    results: messages,
    grouped: Array.from(groupedMap.values()),
  });
});

module.exports = { searchMessages };
