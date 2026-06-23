const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function initMasterDB() {
  console.log('Initializing Master DB...');
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
    });

    await connection.query(`CREATE DATABASE IF NOT EXISTS rms_master`);
    console.log('Database rms_master created or already exists.');

    await connection.changeUser({ database: 'rms_master' });

    await connection.query(`
      CREATE TABLE IF NOT EXISTS restaurants (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        subdomain VARCHAR(255) UNIQUE NOT NULL,
        db_name VARCHAR(255) UNIQUE NOT NULL,
        db_user VARCHAR(255) NOT NULL,
        db_pass VARCHAR(255) NOT NULL,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Table restaurants created or already exists.');

    await connection.query(`
      CREATE TABLE IF NOT EXISTS super_admins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Table super_admins created or already exists.');

    // Seed a default super admin if none exist
    const [admins] = await connection.query('SELECT COUNT(*) as count FROM super_admins');
    if (admins[0].count === 0) {
      const passwordHash = await bcrypt.hash('admin123', 10);
      await connection.query(
        'INSERT INTO super_admins (email, password_hash) VALUES (?, ?)',
        ['admin@cafe.com', passwordHash]
      );
      console.log('Default super admin seeded: admin@cafe.com / admin123');
    } else {
      console.log('Super admin already exists, skipping seed.');
    }

    await connection.end();
    console.log('Master DB Initialization Complete!');
  } catch (error) {
    console.error('Error initializing Master DB:', error);
    process.exit(1);
  }
}

initMasterDB();
