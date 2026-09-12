/**
 * Load .env independently of the current working directory.
 *
 * `require('dotenv').config()` resolves `.env` against process.cwd(), not against
 * the file that calls it. After the backend/ mobile/ web/ restructure that broke
 * every entrypoint here: `.env` sits at the REPO ROOT, one level above backend/,
 * so `cd backend && npm start` loaded zero variables and the process died on the
 * JWT_SECRET fail-fast. cPanel happened to keep working only because it runs from
 * the old flat layout.
 *
 * Checked in order, first hit wins, so a backend/.env can override the shared root
 * one on a machine that wants them separate.
 */
const path = require('path');
const fs = require('fs');

const CANDIDATES = [
  path.resolve(__dirname, '..', '.env'),        // backend/.env
  path.resolve(__dirname, '..', '..', '.env'),  // repo root — where it actually lives
];

function loadEnv() {
  for (const file of CANDIDATES) {
    if (fs.existsSync(file)) {
      require('dotenv').config({ path: file });
      return file;
    }
  }
  // Not fatal: a real deployment may inject env vars directly (cPanel panel vars,
  // systemd, a container). The caller's own fail-fast catches a genuinely empty env.
  return null;
}

module.exports = loadEnv;
