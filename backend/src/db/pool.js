const { Pool } = require('pg');

const DATABASE_URL = process.env.DATABASE_URL;
const isProd = process.env.NODE_ENV === 'production';
// Local Postgres (e.g. Namecheap cPanel) does not speak SSL — force it OFF for
// localhost/127.0.0.1 regardless of NODE_ENV. Otherwise use SSL for Neon / Railway
// (production), allowing self-signed certs common on PaaS.
const isLocalDb = !!DATABASE_URL && /@(localhost|127\.0\.0\.1)[:/]/.test(DATABASE_URL);

const sslConfig = isLocalDb
  ? false
  : (isProd || (DATABASE_URL && DATABASE_URL.includes('neon.tech')))
    ? { rejectUnauthorized: process.env.DB_SSL_NO_VERIFY !== 'true' }
    : false;

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: sslConfig,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err) => {
  console.error('Unexpected pool error:', err);
});

module.exports = pool;
