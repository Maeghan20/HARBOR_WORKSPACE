# Harbor - Enhanced Collaboration Workspace

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) team collaboration platform inspired by Slack, designed with a calmer interface and three focused workspace enhancements:

1. **Intelligent Focus Centre** — Prioritise saved messages (`High`, `Medium`, `Low`), snooze items until a chosen date/time, mark items complete, review a rule-based Daily Digest of unread mentions and pending follow-ups, and identify workspace questions needing replies.
2. **Conversation Intelligence** — Smart Search with keyword, channel, sender, and date filters grouped by conversation; a Decision Log linked to original discussions; and a Follow-up Tracker with assignees, due dates, and statuses (`Pending`, `In Progress`, `Completed`).
3. **Security Awareness** — Clear `External` organisation badges on external collaborators, destination domain previews for links, a pre-navigation caution dialog for external URLs, and a Security Centre for reporting and reviewing suspicious messages.


## Project Structure

```text
├── client/                 # React + Vite + Tailwind CSS frontend
│   └── src/
│       ├── assets/         # Original SVG branding
│       ├── components/     # layout, messaging, focus, search, security, shared
│       ├── context/        # AuthContext, WorkspaceContext
│       ├── hooks/          # useAuth, useMessages
│       ├── layouts/        # AppLayout (3-part Slack-inspired shell)
│       ├── pages/          # Login, Channels, DMs, Focus, Search, Decisions, Follow-ups, Security, Settings
│       ├── services/       # Axios instance with JWT interceptor
│       └── utils/          # Date, initials, and file formatters
├── server/                 # Node.js + Express + Mongoose backend
│   ├── config/             # MongoDB connection
│   ├── controllers/        # Route business logic
│   ├── middleware/         # JWT auth, Multer upload validation, error handler
│   ├── models/             # 9 Mongoose schemas with indexes
│   ├── routes/             # REST API endpoints
│   ├── scripts/            # Idempotent database seed script
│   ├── uploads/            # Uploaded attachment storage
│   └── utils/              # Workspace/channel access checks and URL parser
├── .env.example
├── package.json
└── README.md
```
