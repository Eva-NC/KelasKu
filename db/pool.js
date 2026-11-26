// db/pool.js — Koneksi PostgreSQL (Neon Serverless WSS port 443 untuk Neon Cloud, pg.Pool untuk lokal)
require('dotenv').config();
const { Pool: PgPool } = require('pg');
const { Pool: NeonPool, neonConfig } = require('@neondatabase/serverless');
const ws = require('ws');

neonConfig.webSocketConstructor = ws;

function isNeonUrl(url) {
  return Boolean(url && url.includes('neon.tech'));
}

function createPoolFromUrl(connectionString) {
  if (isNeonUrl(connectionString)) {
    return new NeonPool({ connectionString });
  }

  if (connectionString) {
    const needsSsl = process.env.PGSSL === 'true' || connectionString.includes('sslmode=require');
    return new PgPool({
      connectionString,
      ssl: needsSsl ? { rejectUnauthorized: false } : false,
      max: 10,
      idleTimeoutMillis: 30000
    });
  }

  return new PgPool({
    host: process.env.PGHOST || 'localhost',
    port: Number(process.env.PGPORT || 5432),
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || '',
    database: process.env.PGDATABASE || 'kelasku'
  });
}

// Pool utama aplikasi memakai DATABASE_URL (Neon pooled)
const pool = createPoolFromUrl(process.env.DATABASE_URL);

pool.on('error', (err) => {
  console.error('[PostgreSQL] Unexpected idle client error:', err.message);
});

// Koneksi direct (DATABASE_URL_UNPOOLED) khusus untuk migrasi skema
function createDirectPool() {
  return createPoolFromUrl(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL);
}

async function checkConnection() {
  try {
    await pool.query('SELECT 1');
    return true;
  } catch (err) {
    console.warn('[PostgreSQL] Belum tersambung:', err.message);
    return false;
  }
}

module.exports = { pool, createDirectPool, checkConnection };
