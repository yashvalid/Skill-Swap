# SkillSwap

SkillSwap is a peer-to-peer skill exchange platform where people teach what they know and learn what they need without monetary transactions. It pairs learners and mentors through skill-based matching and connects them with private messaging, video and audio calls, AI-generated 4-week study plans, customizable avatars, and a community showcase feed.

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
- **Accounts & Security**: Secure sign-in, session revocation on logout, rate limiting, and partner-only access controls.
- **Skill Marketplace & Matching**: List skills to teach or learn, browse the marketplace, and get partner recommendations.
- **Skill Swap Workflow**: Send, accept, reject, complete, and rate peer-to-peer skill swaps.
- **Private Messaging**: Real-time chat with message privacy, read receipts, typing indicators, and partner-only online presence.
- **Video Calls & Live Studio**: Peer-to-peer audio/video calls and a shared live practice workspace.
- **AI Study Plans**: Generate 4-week reciprocal learning roadmaps tailored to each swap.
- **Profiles & Customizable Avatars**: Customize illustrated avatars or upload your own profile picture.
- **Community Showcase Feed**: Share image and video posts, like, and comment on swap milestones.
- **Web & Mobile**: Responsive web app with Android support.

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
