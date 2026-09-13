/**
 * Passwordless device accounts.
 *
 * WHY
 * Instagram OAuth only ever worked for TESTERS: both requested scopes sit at
 * Standard access, and Advanced Access needs a business portfolio this Meta
 * account is barred from creating. So the login screen is a wall for every real
 * user, and email/password would only replace one wall with a smaller one.
 *
 * Competitors (TopFollow, InstaUp) ask for the user's Instagram PASSWORD. We ask
 * for nothing. That is the sharpest honest differentiator this product has, and
 * it is only available because we are not driving Instagram's private API.
 *
 * THE IDENTITY
 * The client generates a random id once and stores it. The server derives the
 * account key from it. That key goes in instagram_user_id — which stays NOT NULL
 * and unique — so account_history (the ban-evasion memory), device clustering and
 * every existing query keep working untouched.
 *
 * WHY THE KEY IS HASHED
 * instagram_user_id is exposed in places a raw device id should not be (admin
 * views, exports). Hashing with a server-side pepper also means a leaked database
 * does not hand someone a working list of account keys they could present as
 * their own — they would still need the pepper to mint one.
 *
 * WHAT THIS DOES NOT SOLVE
 * A device id is client-generated and therefore forgeable: clearing app data
 * mints a new identity, which is free ban evasion and a free signup bonus. That
 * is why NO welcome bonus is granted on this path until Play Integrity is live
 * (see grantWelcomeBonus below). Play Integrity attests genuine hardware and an
 * unmodified build, and it is available to us precisely because we ARE on Play —
 * the competitors, distributing sideloaded APKs, cannot have it.
 */
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const pool = require('../db/pool');
const logger = require('../utils/logger');

const TOKEN_TTL = '30d';

// Device ids are opaque to us; we only require enough entropy that they cannot be
// enumerated, and a bound so a client cannot post a megabyte.
const MIN_DEVICE_ID_LEN = 16;
const MAX_DEVICE_ID_LEN = 200;

function authError(message, code, status = 400) {
  const e = new Error(message);
  e.code = code;
  e.status = status;
  return e;
}

/**
 * Derive the stable account key from a device id.
 *
 * Prefixed so a device account is instantly distinguishable from a real Instagram
 * numeric id in the database, in logs, and in the admin panel. Without the prefix
 * the two namespaces could silently collide.
 */
function deriveAccountKey(deviceId) {
  const pepper = process.env.DEVICE_ID_PEPPER || process.env.JWT_SECRET;
  if (!pepper) throw authError('Server misconfigured', 'NO_PEPPER', 500);
  const h = crypto.createHmac('sha256', pepper).update(String(deviceId)).digest('hex');
  return `dev_${h.slice(0, 40)}`;
}

function validateDeviceId(deviceId) {
  if (!deviceId || typeof deviceId !== 'string') {
    throw authError('Missing device id', 'BAD_DEVICE_ID', 400);
  }
  const d = deviceId.trim();
  if (d.length < MIN_DEVICE_ID_LEN || d.length > MAX_DEVICE_ID_LEN) {
    throw authError('Invalid device id', 'BAD_DEVICE_ID', 400);
  }
  return d;
}

/**
 * Validate Android's ANDROID_ID.
 *
 * Why a hardware id at all: the random device id lives in app storage, so clearing
 * app data or reinstalling minted a brand-new account — observed on the test phone,
 * which produced accounts 20 and then 31. ANDROID_ID survives both (on Android 8+
 * it is scoped to device + user + app signing key), so one phone is one account.
 *
 * Returns the normalised id, or null when absent/unusable. Never throws: the web
 * has no hardware id and must keep working on the random id alone.
 *
 * 9774d56d682e549c is a known constant shipped by a batch of old devices and the
 * Android 2.2 emulator — thousands of phones share it, so it identifies nobody.
 */
const BROKEN_ANDROID_IDS = new Set(['9774d56d682e549c', '0000000000000000']);

function validateHardwareId(hwId) {
  if (typeof hwId !== 'string') return null;
  const h = hwId.trim().toLowerCase();
  if (!/^[0-9a-f]{16}$/.test(h)) return null;
  if (BROKEN_ANDROID_IDS.has(h)) return null;
  return h;
}

/** Account key for a hardware id. Namespaced so it can never equal a random-id key. */
function deriveHardwareKey(hwId) {
  return deriveAccountKey('hw:' + hwId);
}

function signToken(accountId) {
  return jwt.sign({ userId: accountId }, process.env.JWT_SECRET,
    { algorithm: 'HS256', expiresIn: TOKEN_TTL });
}

/**
 * Should a new device account receive the welcome bonus?
 *
 * NO, until Play Integrity is wired up. A device id costs nothing to regenerate,
 * so a bonus here is an unlimited faucet: clear app data, collect again, repeat.
 * Returning false is a deliberate product decision, not an oversight — the app
 * still works, new users simply start at zero and earn.
 *
 * Flip this on only together with an Integrity verdict check.
 */
function shouldGrantWelcomeBonus() {
  return process.env.DEVICE_WELCOME_BONUS === 'true';
}

module.exports = {
  deriveAccountKey, deriveHardwareKey, validateDeviceId, validateHardwareId,
  signToken, shouldGrantWelcomeBonus, authError,
};
