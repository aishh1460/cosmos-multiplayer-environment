const proximityService = require('../services/proximityService');
const chatService = require('../services/chatService');
const PositionModel = require('../models/Position');
// const { publisher } = require('../config/redis');

// Track per-socket proximity state: socketId -> Set<peerId>
const socketProximity = new Map();

const CANVAS_WIDTH = 2000;
const CANVAS_HEIGHT = 1500;

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

async function handleMove(io, socket, data) {
  const { x: rawX, y: rawY } = data;

  const x = clamp(rawX, 0, CANVAS_WIDTH);
  const y = clamp(rawY, 0, CANVAS_HEIGHT);

  proximityService.updatePosition(socket.userId, x, y, socket.id);

  // Persist to DB asynchronously, don't block response
  PositionModel.upsert(socket.userId, x, y).catch(console.error);

  // Publish to Redis for multi-server scaling
  // publisher.publish('position_update', JSON.stringify({
  //   userId: socket.userId,
  //   username: socket.username,
  //   avatar: socket.avatar,
  //   x,
  //   y,
  // })).catch(console.error);

  const nearbyNow = proximityService.getNearbyUsers(socket.userId, x, y);
  const nearbyNowIds = new Set(nearbyNow.map((u) => u.userId));

  if (!socketProximity.has(socket.id)) {
    socketProximity.set(socket.id, new Set());
  }
  const prevNearbyIds = socketProximity.get(socket.id);

  // Send position update to nearby sockets
  const payload = {
    userId: socket.userId,
    username: socket.username,
    avatar: socket.avatar,
    x,
    y,
  };

  for (const nearby of nearbyNow) {
    io.to(nearby.socketId).emit('position_update', payload);
  }
  // Also send self update to all nearby so they can see us
  socket.emit('position_update', { ...payload, self: true });

  // Detect proximity_enter for new neighbors
  for (const nearby of nearbyNow) {
    if (!prevNearbyIds.has(nearby.userId)) {
      prevNearbyIds.add(nearby.userId);

      // Notify both parties
      chatService.enterProximity(io, socket, nearby.userId).catch(console.error);

      const peerSocketId = nearby.socketId;
      const peerSocket = io.sockets.sockets.get(peerSocketId);
      if (peerSocket) {
        chatService.enterProximity(io, peerSocket, socket.userId).catch(console.error);
      }
    }
  }

  // Detect proximity_exit for departed neighbors
  for (const prevId of prevNearbyIds) {
    if (!nearbyNowIds.has(prevId)) {
      prevNearbyIds.delete(prevId);

      chatService.exitProximity(io, socket, prevId).catch(console.error);

      const prevUser = proximityService.getUser(prevId);
      if (prevUser) {
        const peerSocket = io.sockets.sockets.get(prevUser.socketId);
        if (peerSocket) {
          chatService.exitProximity(io, peerSocket, socket.userId).catch(console.error);
        }
      }
    }
  }
}

function cleanupMovement(socketId) {
  socketProximity.delete(socketId);
}

module.exports = { handleMove, cleanupMovement };
