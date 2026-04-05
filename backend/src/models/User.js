const pool = require('../config/db');

const AVATAR_COLORS = [
  '#7c3aed', '#2563eb', '#16a34a', '#dc2626',
  '#d97706', '#0891b2', '#c026d3', '#ea580c',
];

function randomColor() {
  return AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
}

module.exports = {
  async findOrCreate(username) {
    const existing = await pool.query(
      'SELECT * FROM users WHERE username = $1',
      [username]
    );
    if (existing.rows.length > 0) return existing.rows[0];

    const result = await pool.query(
      'INSERT INTO users (username, avatar) VALUES ($1, $2) RETURNING *',
      [username, randomColor()]
    );
    return result.rows[0];
  },

  async findById(id) {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    return result.rows[0] || null;
  },
};
