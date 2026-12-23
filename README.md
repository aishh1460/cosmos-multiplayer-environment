<div align="center">

# 🌌 Cosmos — Multiplayer 2D Virtual World

### ✨ Explore a shared world. Move in real time. Chat with nearby players. ✨

![Cosmos Banner](https://capsule-render.vercel.app/api?type=waving&color=0:6A5ACD,100:00C2FF&height=190&section=header&text=🌍%20COSMOS&fontSize=48&fontColor=ffffff&animation=fadeIn&fontAlignY=35&desc=Your%20little%20corner%20of%20the%20multiplayer%20universe&descAlignY=60)

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![PixiJS](https://img.shields.io/badge/PixiJS-2D%20Rendering-E72264?logo=pixijs&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-Realtime-010101?logo=socketdotio&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white)
![License](https://img.shields.io/badge/License-Not%20specified-lightgrey)

</div>

> 🕹️ A browser-based virtual world where players can walk around together and start conversations when they get close.

## 🌠 About the Project

Cosmos is a browser-based multiplayer virtual world where users enter a shared 2D space, move around with other players, and chat when they are nearby. The application uses a React + PixiJS frontend and a Node.js/Socket.IO backend, with PostgreSQL for persistent data and Redis configuration for scaling support.

## 🎮 Features

- **Username-based entry** — join the world by choosing a username.
- **Live multiplayer world** — see other connected users and their avatars in the shared environment.
- **Real-time movement** — move using keyboard controls, with position updates sent over Socket.IO.
- **Proximity-based chat** — chat with another player when they are within the configured distance.
- **Chat history** — load recent messages when entering a proximity chat room.
- **Persistent user data** — store usernames, avatar colors, positions, chat rooms, and messages in PostgreSQL.
- **Spatial grid optimization** — partition the world into cells to narrow down nearby-player checks.
- **HUD and game overlays** — display player/world information and chat in the game interface.
- **Health endpoint** — backend status check at `/health`.

## 🧰 Tech Stack

### Frontend
- React 18
- Vite
- PixiJS 7
- `@pixi/react`
- Socket.IO Client
- Tailwind CSS

### Backend
- Node.js
- Express
- Socket.IO
- PostgreSQL (`pg`)
- Redis / ioredis configuration
- UUID
- dotenv
- CORS

## 🗂️ Project Structure

```text
cos-main/
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── index.js                 # HTTP and Socket.IO server
│       ├── config/
│       │   ├── env.js               # Environment configuration
│       │   ├── db.js                # PostgreSQL connection pool
│       │   └── redis.js              # Redis publisher/subscriber setup
│       ├── db/
│       │   ├── schema.sql            # Database tables and indexes
│       │   └── init.js                # Database initialization
│       ├── handlers/
│       │   └── movementHandler.js     # Player movement and proximity changes
│       ├── models/
│       │   ├── User.js
│       │   ├── Position.js
│       │   ├── Room.js
│       │   └── Message.js
│       ├── services/
│       │   ├── proximityService.js    # Spatial grid and nearby-player lookup
│       │   └── chatService.js          # Proximity rooms and message handling
│       └── socket/
│           └── socketManager.js        # Socket connection and event registration
└── frontend/
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── components/
        │   ├── LoginScreen.jsx
        │   ├── GameCanvas.jsx
        │   ├── ChatPanel.jsx
        │   └── HUD.jsx
        ├── hooks/
        │   ├── useGame.js
        │   ├── useChat.js
        │   └── useMovement.js
        ├── socket/
        │   └── socketClient.js
        ├── main.jsx
        └── index.css
```

## 📋 Prerequisites

- Node.js 18 or later
- npm
- PostgreSQL
- Redis (configured in the backend; cross-instance position broadcasting is currently optional/commented in the server entry point)

## 🚀 Run Locally

### 🐘 1. Set up PostgreSQL

Create a PostgreSQL database named `cosmos`.

Example using `psql`:

```sql
CREATE DATABASE cosmos;
```

The backend initializes the tables from its schema when it starts.

### ⚙️ 2. Configure and start the backend

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` to match your local database and Redis configuration.

Install packages and run the development server:

```bash
npm install
npm run dev
```

Backend default URL:

```text
http://localhost:3001
```

Health check:

```text
http://localhost:3001/health
```

### 🖥️ 3. Start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite typically serves the app at:

```text
http://localhost:5173
```

Open the frontend URL in your browser, enter a username, and join the virtual world.

## 🔐 Environment Variables

Configure these in `backend/.env`:

| Variable | Example / Default | Description |
|---|---|---|
| `PORT` | `3001` | Backend server port |
| `DATABASE_URL` | `postgresql://postgres:password@localhost:5432/cosmos` | PostgreSQL connection string |
| `REDIS_URL` | `redis://localhost:6379` | Redis connection URL |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed frontend origin for CORS and Socket.IO |
| `PROXIMITY_RADIUS` | `100` | Distance threshold for proximity chat |

## 🔄 How It Works

1. A user enters a username in the frontend.
2. The frontend connects to the backend using Socket.IO.
3. The backend finds or creates the user record and loads their saved position.
4. The server sends the current world state, including the joining player and other connected players.
5. Movement events update the player's position and notify relevant clients.
6. The backend uses a spatial grid to identify nearby users efficiently.
7. When users enter chat proximity, a pair-based room is created or reused and recent chat history is sent.
8. Messages sent in the room are stored in PostgreSQL and broadcast to room members.

## 📡 Socket Events

| Direction | Event | Description |
|---|---|---|
| Client → Server | `move` | Send a player's new `{ x, y }` position |
| Client → Server | `send_message` | Send a message with `{ roomId, content }` |
| Server → Client | `world_state` | Initial player and world state |
| Server → Client | `user_joined` | Notify clients that a player joined |
| Server → Client | `user_left` | Notify clients that a player disconnected |
| Server → Client | `position_update` | Update a player's position |
| Server → Client | `proximity_enter` | Notify client of a proximity chat room and recent history |
| Server → Client | `proximity_exit` | Notify client that proximity chat ended |
| Server → Client | `chat_message` | Deliver a chat message to room members |
| Server → Client | `error` | Report a connection or username error |

## 🗃️ Database

The PostgreSQL schema defines:

- **users** — user ID, unique username, avatar color, and creation time.
- **positions** — each user's saved world coordinates and update timestamp.
- **rooms** — persistent chat room identifiers and unique room names.
- **messages** — room, sender, message content, and timestamp.

Indexes support retrieving recent messages by room and looking up recently updated positions.

## 🛠️ Development Scripts

### Backend

```bash
npm run dev      # Run with nodemon
npm start        # Run with Node.js
```

### Frontend

```bash
npm run dev      # Start Vite development server
npm run build    # Build production frontend assets
npm run preview  # Preview the production build
```

---

## Architecture Notes

- **Spatial grid** partitions the 2000×1500 world into 100-unit cells. Position updates only broadcast to users in the same or neighboring cells (9 cells checked).
- **Redis Pub/Sub** fans out `position_update` events across multiple Node.js instances for horizontal scaling.
- **Duplicate connection prevention**: if a user reconnects, the old socket is disconnected.
- **Proximity rooms** are per-pair (sorted user ID pair), so room assignment is deterministic and persistent.
- **PixiJS camera** follows the local player; the world container is translated so the player is always centered.
