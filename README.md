# 🧠 Soul Society

> A comprehensive mental health platform that connects patients with mental health professionals through secure assessments, real-time chat, and video consultations.

**Live site:** [soulsociety.vercel.app](https://soulsociety.vercel.app)

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-4-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38BDF8?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-4-010101?logo=socketdotio&logoColor=white)

---

## Overview

Mental health support should be accessible to everyone, regardless of location or circumstance. Soul Society bridges the gap between patients and mental health professionals with a digital platform for assessments, ongoing care, secure messaging, and live video consultations.

The project is a folder-based monorepo:

- **`client/`** — React + Vite single-page app (deployed on Vercel)
- **`server/`** — Node/Express REST API + Socket.io realtime server (deployed on Render)

---

## ✨ Features

### For Patients
- **Mental Health Assessment** — a guided survey that produces personalized care recommendations.
- **Doctor Matching** — browse and connect with qualified mental health professionals.
- **Video Consultations** — secure, private video sessions from home.
- **Appointment Management** — book, view, and reschedule appointments.
- **Secure Messaging** — real-time chat with your provider, gated by a chat-request workflow.
- **Notifications** — in-app updates for appointments, chat requests, and messages.

### For Healthcare Providers
- **Doctor Dashboard** — manage your practice at a glance.
- **Assigned Patients** — view and follow up with your patients.
- **Video Consultations** — conduct live sessions with patients.
- **Appointment Workflow** — accept and reschedule appointment requests.
- **Chat Requests** — approve or decline incoming patient chat requests.

---

## 🛠 Tech Stack

### Frontend (`client/`)
| Area | Choice |
|---|---|
| Framework | React 18.2 |
| Build tool | Vite 4.4 (code-split via `manualChunks`) |
| Styling | Tailwind CSS 3.3 + PostCSS |
| Routing | react-router-dom 7 |
| State | React Context (Auth / Toast / Notification) |
| HTTP | Axios |
| Realtime | socket.io-client 4 |
| Auth | Firebase Authentication |
| Icons / UI | lucide-react, react-icons, custom UI kit in `src/components/ui` |

### Backend (`server/`)
| Area | Choice |
|---|---|
| Runtime | Node.js ≥ 18 (ESM) |
| Framework | Express 4.18 |
| Database | MongoDB via Mongoose 8 |
| Auth | JWT (`jsonwebtoken`) + `bcryptjs` |
| Realtime | Socket.io 4 (messaging + WebRTC signaling) |
| Video | Agora (`agora-access-token`) |

---

## 🏗 Architecture

```
Browser (React SPA on Vercel)
   │  REST  ──────────────►  Express API  (/api/*)
   │  WebSocket ──────────►  Socket.io server
   │                              │
   │                              ├─ chat messaging + presence
   │                              └─ WebRTC offer/answer/ICE signaling
   └─ Agora SDK ◄──────────►  video media
                                  │
                          MongoDB Atlas (Mongoose)
```

REST API route groups (mounted in [server/app.js](server/app.js)):

| Base path | Purpose |
|---|---|
| `/api/auth` | Signup / login (JWT) |
| `/api/users` | Profiles, doctor listings, patient lookups |
| `/api/appointments` | Booking, accept, reschedule, payments |
| `/api/chat` | Messages, conversations, chat requests |
| `/api/surveys` | Submit / fetch mental health assessments |
| `/api/notifications` | In-app notifications |

---

## 📁 Project Structure

