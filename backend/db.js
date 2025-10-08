const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'host.docker.internal', // conecta al MySQL local
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '1841',
  database: process.env.DB_NAME || 'admindb1',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = pool;
