const pool = require('../config/db');

module.exports = {
  async create(roomId, senderId, content) {
    const result = await pool.query(
      `INSERT INTO messages (room_id, sender_id, content)
       VALUES ($1, $2, $3) RETURNING *`,
      [roomId, senderId, content]
    );
    return result.rows[0];
  },

  async getRecent(roomId, limit = 50) {
    const result = await pool.query(
      `SELECT 
         m.id, 
         m.room_id AS "roomId", 
         m.sender_id AS "senderId", 
         m.content, 
         m.timestamp, 
         u.username, 
         u.avatar
       FROM messages m
       LEFT JOIN users u ON u.id = m.sender_id
       WHERE m.room_id = $1
       ORDER BY m.timestamp DESC
       LIMIT $2`,
      [roomId, limit]
    );
    return result.rows.reverse();
  },
};