```
Soul_Society/
├── package.json          # root scripts (run client + server together)
├── render.yaml           # Render Blueprint for the backend
├── .nvmrc                # Node version pin (18)
├── client/               # React + Vite frontend (Vercel)
│   ├── src/
│   │   ├── pages/        # route screens (Home, Dashboards, Chat, Survey, ...)
│   │   ├── components/   # layout, modals, UI kit
│   │   ├── contexts/     # Auth / Toast / Notification providers
│   │   ├── routes/       # router config
│   │   ├── utils/api.js  # axios instance (uses VITE_API_URL)
│   │   └── config/       # Firebase config
│   ├── vite.config.js    # build + code-splitting (outDir: dist)
│   └── vercel.json       # SPA rewrites + env
└── server/               # Express + Socket.io backend (Render)
    ├── server.js         # entry: DB connect, HTTP + Socket.io
    ├── app.js            # express app, middleware, routes
    ├── routes/           # auth, users, appointments, chat, surveys, notifications
    ├── controllers/
    ├── models/
    └── middlewares/
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js ≥ 18** (an `.nvmrc` is provided — run `nvm use`)
- **npm**
- A **MongoDB** connection string (MongoDB Atlas or local)

### 1. Clone and install everything

```bash
git clone <your-repo-url>
cd Soul_Society

# Install the root tooling (concurrently), then client + server deps
npm install
npm run install:all
```

### 2. Configure environment variables

```bash
# Backend
cp server/.env.example server/.env
# Frontend
cp client/.env.example client/.env
```

Then edit each `.env` (see [Environment Variables](#-environment-variables)).

### 3. Run the whole stack with one command

```bash
npm run dev
```

This starts both apps together via `concurrently`:
- **Client** — Vite dev server at `http://localhost:5173`
- **Server** — API + Socket.io at `http://localhost:5000`

> Need just one side? Use `npm run dev:client` or `npm run dev:server`.

---

## 🔑 Environment Variables

### `server/.env`
| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB connection string (Atlas or local). **Required.** |
| `JWT_SECRET` | Secret used to sign JWTs — long, random, unique per environment. |
| `PORT` | API/Socket.io port (default `5000`). |
| `NODE_ENV` | `development` or `production`. |
| `FRONTEND_URL` | Browser origin allowed by CORS in production (e.g. your Vercel URL). `http://localhost:5173` is always allowed. |

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=5000
NODE_ENV=development
FRONTEND_URL=https://your-frontend.vercel.app
```

### `client/.env`
| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the backend API / Socket.io server. |

```env
VITE_API_URL=http://localhost:5000
```

> ⚠️ **Never commit real `.env` files.** Use the provided `.env.example` templates as your starting point.

---

## 📜 Available Scripts

Run from the **repo root**:

| Script | What it does |
|---|---|
| `npm run install:all` | Install dependencies for both `client` and `server`. |
| `npm run dev` | Run client + server together (recommended). |
| `npm run dev:client` | Run only the Vite client. |
| `npm run dev:server` | Run only the Express server (nodemon). |
| `npm run build` | Production build of the client (`client/dist`). |
| `npm run start` | Start the server in production mode. |
| `npm run lint` | Lint the client (ESLint). |

---

## ☁️ Deployment

The frontend and backend deploy independently.

### Backend → Render
A Render Blueprint is included at [`render.yaml`](render.yaml).

1. In Render, create a new **Blueprint** from this repository (or a **Web Service** with **Root Directory** `server`).
2. Build command: `npm install` · Start command: `node server.js`.
3. Set environment variables: `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`, and `FRONTEND_URL` (your Vercel URL, for CORS).
4. In MongoDB Atlas, allow connections from anywhere (`0.0.0.0/0`) or from Render's egress IPs.

> Render runs a persistent Node process, which is required for long-lived Socket.io / WebRTC connections.

### Frontend → Vercel
1. Import the repository in Vercel and set **Root Directory** to `client`.
2. Framework preset: **Vite** · Build command: `npm run build` · Output directory: `dist`.
3. Set the environment variable `VITE_API_URL` to your deployed backend URL (e.g. `https://soul-society.onrender.com`).
4. Deploy. SPA routing and headers are handled by [`client/vercel.json`](client/vercel.json).

**Post-deploy checks:** the SPA loads, API requests succeed, the Socket.io connection establishes, and login/registration works.

---

## 🔒 Security

Treat all credentials as secret and rotate them if they are ever exposed. Configure database access lists (MongoDB Atlas IP allowlist) and keep Firebase security rules locked down. Provide secrets through environment variables / your host's secret manager — never commit them.

---

## 📄 License

This project is provided as-is for the Soul Society platform. Add a license file if you intend to distribute it.
