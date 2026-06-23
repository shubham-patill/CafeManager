const mysql = require('mysql2/promise');
require('dotenv').config();

const tenantPools = {};

const getTenantPool = (dbName, dbUser, dbPass) => {
  if (tenantPools[dbName]) {
    return tenantPools[dbName];
  }

  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: dbUser,
    password: dbPass,
    database: dbName,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });

  tenantPools[dbName] = pool;
  return pool;
};

module.exports = { getTenantPool };
