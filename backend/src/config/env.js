require('dotenv').config();

module.exports = {
  port: parseInt(process.env.PORT || '3001', 10),
  databaseUrl: process.env.DATABASE_URL,
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  proximityRadius: parseInt(process.env.PROXIMITY_RADIUS || '100', 10),
};
