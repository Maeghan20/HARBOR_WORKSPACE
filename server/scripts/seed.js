const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env') });

const User = require('../models/User');
const Workspace = require('../models/Workspace');
const Channel = require('../models/Channel');
const Message = require('../models/Message');
const FocusItem = require('../models/FocusItem');
const Decision = require('../models/Decision');
const FollowUp = require('../models/FollowUp');
const Notification = require('../models/Notification');
const SecurityReport = require('../models/SecurityReport');

const hoursAgo = (h) => new Date(Date.now() - h * 60 * 60 * 1000);
const daysFromNow = (d) => new Date(Date.now() + d * 24 * 60 * 60 * 1000);

async function seed() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/harbor_workspace';
  await mongoose.connect(uri);
  console.log('Connected to MongoDB for seeding...');

  await Promise.all([
    User.deleteMany({}),
    Workspace.deleteMany({}),
    Channel.deleteMany({}),
    Message.deleteMany({}),
    FocusItem.deleteMany({}),
    Decision.deleteMany({}),
    FollowUp.deleteMany({}),
    Notification.deleteMany({}),
    SecurityReport.deleteMany({}),
  ]);

  const passwordHash = await bcrypt.hash('Demo123!', 10);

  const [maya, liam, priya, daniel, elena, marcus] = await User.insertMany([
    {
      name: 'Maya Lin',
      email: 'demo@workspace.local',
      passwordHash,
      avatarColor: '#6879A8',
      roleTitle: 'Product Lead',
      organization: 'Harbor Internal',
      isExternal: false,
      status: 'online',
      statusText: 'Reviewing Q4 release milestones',
      notificationPreferences: {
        mentionsOnly: false,
        desktopAlerts: true,
        dailyDigestTime: '09:00',
        muteNonPriorityChannels: false,
        compactMode: false,
        externalLinkWarnings: true,
      },
    },
    {
      name: "Liam O'Connor",
      email: 'liam@workspace.local',
      passwordHash,
      avatarColor: '#4F7A72',
      roleTitle: 'Staff Engineer',
      organization: 'Harbor Internal',
      isExternal: false,
      status: 'online',
      statusText: 'API latency profiling',
    },
    {
      name: 'Priya Nair',
      email: 'priya@workspace.local',
      passwordHash,
      avatarColor: '#7A689E',
      roleTitle: 'Design Systems Lead',
      organization: 'Harbor Internal',
      isExternal: false,
      status: 'focus',
      statusText: 'Deep work until 16:00',
    },
    {
      name: 'Daniel Park',
      email: 'daniel@workspace.local',
      passwordHash,
      avatarColor: '#567896',
      roleTitle: 'Security & Platform Lead',
      organization: 'Harbor Internal',
      isExternal: false,
      status: 'away',
      statusText: 'Vendor security review',
    },
    {
      name: 'Elena Vance',
      email: 'elena@northwind.example',
      passwordHash,
      avatarColor: '#A17452',
      roleTitle: 'Solutions Architect',
      organization: 'Northwind Partners',
      isExternal: true,
      status: 'online',
      statusText: 'External partner',
    },
    {
      name: 'Marcus Thorne',
      email: 'marcus@meridianlegal.example',
      passwordHash,
      avatarColor: '#8C6262',
      roleTitle: 'External Counsel',
      organization: 'Meridian Legal',
      isExternal: true,
      status: 'offline',
      statusText: 'Contract review hours',
    },
  ]);

  const [wsMain, wsAdvisory] = await Workspace.insertMany([
    {
      name: 'Harbor Product',
      slug: 'harbor-product',
      description: 'Primary product engineering, design, and partner coordination workspace.',
      members: [
        { userId: maya._id, role: 'owner' },
        { userId: liam._id, role: 'admin' },
        { userId: priya._id, role: 'member' },
        { userId: daniel._id, role: 'admin' },
        { userId: elena._id, role: 'guest' },
        { userId: marcus._id, role: 'guest' },
      ],
    },
    {
      name: 'Partner Advisory',
      slug: 'partner-advisory',
      description: 'Cross-organisation rollout planning and compliance reviews.',
      members: [
        { userId: maya._id, role: 'admin' },
        { userId: daniel._id, role: 'admin' },
        { userId: elena._id, role: 'guest' },
        { userId: marcus._id, role: 'guest' },
      ],
    },
  ]);

  const [
    chGeneral,
    chLaunch,
    chEng,
    chDesign,
    chResearch,
    chSecurity,
    chPartners,
    dmLiam,
    dmElena,
    groupLaunch,
    chAdvBriefings,
    chAdvContract,
  ] = await Channel.insertMany([
    {
      name: 'general',
      description: 'Company-wide updates, weekly rhythm, and operational notes.',
      type: 'public',
      workspaceId: wsMain._id,
      members: [maya._id, liam._id, priya._id, daniel._id],
      createdBy: maya._id,
      lastActivityAt: hoursAgo(2),
    },
    {
      name: 'product-launch',
      description: 'Release readiness, launch checklist, and milestone sign-offs.',
      type: 'public',
      workspaceId: wsMain._id,
      members: [maya._id, liam._id, priya._id, daniel._id],
      createdBy: maya._id,
      lastActivityAt: hoursAgo(1),
    },
    {
      name: 'engineering',
      description: 'Architecture decisions, database indexing, and API reliability.',
      type: 'public',
      workspaceId: wsMain._id,
      members: [maya._id, liam._id, daniel._id],
      createdBy: liam._id,
      lastActivityAt: hoursAgo(3),
    },
    {
      name: 'design-review',
      description: 'Calm UI refinements, typography, and accessibility feedback.',
      type: 'public',
      workspaceId: wsMain._id,
      members: [maya._id, priya._id, liam._id],
      createdBy: priya._id,
      lastActivityAt: hoursAgo(6),
    },
    {
      name: 'customer-insights',
      description: 'Unjoined public channel for usability notes and interview summaries.',
      type: 'public',
      workspaceId: wsMain._id,
      members: [priya._id, liam._id],
      createdBy: priya._id,
      lastActivityAt: hoursAgo(18),
    },
    {
      name: 'security-ops',
      description: 'Private channel for reviewing external access and link reports.',
      type: 'private',
      workspaceId: wsMain._id,
      members: [maya._id, daniel._id, liam._id],
      createdBy: daniel._id,
      lastActivityAt: hoursAgo(4),
    },
    {
      name: 'external-partners',
      description: 'Shared coordination channel with Northwind Partners and Meridian Legal.',
      type: 'public',
      workspaceId: wsMain._id,
      members: [maya._id, daniel._id, elena._id, marcus._id],
      createdBy: maya._id,
      lastActivityAt: hoursAgo(1),
    },
    {
      name: "Liam O'Connor",
      description: 'Direct message',
      type: 'dm',
      workspaceId: wsMain._id,
      members: [maya._id, liam._id],
      createdBy: maya._id,
      lastActivityAt: hoursAgo(2),
    },
    {
      name: 'Elena Vance',
      description: 'Direct message with external partner',
      type: 'dm',
      workspaceId: wsMain._id,
      members: [maya._id, elena._id],
      createdBy: elena._id,
      lastActivityAt: hoursAgo(5),
    },
    {
      name: 'Launch Readiness Trio',
      description: 'Core sync for product, engineering, and design launch tasks.',
      type: 'group_dm',
      workspaceId: wsMain._id,
      members: [maya._id, liam._id, priya._id],
      createdBy: maya._id,
      lastActivityAt: hoursAgo(4),
    },
    {
      name: 'advisory-briefings',
      description: 'Quarterly alignment and partner rollout schedules.',
      type: 'public',
      workspaceId: wsAdvisory._id,
      members: [maya._id, daniel._id, elena._id],
      createdBy: maya._id,
      lastActivityAt: hoursAgo(8),
    },
    {
      name: 'contract-review',
      description: 'Confidential legal clause review with Meridian Legal.',
      type: 'private',
      workspaceId: wsAdvisory._id,
      members: [maya._id, daniel._id, marcus._id],
      createdBy: daniel._id,
      lastActivityAt: hoursAgo(14),
    },
  ]);

  // Top-level messages
  const [
    msgGen1,
    msgGen2,
    msgLaunch1,
    msgLaunch2,
    msgLaunch3,
    msgEng1,
    msgEng2,
    msgDesign1,
    msgResearch1,
    msgSec1,
    msgPartner1,
    msgPartner2,
    msgDmLiam1,
    msgDmElena1,
    msgGroup1,
    msgAdv1,
  ] = await Message.insertMany([
    {
      channelId: chGeneral._id,
      senderId: maya._id,
      content:
        'Good morning team. Our goal for this week is keeping focus clear ahead of Thursday release readiness review.',
      reactions: [
        { key: 'thumbsup', users: [liam._id, priya._id, daniel._id] },
        { key: 'check', users: [liam._id] },
      ],
      createdAt: hoursAgo(30),
    },
    {
      channelId: chGeneral._id,
      senderId: daniel._id,
      content:
        '@Maya Lin Quick reminder that external collaborator accounts now carry an External badge across channels and search results.',
      mentions: [maya._id],
      reactions: [{ key: 'eyes', users: [maya._id, liam._id] }],
      createdAt: hoursAgo(2),
    },
    {
      channelId: chLaunch._id,
      senderId: liam._id,
      content:
        'Database indexing for message search and focus items is deployed to staging. P95 search latency dropped to 34ms.',
      reactions: [{ key: 'thumbsup', users: [maya._id, daniel._id] }],
      createdAt: hoursAgo(22),
    },
    {
      channelId: chLaunch._id,
      senderId: priya._id,
      content:
        '@Maya Lin Can we confirm whether the snooze presets in Focus Centre should default to Tomorrow 9:00 AM or 2 hours?',
      mentions: [maya._id],
      reactions: [{ key: 'bookmark', users: [maya._id] }],
      createdAt: hoursAgo(3),
    },
    {
      channelId: chLaunch._id,
      senderId: maya._id,
      content:
        'Agreed: we will keep the release checklist in #product-launch and freeze non-critical schema changes until Monday.',
      reactions: [{ key: 'check', users: [liam._id, priya._id, daniel._id] }],
      createdAt: hoursAgo(1),
    },
    {
      channelId: chEng._id,
      senderId: liam._id,
      content:
        'Decision proposal: Use compound indexes on (channelId, parentMessageId, createdAt) and keep thread replies in the same Message collection for consistent search.',
      reactions: [{ key: 'lightbulb', users: [daniel._id, maya._id] }],
      createdAt: hoursAgo(26),
    },
    {
      channelId: chEng._id,
      senderId: daniel._id,
      content:
        'Confirmed rate limiting on /api/auth/login and strict MIME/extension allowlists on file uploads. Max upload size is set to 5 MB.',
      reactions: [{ key: 'check', users: [liam._id] }],
      createdAt: hoursAgo(5),
    },
    {
      channelId: chDesign._id,
      senderId: priya._id,
      content:
        'Updated the workspace palette to #F8F9FB canvas, #293244 navigation sidebar, and muted indigo #6879A8 accents. Contrast passes WCAG AA across all badges.',
      reactions: [{ key: 'thumbsup', users: [maya._id, liam._id] }],
      createdAt: hoursAgo(12),
    },
    {
      channelId: chResearch._id,
      senderId: priya._id,
      content:
        'Interview takeaway: 7 of 9 team leads prefer a unified Focus Centre list over juggling starred messages across 12 channels.',
      createdAt: hoursAgo(18),
    },
    {
      channelId: chSecurity._id,
      senderId: daniel._id,
      content:
        '@Maya Lin Please review the two newly logged external link notices in Security Centre before tomorrow morning.',
      mentions: [maya._id],
      reactions: [{ key: 'eyes', users: [maya._id] }],
      createdAt: hoursAgo(4),
    },
    {
      channelId: chPartners._id,
      senderId: elena._id,
      content:
        'Hi @Maya Lin, we uploaded the Northwind Q4 integration sequence diagram at https://portal.northwind-partners.example/q4-roadmap-share — could your team verify the webhook payload fields?',
      mentions: [maya._id],
      reactions: [{ key: 'eyes', users: [daniel._id] }],
      createdAt: hoursAgo(6),
    },
    {
      channelId: chPartners._id,
      senderId: marcus._id,
      content:
        'Updated data processing addendum draft is ready for review at https://docs.meridianlegal.example/dpa-revision-4. Please confirm sign-off timeline by Friday.',
      createdAt: hoursAgo(1),
    },
    {
      channelId: dmLiam._id,
      senderId: liam._id,
      content:
        'Hey Maya, do you want me to include a quick-fill demo button on the login screen for evaluators, or keep only standard inputs?',
      createdAt: hoursAgo(2),
    },
    {
      channelId: dmElena._id,
      senderId: elena._id,
      content:
        'Sharing the staging sandbox credentials request link here just in case: https://vendor-assets-cdn.example/preview/sandbox-form — let me know if Daniel prefers a different verification path.',
      createdAt: hoursAgo(5),
    },
    {
      channelId: groupLaunch._id,
      senderId: priya._id,
      content:
        'Thread check-in: Once mobile drawer behavior for threads is verified, I will mark the design QA follow-up complete.',
      createdAt: hoursAgo(4),
    },
    {
      channelId: chAdvBriefings._id,
      senderId: elena._id,
      content:
        'Partner advisory kickoff notes are live. Next quarterly checkpoint is scheduled for next Tuesday at 10:00 UTC.',
      createdAt: hoursAgo(8),
    },
  ]);

  // Threaded replies
  const [reply1, reply2, reply3] = await Message.insertMany([
    {
      channelId: chLaunch._id,
      senderId: maya._id,
      parentMessageId: msgLaunch2._id,
      content: 'Let us offer both: Later Today (2 hours), Tomorrow 9:00 AM, Next Monday, and a custom date/time picker.',
      createdAt: hoursAgo(2.5),
    },
    {
      channelId: chLaunch._id,
      senderId: priya._id,
      parentMessageId: msgLaunch2._id,
      content: 'Perfect — that keeps snoozing fast without forcing users into a calendar every time.',
      createdAt: hoursAgo(2.1),
    },
    {
      channelId: chEng._id,
      senderId: daniel._id,
      parentMessageId: msgEng1._id,
      content: 'Agreed. Having parentMessageId indexed makes thread loading instantaneous and keeps search queries simple.',
      createdAt: hoursAgo(24),
    },
  ]);

  // Focus Items for Maya
  await FocusItem.insertMany([
    {
      userId: maya._id,
      messageId: msgPartner1._id,
      priority: 'High',
      category: 'Action Required',
      status: 'pending',
      notes: 'Verify webhook payload fields with Liam before replying to Elena.',
    },
    {
      userId: maya._id,
      messageId: msgLaunch2._id,
      priority: 'Medium',
      category: 'Mention',
      status: 'pending',
      notes: 'Confirm snooze presets in Focus Centre.',
    },
    {
      userId: maya._id,
      messageId: msgSec1._id,
      priority: 'High',
      category: 'Follow-up',
      status: 'pending',
      notes: 'Review flagged external links with Daniel.',
    },
    {
      userId: maya._id,
      messageId: msgDesign1._id,
      priority: 'Low',
      category: 'Reading',
      status: 'snoozed',
      snoozedUntil: daysFromNow(1),
      notes: 'Review contrast audit notes tomorrow morning.',
    },
    {
      userId: maya._id,
      messageId: msgEng1._id,
      priority: 'Medium',
      category: 'Decision',
      status: 'completed',
      notes: 'Logged as an engineering decision.',
    },
  ]);

  // Decisions
  await Decision.insertMany([
    {
      workspaceId: wsMain._id,
      channelId: chEng._id,
      messageId: msgEng1._id,
      title: 'Unified Message Collection with parentMessageId for Threads',
      description:
        'Store channel messages and threaded replies in a single MongoDB Message collection with compound indexes on (channelId, parentMessageId, createdAt) to simplify search and permissions.',
      status: 'Approved',
      createdBy: liam._id,
      createdAt: hoursAgo(23),
    },
    {
      workspaceId: wsMain._id,
      channelId: chLaunch._id,
      messageId: msgLaunch3._id,
      title: 'Pre-Release Schema Freeze Until Monday',
      description:
        'Freeze non-critical schema changes ahead of Thursday release readiness review to keep staging stable.',
      status: 'Approved',
      createdBy: maya._id,
      createdAt: hoursAgo(1),
    },
    {
      workspaceId: wsMain._id,
      channelId: chDesign._id,
      messageId: msgDesign1._id,
      title: 'Calm Slate & Muted Indigo Design System Tokens',
      description:
        'Adopt #F8F9FB canvas, #293244 navigation sidebar, and #6879A8 primary accent with 1px #E5E8ED borders across all Harbor pages.',
      status: 'Approved',
      createdBy: priya._id,
      createdAt: hoursAgo(11),
    },
  ]);

  // Follow-ups
  await FollowUp.insertMany([
    {
      workspaceId: wsMain._id,
      sourceMessageId: msgPartner1._id,
      channelId: chPartners._id,
      title: 'Verify Northwind webhook payload schema',
      description: 'Cross-check event signature headers and payload fields against API v2 spec.',
      assignedTo: liam._id,
      dueDate: daysFromNow(1),
      status: 'In Progress',
      createdBy: maya._id,
    },
    {
      workspaceId: wsMain._id,
      sourceMessageId: msgPartner2._id,
      channelId: chPartners._id,
      title: 'Review Meridian Legal DPA revision 4',
      description: 'Confirm data retention clause and sign-off timeline before Friday.',
      assignedTo: maya._id,
      dueDate: daysFromNow(2),
      status: 'Pending',
      createdBy: daniel._id,
    },
    {
      workspaceId: wsMain._id,
      sourceMessageId: msgGroup1._id,
      channelId: groupLaunch._id,
      title: 'Verify mobile thread drawer behaviour',
      description: 'Check responsive breakpoint transitions on tablet and mobile viewports.',
      assignedTo: priya._id,
      dueDate: hoursAgo(6),
      status: 'Pending',
      createdBy: priya._id,
    },
    {
      workspaceId: wsMain._id,
      sourceMessageId: msgEng2._id,
      channelId: chEng._id,
      title: 'Audit login rate limiter and 5 MB upload cap',
      description: 'Confirm helmet headers and multer file extension filtering on staging.',
      assignedTo: daniel._id,
      dueDate: hoursAgo(12),
      status: 'Completed',
      createdBy: liam._id,
    },
  ]);

  // Notifications for Maya
  await Notification.insertMany([
    {
      userId: maya._id,
      messageId: msgGen2._id,
      channelId: chGeneral._id,
      actorId: daniel._id,
      type: 'mention',
      summary: 'Daniel Park mentioned you in #general',
      readAt: null,
      createdAt: hoursAgo(2),
    },
    {
      userId: maya._id,
      messageId: msgLaunch2._id,
      channelId: chLaunch._id,
      actorId: priya._id,
      type: 'mention',
      summary: 'Priya Nair mentioned you in #product-launch',
      readAt: null,
      createdAt: hoursAgo(3),
    },
    {
      userId: maya._id,
      messageId: msgSec1._id,
      channelId: chSecurity._id,
      actorId: daniel._id,
      type: 'mention',
      summary: 'Daniel Park mentioned you in #security-ops',
      readAt: null,
      createdAt: hoursAgo(4),
    },
    {
      userId: maya._id,
      messageId: msgPartner1._id,
      channelId: chPartners._id,
      actorId: elena._id,
      type: 'mention',
      summary: 'Elena Vance (External) mentioned you in #external-partners',
      readAt: null,
      createdAt: hoursAgo(6),
    },
    {
      userId: maya._id,
      messageId: reply2._id,
      channelId: chLaunch._id,
      actorId: priya._id,
      type: 'reply',
      summary: 'Priya Nair replied in a thread in #product-launch',
      readAt: hoursAgo(1.5),
      createdAt: hoursAgo(2.1),
    },
  ]);

  // Security Reports
  await SecurityReport.insertMany([
    {
      workspaceId: wsMain._id,
      reportedBy: daniel._id,
      messageId: msgDmElena1._id,
      reason: 'Suspicious Link',
      description:
        'External CDN form link shared in DM for staging credential requests; verify official domain before use.',
      flaggedUrl: 'https://vendor-assets-cdn.example/preview/sandbox-form',
      status: 'Under Review',
      createdAt: hoursAgo(4.5),
    },
    {
      workspaceId: wsMain._id,
      reportedBy: liam._id,
      messageId: msgPartner1._id,
      reason: 'Unverified External Sender',
      description:
        'Logging external architecture link from Northwind Partners for routine verification.',
      flaggedUrl: 'https://portal.northwind-partners.example/q4-roadmap-share',
      status: 'Open',
      createdAt: hoursAgo(5),
    },
  ]);

  console.log('Seed completed successfully.');
  console.log('Demo credentials -> Email: demo@workspace.local | Password: Demo123!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
