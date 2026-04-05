const http = require('http');
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');
const env = require('./config/env');
const initDb = require('./db/init');
// const { subscriber } = require('./config/redis');
const { registerSocket } = require('./socket/socketManager');

const app = express();
app.use(cors({ origin: env.clientOrigin }));
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: env.clientOrigin,
    methods: ['GET', 'POST'],
  },
  transports: ['websocket', 'polling'],
});

// Redis subscriber: forward position_update from other server instances
// subscriber.subscribe('position_update', (err) => {
//   if (err) console.error('Redis subscribe error', err);
// });
// 
// subscriber.on('message', (channel, message) => {
//   if (channel === 'position_update') {
//     try {
//       const data = JSON.parse(message);
//       // Broadcast to all local sockets (cross-server fan-out)
//       io.emit('position_update', data);
//     } catch (e) {
//       console.error('Redis message parse error', e);
//     }
//   }
// });

io.on('connection', (socket) => {
  registerSocket(io, socket).catch((err) => {
    console.error('Socket registration error', err);
    socket.disconnect(true);
  });
});

async function start() {
  try {
    await initDb();
    server.listen(env.port, () => {
      console.log(`Cosmos backend running on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
