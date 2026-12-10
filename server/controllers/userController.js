const { asyncHandler } = require('../middleware/errorHandler');

const getPreferences = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: req.user.toSafeObject(),
    preferences: req.user.notificationPreferences,
  });
});

const updatePreferences = asyncHandler(async (req, res) => {
  const { name, roleTitle, status, statusText, notificationPreferences } = req.body;

  if (name !== undefined) {
    if (!name.trim()) {
      return res.status(400).json({ success: false, message: 'Name cannot be empty' });
    }
    req.user.name = name.trim();
  }
  if (roleTitle !== undefined) req.user.roleTitle = roleTitle.trim();
  if (status && ['online', 'away', 'focus', 'offline'].includes(status)) {
    req.user.status = status;
  }
  if (statusText !== undefined) req.user.statusText = statusText.trim();

  if (notificationPreferences && typeof notificationPreferences === 'object') {
    const current = req.user.notificationPreferences?.toObject
      ? req.user.notificationPreferences.toObject()
      : req.user.notificationPreferences || {};
    req.user.notificationPreferences = {
      ...current,
      ...notificationPreferences,
    };
  }

  await req.user.save();

  res.json({
    success: true,
    user: req.user.toSafeObject(),
    preferences: req.user.notificationPreferences,
  });
});

module.exports = { getPreferences, updatePreferences };
