const pool = require('../config/db');

module.exports = {
  async findOrCreate(name) {
    let existing = await pool.query(
      'SELECT * FROM rooms WHERE name = $1',
      [name]
    );
    if (existing.rows.length > 0) return existing.rows[0];

    try {
      const result = await pool.query(
        'INSERT INTO rooms (name) VALUES ($1) RETURNING *',
        [name]
      );
      return result.rows[0];
    } catch (err) {
      if (err.code === '23505') { // unique_violation duplicate key
        existing = await pool.query(
          'SELECT * FROM rooms WHERE name = $1',
          [name]
        );
        return existing.rows[0];
      }
      throw err;
    }
  },

  async findById(id) {
    const result = await pool.query('SELECT * FROM rooms WHERE id = $1', [id]);
    return result.rows[0] || null;
  },
};
