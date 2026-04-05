const env = require('../config/env');

const CELL_SIZE = env.proximityRadius;
const PROXIMITY_RADIUS = env.proximityRadius;

// userMap: userId -> { x, y, socketId }
const userMap = new Map();
// grid: cellKey -> Set of userIds
const grid = new Map();

function cellKey(x, y) {
  return `${Math.floor(x / CELL_SIZE)}:${Math.floor(y / CELL_SIZE)}`;
}

function getNeighborCells(x, y) {
  const cx = Math.floor(x / CELL_SIZE);
  const cy = Math.floor(y / CELL_SIZE);
  const keys = [];
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      keys.push(`${cx + dx}:${cy + dy}`);
    }
  }
  return keys;
}

function removeFromGrid(userId) {
  const data = userMap.get(userId);
  if (!data) return;
  const key = cellKey(data.x, data.y);
  const cell = grid.get(key);
  if (cell) {
    cell.delete(userId);
    if (cell.size === 0) grid.delete(key);
  }
}

function addToGrid(userId, x, y) {
  const key = cellKey(x, y);
  if (!grid.has(key)) grid.set(key, new Set());
  grid.get(key).add(userId);
}

function updatePosition(userId, x, y, socketId) {
  removeFromGrid(userId);
  userMap.set(userId, { x, y, socketId });
  addToGrid(userId, x, y);
}

function getNearbyUsers(requestingUserId, x, y) {
  const nearby = [];
  const neighborKeys = getNeighborCells(x, y);

  for (const key of neighborKeys) {
    const cell = grid.get(key);
    if (!cell) continue;
    for (const uid of cell) {
      if (uid === requestingUserId) continue;
      const data = userMap.get(uid);
      if (!data) continue;
      const dx = data.x - x;
      const dy = data.y - y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < PROXIMITY_RADIUS) {
        nearby.push({ userId: uid, socketId: data.socketId, distance: dist });
      }
    }
  }
  return nearby;
}

function getAllUsers() {
  const result = [];
  for (const [userId, data] of userMap.entries()) {
    result.push({ userId, ...data });
  }
  return result;
}

function removeUser(userId) {
  removeFromGrid(userId);
  userMap.delete(userId);
}

function getUser(userId) {
  return userMap.get(userId) || null;
}

module.exports = {
  updatePosition,
  getNearbyUsers,
  getAllUsers,
  removeUser,
  getUser,
  PROXIMITY_RADIUS,
};
