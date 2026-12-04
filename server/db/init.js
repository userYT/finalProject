const pool = require('./pool');
const fs = require('fs');
const path = require('path');

async function initDB() {
  const sql = fs.readFileSync(path.join(__dirname, 'init.sql'), 'utf8');
  try {
    await pool.query(sql);
    console.log('Database tables created successfully');
  } catch (err) {
    console.error('Error creating tables:', err.message);
    throw err;
  }
}

module.exports = initDB;
