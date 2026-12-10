const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Workspace = require('../models/Workspace');
const Channel = require('../models/Channel');
const { asyncHandler } = require('../middleware/errorHandler');

const signToken = (userId) => {
  const secret = process.env.JWT_SECRET || 'harbor_dev_jwt_secret_2026_change_in_prod';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign({ id: userId }, secret, { expiresIn });
};

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  const token = signToken(user._id);
  res.json({
    success: true,
    token,
    user: user.toSafeObject(),
  });
});

const register = asyncHandler(async (req, res) => {
  const { name, email, password, roleTitle, organization } = req.body;
  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ success: false, message: 'Name, email, and password are required' });
  }
  if (password.length < 6) {
    return res
      .status(400)
      .json({ success: false, message: 'Password must be at least 6 characters' });
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    return res
      .status(409)
      .json({ success: false, message: 'An account with this email already exists' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const palette = ['#6879A8', '#4F7A72', '#8A6B9E', '#A87654', '#5A7696'];
  const avatarColor = palette[Math.floor(Math.random() * palette.length)];

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    avatarColor,
    roleTitle: roleTitle?.trim() || 'Workspace Member',
    organization: organization?.trim() || 'Harbor Internal',
    isExternal: Boolean(
      organization && !organization.toLowerCase().includes('harbor')
    ),
    status: 'online',
  });

  // Attach new user to existing workspaces and public channels so the app is immediately usable
  const workspaces = await Workspace.find();
  for (const ws of workspaces) {
    ws.members.push({ userId: user._id, role: 'member' });
    await ws.save();
    await Channel.updateMany(
      { workspaceId: ws._id, type: 'public' },
      { $addToSet: { members: user._id } }
    );
  }

  const token = signToken(user._id);
  res.status(201).json({
    success: true,
    token,
    user: user.toSafeObject(),
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: req.user.toSafeObject(),
  });
});

module.exports = { login, register, getMe };
