/**
 * Email + password authentication.
 *
 * WHY THIS EXISTS
 * Instagram OAuth only ever worked for TESTERS. Both scopes this app requests —
 * instagram_business_basic and instagram_business_manage_comments — sit at
 * Standard access, which means testers only. Advanced Access requires a business
 * portfolio, and this Meta account is barred from creating one (proven by
 * building a fresh app and hitting the identical block). A production app
 * therefore cannot use Instagram login at all.
 *
 * OAuth is NOT removed: existing accounts keep working, and anyone holding a
 * tester role still gets the better path. This runs alongside it.
 *
 * PASSWORD HASHING
 * Node's built-in scrypt, not bcrypt. bcrypt needs a native compile, which on
 * this cPanel host means build tools that may not survive a Node upgrade. scrypt
 * ships with Node, is memory-hard, and is explicitly recommended for password
 * storage. Parameters live IN the hash string so they can be raised later without
 * invalidating existing passwords.
 *
 * THE HANDLE PROBLEM
 * Without OAuth the Instagram handle is a string the user TYPED — an unverified
 * claim. Campaigns point at it and show-once keys off it, so an unverified handle
 * lets someone claim another creator's identity. It is stored with
 * handle_verified = false until an ownership proof succeeds; nothing here treats
 * a typed handle as trustworthy.
 */
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const pool = require('../db/pool');
const logger = require('../utils/logger');

const SCRYPT_N = 16384;   // CPU/memory cost. Raise, never lower.
const SCRYPT_r = 8;
const SCRYPT_p = 1;
const KEYLEN = 64;

// Mirrors the OAuth path so a session established either way behaves identically.
const TOKEN_TTL = '30d';

function authError(message, code, status = 400) {
  const e = new Error(message);
  e.code = code;
  e.status = status;
  return e;
}

function hashPassword(password) {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(password, salt, KEYLEN, { N: SCRYPT_N, r: SCRYPT_r, p: SCRYPT_p }, (err, dk) => {
      if (err) return reject(err);
      resolve(`scrypt$${SCRYPT_N}$${SCRYPT_r}$${SCRYPT_p}$${salt}$${dk.toString('hex')}`);
    });
  });
}

function verifyPassword(password, stored) {
  return new Promise((resolve) => {
    if (!stored || typeof stored !== 'string') return resolve(false);
    const parts = stored.split('$');
    if (parts.length !== 6 || parts[0] !== 'scrypt') return resolve(false);
    const [, N, r, p, salt, hex] = parts;
    crypto.scrypt(password, salt, KEYLEN,
      { N: Number(N), r: Number(r), p: Number(p) }, (err, dk) => {
        if (err) return resolve(false);
        const a = Buffer.from(hex, 'hex');
        // timingSafeEqual throws on a length mismatch, so guard before comparing.
        if (a.length !== dk.length) return resolve(false);
        // Constant-time: a plain === leaks how much of the hash matched.
        resolve(crypto.timingSafeEqual(a, dk));
      });
  });
}

/**
 * Instagram handles: 1-30 chars, letters/digits/._ only. Normalised to lower case
 * because Instagram treats them case-insensitively — storing two casings as two
 * identities would break show-once.
 */
function parseHandle(input) {
  if (!input || typeof input !== 'string') return null;
  let h = input.trim();
  if (h.startsWith('@')) h = h.slice(1);
  // Accept a pasted profile URL as well as a bare handle.
  const m = h.match(/instagram\.com\/([A-Za-z0-9._]+)/i);
  if (m) h = m[1];
  h = h.toLowerCase();
  if (!/^[a-z0-9._]{1,30}$/.test(h)) return null;
  return h;
}

function normaliseEmail(input) {
  if (!input || typeof input !== 'string') return null;
  const e = input.trim().toLowerCase();
  // Deliberately permissive. Strict RFC validation rejects real addresses, and the
  // only thing that actually proves an address works is sending mail to it.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) || e.length > 254) return null;
  return e;
}

function signToken(accountId) {
  return jwt.sign({ userId: accountId }, process.env.JWT_SECRET,
    { algorithm: 'HS256', expiresIn: TOKEN_TTL });
}

module.exports = {
  hashPassword, verifyPassword, parseHandle, normaliseEmail, signToken, authError,
};
