const mysql = require('mysql2/promise');
require('dotenv').config();

const masterPool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: 'rms_master',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = masterPool;
