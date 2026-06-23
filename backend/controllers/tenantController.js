const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const masterPool = require('../db/master');
const tenantSchemaSQL = require('../db/tenantSchema');
require('dotenv').config();

async function createTenant(req, res) {
  const { name, subdomain } = req.body;

  if (!name || !subdomain) {
    return res.status(400).json({ error: 'Restaurant name and subdomain are required.' });
  }

  // Sanitize subdomain: lowercase, alphanumeric + underscores only
  const safeSubdomain = subdomain.toLowerCase().replace(/[^a-z0-9_]/g, '_');
  const dbName = `rms_tenant_${safeSubdomain}`;

  // Use root credentials from env for tenant DB creation
  const dbUser = process.env.DB_USER;
  const dbPass = process.env.DB_PASS;

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: dbUser,
    password: dbPass,
  });

  try {
    // 1. Create the tenant database
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    console.log(`Database ${dbName} created.`);

    // 2. Switch to the new database and run schema
    await connection.changeUser({ database: dbName });
    for (const sql of tenantSchemaSQL) {
      await connection.query(sql);
    }
    console.log(`Schema applied to ${dbName}.`);

    // 3. Register tenant in master DB
    await masterPool.execute(
      'INSERT INTO restaurants (name, subdomain, db_name, db_user, db_pass) VALUES (?, ?, ?, ?, ?)',
      [name, safeSubdomain, dbName, dbUser, dbPass]
    );

    await connection.end();

    res.status(201).json({
      message: `Restaurant "${name}" created successfully.`,
      subdomain: safeSubdomain,
      db_name: dbName,
    });
  } catch (err) {
    await connection.end();
    console.error('Create tenant error:', err);

    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'A restaurant with this subdomain already exists.' });
    }
    res.status(500).json({ error: 'Failed to create restaurant.' });
  }
}

async function getTenants(req, res) {
  try {
    const [rows] = await masterPool.execute(
      'SELECT id, name, subdomain, db_name, is_active, created_at FROM restaurants ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error('Get tenants error:', err);
    res.status(500).json({ error: 'Failed to fetch restaurants.' });
  }
}

async function toggleTenantStatus(req, res) {
  const { id } = req.params;
  try {
    const [rows] = await masterPool.execute('SELECT is_active FROM restaurants WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Restaurant not found.' });

    const newStatus = !rows[0].is_active;
    await masterPool.execute('UPDATE restaurants SET is_active = ? WHERE id = ?', [newStatus, id]);
    res.json({ message: `Restaurant ${newStatus ? 'activated' : 'deactivated'} successfully.` });
  } catch (err) {
    console.error('Toggle status error:', err);
    res.status(500).json({ error: 'Failed to update status.' });
  }
}

module.exports = { createTenant, getTenants, toggleTenantStatus };
