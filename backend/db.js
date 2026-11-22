/**
 * backend/db.js
 *
 * Strictly READ-ONLY MySQL connection pool for uniFindNepal.
 * Queries university_major_db to power all student discovery features,
 * while blocking any SQL statement that attempts to modify the database
 * (INSERT, UPDATE, DELETE, DROP, ALTER, CREATE, TRUNCATE, RENAME, GRANT, etc.).
 */

const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const rawPool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'university_major_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

/**
 * Verifies that a SQL statement is strictly read-only (SELECT or SHOW).
 */
function assertReadOnlySql(sql) {
  const normalized = String(sql || '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/--.*$/gm, '')
    .trim();

  if (!/^(SELECT|SHOW)\b/i.test(normalized)) {
    throw new Error('READ_ONLY_VIOLATION: Only SELECT and SHOW queries are permitted on university_major_db.');
  }

  const forbidden = /\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|TRUNCATE|RENAME|REPLACE|GRANT|REVOKE|LOCK|UNLOCK)\b/i;
  if (forbidden.test(normalized)) {
    throw new Error('READ_ONLY_VIOLATION: Database modification statements are strictly prohibited.');
  }
}

/**
 * Read-only wrapper around the MySQL connection pool.
 */
const pool = {
  async query(sql, params = []) {
    assertReadOnlySql(sql);
    return rawPool.query(sql, params);
  },
  async execute(sql, params = []) {
    assertReadOnlySql(sql);
    return rawPool.execute(sql, params);
  }
};

/**
 * Helper function to test database connectivity using a safe SELECT query.
 */
async function testConnection() {
  const [rows] = await pool.query('SELECT DATABASE() AS db, VERSION() AS version');
  return rows[0];
}

module.exports = {
  pool,
  testConnection,
  assertReadOnlySql
};
