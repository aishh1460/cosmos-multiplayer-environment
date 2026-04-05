# Cosmos — Real-Time Multiplayer 2D Virtual World

A production-ready multiplayer virtual environment with proximity-based chat, built on PixiJS, React, Socket.IO, PostgreSQL, and Redis.

---

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL running locally (database: `cosmos`)
- Redis running locally

### 1. Backend
```bash
cd backend
cp .env.example .env   # edit DATABASE_URL / REDIS_URL if needed
npm install
npm run dev            # starts on http://localhost:3001
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev            # starts on http://localhost:5173
```

Open `http://localhost:5173`, enter a username, and start exploring!

---

## Project Structure

```
cosmos/
├── backend/
│   ├── src/
│   │   ├── index.js              # HTTP + Socket.IO server entry
│   │   ├── config/
│   │   │   ├── env.js            # env-var loader
│   │   │   ├── db.js             # PostgreSQL pool
│   │   │   └── redis.js          # ioredis publisher + subscriber
│   │   ├── db/
│   │   │   ├── schema.sql        # DDL: users, positions, rooms, messages
│   │   │   └── init.js           # runs schema on startup
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Position.js
│   │   │   ├── Room.js
│   │   │   └── Message.js
│   │   ├── services/
│   │   │   ├── proximityService.js  # spatial grid partitioning
│   │   │   └── chatService.js       # proximity room lifecycle
│   │   ├── handlers/
│   │   │   └── movementHandler.js   # move event + proximity diffing
│   │   └── socket/
│   │       └── socketManager.js     # registers all socket events
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── App.jsx               # login → connecting → game phases
    │   ├── socket/
    │   │   └── socketClient.js   # singleton socket.io client
    │   ├── hooks/
    │   │   ├── useGame.js        # player map state
    │   │   ├── useChat.js        # proximity room + message state
    │   │   └── useMovement.js    # WASD/arrow rAF loop, 30fps emit
    │   └── components/
    │       ├── GameCanvas.jsx    # PixiJS canvas, camera, avatars
    │       ├── ChatPanel.jsx     # proximity chat overlay
    │       ├── LoginScreen.jsx   # username entry
    │       └── HUD.jsx           # online count, key hints, alerts
    └── tailwind.config.js
```

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3001` | Backend HTTP port |
| `DATABASE_URL` | — | PostgreSQL connection string |
| `REDIS_URL` | `redis://localhost:6379` | Redis connection string |
| `CLIENT_ORIGIN` | `http://localhost:5173` | CORS allowed origin |
| `PROXIMITY_RADIUS` | `100` | Chat proximity distance (units) |

---

## Socket Event Reference

| Direction | Event | Payload |
|---|---|---|
| Client → Server | `move` | `{ x, y }` |
| Client → Server | `send_message` | `{ roomId, content }` |
| Server → Client | `world_state` | `{ self, players[] }` |
| Server → Client | `user_joined` | `{ userId, username, avatar, x, y }` |
| Server → Client | `user_left` | `{ userId }` |
| Server → Client | `position_update` | `{ userId, username, avatar, x, y }` |
| Server → Client | `proximity_enter` | `{ roomId, peerId, history[] }` |
| Server → Client | `proximity_exit` | `{ roomId, peerId }` |
| Server → Client | `chat_message` | `{ id, roomId, senderId, senderName, content, timestamp }` |

---

## Architecture Notes

- **Spatial grid** partitions the 2000×1500 world into 100-unit cells. Position updates only broadcast to users in the same or neighboring cells (9 cells checked).
- **Redis Pub/Sub** fans out `position_update` events across multiple Node.js instances for horizontal scaling.
- **Duplicate connection prevention**: if a user reconnects, the old socket is disconnected.
- **Proximity rooms** are per-pair (sorted user ID pair), so room assignment is deterministic and persistent.
- **PixiJS camera** follows the local player; the world container is translated so the player is always centered.
