# SkillSwap

SkillSwap is a peer-to-peer skill exchange platform where people teach what they know and learn what they need without monetary transactions. It pairs users through skill-based matching and connects them with end-to-end encrypted messaging, WebRTC video/audio calls, AI-generated 4-week study plans, customizable avatars, and a community showcase feed.

---

## Table of Contents
1. [Features](#features)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Setup Instructions](#setup-instructions)
5. [API Overview](#api-overview)
6. [Frontend Overview](#frontend-overview)
7. [Contribution Guidelines](#contribution-guidelines)
8. [License](#license)

---

## Features
- **Authentication & Security**: JWT auth with `httpOnly` cookies, Redis-backed token revocation on logout, distributed rate limiting, and swap-relationship authorization across APIs and WebSockets.
- **Skill Marketplace & Matching**: List skills to teach or learn, browse the marketplace, and get domain-matched partner recommendations.
- **Skill Swap Workflow**: Send, accept, reject, complete, and rate peer-to-peer skill swaps.
- **End-to-End Encrypted Messaging**: Real-time chat over Socket.IO with Web Crypto E2EE, read receipts, typing indicators, and partner-scoped online presence.
- **WebRTC Calls & Live Studio**: Peer-to-peer audio/video calls (with HMAC-signed TURN credentials) and collaborative real-time studio sync.
- **AI Study Plans**: Generate 4-week reciprocal learning roadmaps powered by Gemini (with structured offline fallback).
- **Profiles & Customizable Avatars**: Customize DiceBear avatars (8 styles, seed, background) or upload a profile picture to Cloudinary.
- **Community Showcase Feed**: Share image/video posts, like, and comment on swap milestones.
- **Web & Android**: Responsive web app with Capacitor Android packaging.

---

## Tech Stack

### Backend
- Node.js, Express 5
- MongoDB (Mongoose 9)
- Socket.IO + Redis (caching, rate limiting, token denylist, pub/sub adapter)
- JWT + bcrypt 6 (authentication)
- Cloudinary v2 (media & avatar uploads)
- Google GenAI (`@google/genai`) for AI study plans

### Frontend
- React 19 (Vite 8)
- Tailwind CSS v4
- Axios, React Router, Socket.IO Client
- Capacitor (Android build support)

### Deployment
- Docker Compose with Caddy (TLS reverse proxy) and coturn (TURN/STUN relay)

---

## Project Structure

```
Skill Swap/
├── backend/
│   ├── controllers/
│   ├── db/
│   ├── middlewares/
│   ├── model/
│   ├── routes/
│   ├── services/
│   ├── socket.js
│   ├── app.js
│   ├── server.js
│   ├── API_DOCUMENTATION.md
│   └── .env
└── Frontend/
    ├── public/
    └── src/
        ├── assets/
        ├── components/
        ├── context/
        ├── pages/
        └── services/
```

---

## Setup Instructions

### Prerequisites
- Node.js & npm
- MongoDB instance (local or cloud)
- Cloudinary account (for media uploads)

### 1. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file with the following variables:
   ```env
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   CLOUDINARY_CLOUD_NAME=your_cloudinary_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   PORT=9000
   ```
4. Start the backend server:
   ```bash
   npm start
   ```

### 2. Frontend Setup
1. Navigate to the Frontend directory:
   ```bash
   cd ../Frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file if needed (e.g., for API base URL):
   ```env
   VITE_API_URL=http://localhost:9000
   VITE_SOCKET_URL=http://localhost:9000
   ```
4. Start the frontend dev server:
   ```bash
   npm run dev
   ```

---

## API Overview

The backend exposes a RESTful API for all core features. See `backend/API_DOCUMENTATION.md` for full details and request/response examples.

### Main Endpoints
- **User**: Register, login, profile, list users
- **Skills**: Add, get, delete skills to teach/learn
- **Skill Swap**: Request, accept, reject, list swaps
- **Messages**: Send, receive, list messages
- **Posts**: Create, list, like/unlike posts

**Authentication**: Most endpoints require JWT (sent via cookies or Authorization header).

---

## Frontend Overview

- Built with React (Vite) and TailwindCSS
- Pages: Landing, Login, Dashboard, Feed, Marketplace, Messaging, Profile, SwapFlow, UserProfile, Docs
- Context Providers: Auth, Socket, VideoCall
- Components: Navbar, Footer, Layout, ProtectedRoute, VideoCallModal, etc.
- Services: API abstraction for backend communication

---

## Contribution Guidelines

1. Fork the repository and create a new branch for your feature or bugfix.
2. Follow the existing code style and structure.
3. Write clear commit messages.
4. Test your changes locally before submitting a pull request.
5. For major changes, open an issue first to discuss your proposal.

---

## License

This project is licensed under the MIT License.
