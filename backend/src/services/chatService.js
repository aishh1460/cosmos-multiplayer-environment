const Room = require('../models/Room');
const Message = require('../models/Message');

// Track which rooms a socket is in: socketId -> Set<roomId>
const socketRooms = new Map();

async function getOrCreateRoom(userAId, userBId) {
  const sorted = [userAId, userBId].sort();
  const roomName = `proximity:${sorted[0]}:${sorted[1]}`;
  const room = await Room.findOrCreate(roomName);
  return room;
}

async function enterProximity(io, socket, peerId) {
  const room = await getOrCreateRoom(socket.userId, peerId);
  const roomId = room.id;

  socket.join(roomId);

  if (!socketRooms.has(socket.id)) socketRooms.set(socket.id, new Set());
  socketRooms.get(socket.id).add(roomId);

  const history = await Message.getRecent(roomId, 50);

  socket.emit('proximity_enter', {
    roomId,
    peerId,
    history,
  });

  return roomId;
}

async function exitProximity(io, socket, peerId) {
  const room = await getOrCreateRoom(socket.userId, peerId);
  const roomId = room.id;

  socket.leave(roomId);

  if (socketRooms.has(socket.id)) {
    socketRooms.get(socket.id).delete(roomId);
  }

  socket.emit('proximity_exit', { roomId, peerId });
  return roomId;
}

async function broadcastMessage(io, socket, roomId, content) {
  const msg = await Message.create(roomId, socket.userId, content);

  io.to(roomId).emit('chat_message', {
    id: msg.id,
    roomId,
    senderId: socket.userId,
    senderName: socket.username,
    senderAvatar: socket.avatar,
    content: msg.content,
    timestamp: msg.timestamp,
  });
}

function cleanupSocket(socket) {
  socketRooms.delete(socket.id);
}

module.exports = {
  enterProximity,
  exitProximity,
  broadcastMessage,
  cleanupSocket,
};
