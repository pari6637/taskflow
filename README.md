# TaskFlow — Full-Stack MERN Project & Kanban Task Manager

[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![Express.js](https://img.shields.io/badge/Express.js-4.x-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=000)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](#)

A modern, responsive **MERN Stack** (MongoDB Atlas, Express.js, React.js, Node.js) project management and Kanban task tracking application built for **Assignment 5 – Final MERN Stack Project**.

---

## Live Links & Submission

| Item | Link |
| --- | --- |
| **Live Deployment (Frontend — Vercel)** | `https://<your-vercel-app>.vercel.app` *(update after deploying)* |
| **Backend API (Render)** | `https://<your-render-api>.onrender.com/api/v1/health` *(update after deploying)* |
| **GitHub Repository** | `https://github.com/<your-username>/taskflow` *(update after pushing)* |

> Replace the three placeholder URLs above once you push to GitHub and deploy on Vercel + Render. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for the exact step-by-step guide.

---

## Features

- **JWT Authentication & Security**
  - User registration, login, profile updates, and password changes
  - `bcryptjs` password hashing, Zod request validation, Helmet security headers, CORS allowlist, and Express rate limiting
- **Project Boards & Role-Based Collaboration**
  - Create, edit, and delete boards with custom accent colors
  - Invite teammates by email with `owner`, `editor`, or `viewer` permissions
  - Automatic cascade cleanup of tasks, comments, and activity logs on board deletion
- **Interactive Kanban Board & List View**
  - Four workflow columns: **To Do**, **In Progress**, **In Review**, **Done**
  - Drag-and-drop card moving with optimistic UI updates and database order persistence
  - Switch cleanly between **Kanban Board** and **List/Table** views with inline status updates
  - Real-time search, priority filter, and **"Assigned to me"** filter
- **Rich Task Management**
  - Priority levels (`low`, `medium`, `high`, `urgent`), due dates with overdue alerts, color-coded labels, assignee selector
  - Interactive subtask checklists with live progress bars
  - Task comment threads with delete support
  - Slide-over **Board Activity Drawer** recording audit trail events
- **My Tasks & Workspace Analytics**
  - Cross-board **My Tasks** page with `All`, `Active`, `Overdue`, and `Completed` tabs
  - Live **Recharts** analytics dashboard: Status Donut Chart, Priority Bar Chart, 7-Day Created vs Completed Area Chart, and Board Completion Bars
- **Responsive Design & Theme Support**
  - Light / Dark mode toggle persisted in `localStorage`
  - Collapsible mobile drawer navigation and toast notifications

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v6, Axios, Lucide React, Recharts |
| **Backend** | Node.js, Express.js, Mongoose 8, JWT, bcryptjs, Zod, Helmet, CORS, Morgan, express-rate-limit |
| **Database** | MongoDB Atlas |
| **Testing** | Node.js native test runner (`node --test`) |
| **Deployment** | Vercel (Frontend), Render (Backend API) |

---

## Project Structure

```text
taskflow/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── api/             # Axios instance & REST service modules
│   │   ├── components/      # Reusable UI, layout, board, and task components
│   │   ├── context/         # Auth, Theme, and Toast contexts
│   │   ├── pages/           # Landing, Auth, Dashboard, Board, My Tasks, Analytics, Settings
│   │   └── utils/           # Constants and formatting helpers
│   ├── .env.example
│   ├── vercel.json          # SPA rewrite rule for React Router
│   └── package.json
├── server/                  # Express + MongoDB REST API
│   ├── src/
│   │   ├── config/          # Environment loader & MongoDB Atlas connector
│   │   ├── controllers/     # Auth, Board, Task, Comment, Analytics handlers
│   │   ├── middleware/      # Auth guard, Zod validator, RBAC board access, error handler
│   │   ├── models/          # User, Board, Task, Comment, Activity Mongoose schemas
│   │   ├── routes/          # Versioned /api/v1 Express routes
│   │   ├── seeds/           # Idempotent demo workspace seed script
│   │   ├── utils/           # ApiError, asyncHandler, JWT, activity logger
│   │   ├── validators/      # Zod request validation schemas
│   │   ├── app.js           # Express application setup
│   │   └── server.js        # Entry point & graceful shutdown
│   ├── tests/               # Unit & HTTP integration tests
│   ├── .env.example
│   └── package.json
├── docs/
│   └── DEPLOYMENT.md        # Step-by-step Atlas + Render + Vercel deployment guide
├── render.yaml              # Render deployment blueprint
└── package.json             # Root convenience scripts
```

---

## Installation & Local Setup

### Prerequisites
- **Node.js** `>= 18.x`
- **npm** `>= 9.x`
- A **MongoDB Atlas** cluster connection string (`MONGO_URI`)

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/taskflow.git
cd taskflow
```

### 2. Install dependencies
```bash
npm run install:all
```

### 3. Configure environment variables

Create `server/.env` from `server/.env.example`:
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/taskflow?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_key_at_least_32_characters
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Create `client/.env` from `client/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api/v1
```

### 4. (Optional) Seed demo data
Populates 3 demo accounts, 3 sample boards, 12 realistic tasks, comments, and activity logs:
```bash
npm run seed
```

Demo login credentials created by the seed script:
- **Email:** `alex@taskflow.dev` | **Password:** `Password123!`
- **Email:** `maya@taskflow.dev` | **Password:** `Password123!`
- **Email:** `rohan@taskflow.dev` | **Password:** `Password123!`

### 5. Run the application locally

In terminal 1 (Backend API on `http://localhost:5000`):
```bash
npm run dev:server
```

In terminal 2 (React Frontend on `http://localhost:5173`):
```bash
npm run dev:client
```

### 6. Run tests & production build
```bash
npm run test:server
npm run build:client
```

---

## API Reference (`/api/v1`)

All protected routes require header: `Authorization: Bearer <token>`.

### Health
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | No | API status and MongoDB connection state |

### Authentication (`/auth`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | No | Register a new account and return JWT |
| `POST` | `/auth/login` | No | Authenticate user and return JWT |
| `GET` | `/auth/me` | Yes | Fetch current authenticated user |
| `PATCH` | `/auth/profile` | Yes | Update display name, bio, and avatar color |
| `PATCH` | `/auth/password` | Yes | Change account password |

### Boards (`/boards`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/boards` | Yes | List accessible boards with task stats |
| `POST` | `/boards` | Yes | Create a new board |
| `GET` | `/boards/:boardId` | Yes | Get single board with populated members |
| `PATCH` | `/boards/:boardId` | Yes | Update board title, description, color, or archive state |
| `DELETE` | `/boards/:boardId` | Yes | Delete board and cascade related data (owner only) |
| `POST` | `/boards/:boardId/members` | Yes | Add collaborator by email with role (owner only) |
| `DELETE` | `/boards/:boardId/members/:userId` | Yes | Remove collaborator (owner only) |
| `GET` | `/boards/:boardId/activity` | Yes | Fetch recent board activity logs |

### Tasks & Comments
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/boards/:boardId/tasks` | Yes | List board tasks (supports `status`, `priority`, `assignee`, `search`, `label`, `sort`) |
| `POST` | `/boards/:boardId/tasks` | Yes | Create a task inside a board |
| `GET` | `/tasks/my-tasks` | Yes | List tasks assigned to or created by current user |
| `GET` | `/tasks/:taskId` | Yes | Fetch task details with comment count |
| `PATCH` | `/tasks/:taskId` | Yes | Update task fields, labels, or subtasks |
| `PATCH` | `/tasks/:taskId/move` | Yes | Move task between Kanban columns and re-index order |
| `DELETE` | `/tasks/:taskId` | Yes | Delete task and its comments |
| `GET` | `/tasks/:taskId/comments` | Yes | List comments for a task |
| `POST` | `/tasks/:taskId/comments` | Yes | Post a new comment |
| `DELETE` | `/comments/:commentId` | Yes | Delete own comment (or board owner) |

### Analytics
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/analytics/overview` | Yes | KPIs, status/priority breakdowns, board progress, 7-day trend |

---

## Screenshots

After deploying, capture and save screenshots into `docs/screenshots/` and embed them here:

| View | Preview |
| --- | --- |
| Landing Page | `docs/screenshots/landing.png` *(add after deployment)* |
| Dashboard | `docs/screenshots/dashboard.png` *(add after deployment)* |
| Kanban Board | `docs/screenshots/kanban.png` *(add after deployment)* |
| Analytics | `docs/screenshots/analytics.png` *(add after deployment)* |

---

## Deployment

See the full deployment walkthrough in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) covering:
1. MongoDB Atlas cluster setup & network access
2. Pushing the repository (with full commit history) to GitHub
3. Deploying the Express API on **Render** using `render.yaml`
4. Deploying the React frontend on **Vercel** using `client/vercel.json`
5. Updating `CLIENT_URL` on Render and adding live URLs to this README

---

## Assignment Evaluation Checklist

- [x] **MERN Implementation:** React 18 frontend, Express/Node.js backend, MongoDB Atlas database via Mongoose
- [x] **Core Functionality:** Auth, boards, Kanban drag-and-drop, subtasks, comments, filters, analytics, settings
- [x] **Git Commit History:** 60+ meaningful, atomic commits reflecting real development work
- [x] **Deployment Ready:** `render.yaml` (backend) + `client/vercel.json` (frontend) configured
- [x] **Documentation:** Comprehensive `README.md` with setup, API table, and deployment guide
- [ ] **Live Hosting & GitHub Push:** Add your Atlas URI, push to GitHub, deploy on Render + Vercel, and update the links above

---

## License

MIT © TaskFlow
