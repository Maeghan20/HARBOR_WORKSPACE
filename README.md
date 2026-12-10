# Harbor — Enhanced Collaboration Workspace

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) team collaboration platform inspired by Slack, designed with a calmer interface and three focused workspace enhancements:

1. **Intelligent Focus Centre** — Prioritise saved messages (`High`, `Medium`, `Low`), snooze items until a chosen date/time, mark items complete, review a rule-based Daily Digest of unread mentions and pending follow-ups, and identify workspace questions needing replies.
2. **Conversation Intelligence** — Smart Search with keyword, channel, sender, and date filters grouped by conversation; a Decision Log linked to original discussions; and a Follow-up Tracker with assignees, due dates, and statuses (`Pending`, `In Progress`, `Completed`).
3. **Security Awareness** — Clear `External` organisation badges on external collaborators, destination domain previews for links, a pre-navigation caution dialog for external URLs, and a Security Centre for reporting and reviewing suspicious messages.

---

## Prerequisites

- **Node.js** v18+ (tested on Node v26.13.0) and **npm**
- **MongoDB** (local MongoDB Community Server running on `127.0.0.1:27017` or a MongoDB Atlas connection string)

---

## Installation & Setup

### 1. Install Dependencies

From the project root:

```bash
npm run install:all
```

This installs root tooling (`concurrently`) as well as dependencies inside `server/` and `client/`.

### 2. Environment Variables

Copy `.env.example` to `.env` in the project root:

```bash
cp .env.example .env
```

Edit `.env` if needed:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/harbor_workspace
JWT_SECRET=replace_with_a_strong_random_jwt_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

> **MongoDB Atlas:** Replace `MONGO_URI` with your `mongodb+srv://...` connection string.

### 3. Seed the Database

Ensure MongoDB is running, then run:

```bash
npm run seed
```

The seed script is idempotent — it resets and recreates demo workspaces, channels, direct messages, group DMs, threaded replies, reactions, focus items, decisions, follow-ups, notifications, external user accounts, and security reports without creating duplicates.

---

## Demo Login Credentials

- **Email:** `demo@workspace.local`
- **Password:** `Demo123!`

Other seeded accounts (all use `Demo123!`):
- `liam@workspace.local` — Staff Engineer (Internal)
- `priya@workspace.local` — Design Systems Lead (Internal)
- `daniel@workspace.local` — Security & Platform Lead (Internal)
- `elena@northwind.example` — Solutions Architect (**External**)
- `marcus@meridianlegal.example` — External Counsel (**External**)

---

## Running the Application

### Development Mode (Frontend + Backend Concurrently)

```bash
npm run dev
```

- **Frontend (Vite + React):** http://localhost:5173 (proxies `/api` and `/uploads` to port `5000`)
- **Backend (Express + Mongoose):** http://localhost:5000

### Production Frontend Build

```bash
npm run build
```

---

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
