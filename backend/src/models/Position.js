const pool = require('../config/db');

const DEFAULT_X = 400;
const DEFAULT_Y = 300;

module.exports = {
  async upsert(userId, x, y) {
    await pool.query(
      `INSERT INTO positions (user_id, x, y, updated_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (user_id) DO UPDATE
       SET x = $2, y = $3, updated_at = NOW()`,
      [userId, x, y]
    );
  },

  async getAll() {
    const result = await pool.query(
      'SELECT user_id, x, y FROM positions'
    );
    return result.rows;
  },

  async getByUserId(userId) {
    const result = await pool.query(
      'SELECT x, y FROM positions WHERE user_id = $1',
      [userId]
    );
    return result.rows[0] || { x: DEFAULT_X, y: DEFAULT_Y };
  },

  async delete(userId) {
    await pool.query('DELETE FROM positions WHERE user_id = $1', [userId]);
  },
};
