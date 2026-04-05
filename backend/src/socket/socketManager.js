const UserModel = require('../models/User');
const PositionModel = require('../models/Position');
const proximityService = require('../services/proximityService');
const chatService = require('../services/chatService');
const { handleMove, cleanupMovement } = require('../handlers/movementHandler');

const connectedUsers = new Map(); // userId -> socketId (prevent duplicates)

async function registerSocket(io, socket) {
  const { username } = socket.handshake.auth;

  if (!username || typeof username !== 'string' || username.trim().length === 0) {
    socket.emit('error', { message: 'Username required' });
    socket.disconnect(true);
    return;
  }

  const cleanName = username.trim().slice(0, 30);

  const user = await UserModel.findOrCreate(cleanName);
  const position = await PositionModel.getByUserId(user.id);

  // Prevent duplicate connections for same user
  const existingSocketId = connectedUsers.get(user.id);
  if (existingSocketId && existingSocketId !== socket.id) {
    const existingSocket = io.sockets.sockets.get(existingSocketId);
    if (existingSocket) {
      existingSocket.emit('error', { message: 'Connected from another tab' });
      existingSocket.disconnect(true);
    }
  }

  socket.userId = user.id;
  socket.username = user.username;
  socket.avatar = user.avatar;
  connectedUsers.set(user.id, socket.id);

  proximityService.updatePosition(user.id, position.x, position.y, socket.id);

  // Send current world state to the new user
  const allUsers = proximityService.getAllUsers();
  socket.emit('world_state', {
    self: { userId: user.id, username: user.username, avatar: user.avatar, x: position.x, y: position.y },
    players: allUsers.filter((u) => u.userId !== user.id),
  });

  // Announce to everyone
  socket.broadcast.emit('user_joined', {
    userId: user.id,
    username: user.username,
    avatar: user.avatar,
    x: position.x,
    y: position.y,
  });

  console.log(`[+] ${user.username} connected (${socket.id})`);

  // --- Event handlers ---

  socket.on('move', (data) => {
    handleMove(io, socket, data).catch(console.error);
  });

  socket.on('send_message', async ({ roomId, content }) => {
    if (!roomId || !content || typeof content !== 'string') return;
    const trimmed = content.trim().slice(0, 500);
    if (!trimmed) return;
    chatService.broadcastMessage(io, socket, roomId, trimmed).catch(console.error);
  });

  socket.on('disconnect', () => {
    console.log(`[-] ${socket.username} disconnected`);
    connectedUsers.delete(socket.userId);
    proximityService.removeUser(socket.userId);
    cleanupMovement(socket.id);
    chatService.cleanupSocket(socket);

    io.emit('user_left', { userId: socket.userId });
  });
}

module.exports = { registerSocket };
