const { Pool } = require('pg');
require('dotenv').config();

// Create a connection pool
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT || 5432,
});

// Helper function to run queries
const query = async (text, params) => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('Executed query', { text, duration, rows: res.rowCount });
    return res;
  } catch (error) {
    console.error('Database Error:', error);
    throw error;
  }
};

// Example function to save a message
const saveMessage = async (convoId, senderId, content) => {
  const sql = `
    INSERT INTO messages (conversation_id, sender_id, content_encrypted)
    VALUES ($1, $2, $3)
    RETURNING *;
  `;
  return query(sql, [convoId, senderId, content]);
};

module.exports = {
  query,
  saveMessage,
};