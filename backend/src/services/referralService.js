/**
 * Referral system — ported from SubsShare's services/referralService.js.
 *
 * ┌─ WHY NOTHING IS PAID FOR A SIGNUP ─────────────────────────────────────────┐
 * │ SubsShare ran a flat "150 coins to the referrer / 100 to the referee after │
 * │ 24h + 5 tasks" model and RETIRED it on 2026-09-03. It paid for a           │
 * │ fabricated account's mere existence; with enough spare accounts that is    │
 * │ free money, and the 24h+5-task gate raised the cost of farming without     │
 * │ removing the incentive. It now pays a PERCENTAGE OF WHAT THE REFEREE       │
 * │ SPENDS — something an account that never spends cannot farm.               │
 * │                                                                            │
 * │ InstaBooster has no purchase flow yet, so there is nothing to take a        │
 * │ percentage of. This module therefore ships the STRUCTURE — codes, links,   │
 * │ pending referrals, the anti-farm guards, the clawback — and pays 0 until   │
 * │ payments exist. Do NOT "make it work" by reintroducing a flat signup       │
 * │ bonus; that is the exact model that had to be removed.                     │
 * └────────────────────────────────────────────────────────────────────────────┘
 */
const pool = require('../db/pool');
const logger = require('../utils/logger');

// No ambiguous characters (0/O, 1/I) so a code can be read off a screen and typed.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomCode(len = 6) {
  let s = '';
  for (let i = 0; i < len; i++) s += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  return s;
}

/**
 * Lazily generate the user's referral code on first need, and return it.
 * Retries on unique collision; also re-reads in case a concurrent request won the
 * race, so two parallel calls can never hand out two different codes.
 */
async function ensureReferralCode(userId) {
  const r = await pool.query('SELECT referral_code FROM instagram_accounts WHERE id=$1', [userId]);
  if (r.rows[0] && r.rows[0].referral_code) return r.rows[0].referral_code;

  for (let i = 0; i < 8; i++) {
    const code = randomCode();
    try {
      const upd = await pool.query(
        `UPDATE instagram_accounts SET referral_code=$1
          WHERE id=$2 AND referral_code IS NULL RETURNING referral_code`,
        [code, userId]
      );
      if (upd.rows.length) return upd.rows[0].referral_code;
      const again = await pool.query('SELECT referral_code FROM instagram_accounts WHERE id=$1', [userId]);
      if (again.rows[0] && again.rows[0].referral_code) return again.rows[0].referral_code;
    } catch (_) { /* unique collision — try another code */ }
  }
  logger.warn('referral code generation exhausted retries', { userId });
  return null;
}

/**
 * Record a PENDING referral at signup. No coins are minted here — see the header.
 *
 * Guards applied at this stage: unknown code, self-referral, and already-referred
 * (the referee_id PRIMARY KEY means a user can be referred exactly once, ever —
 * that is what stops "get banned, re-signup, claim again").
 */
async function applyReferralAtSignup(refereeId, code) {
  if (!code || typeof code !== 'string') return;
  const c = code.trim().toUpperCase();
  if (!c) return;

  try {
    const ref = await pool.query(
      'SELECT id FROM instagram_accounts WHERE referral_code=$1', [c]
    );
    const referrerId = ref.rows[0] && ref.rows[0].id;
    if (!referrerId || referrerId === refereeId) return;   // unknown code or self-referral

    await pool.query(
      `INSERT INTO referrals (referee_id, referrer_id, status) VALUES ($1,$2,'pending')
       ON CONFLICT (referee_id) DO NOTHING`,
      [refereeId, referrerId]
    );
    await pool.query(
      'UPDATE instagram_accounts SET referred_by=$1 WHERE id=$2 AND referred_by IS NULL',
      [referrerId, refereeId]
    );
    logger.info('referral recorded', { refereeId, referrerId });
  } catch (e) {
    // Never let a referral problem block a signup the user completed correctly.
    logger.error('applyReferralAtSignup failed', { refereeId, error: e.message });
  }
}

/**
 * Evaluate the anti-farm guards for a referral and mark it blocked if it fails.
 * Split out from the (currently inert) payout so the guards are exercised and
 * testable now, rather than written for the first time on the day payments ship.
 *
 * Returns 'ok' | 'blocked' | 'pending' | 'none'.
 */
async function evaluateReferral(refereeId, deviceId) {
  const dbc = await pool.connect();
  try {
    await dbc.query('BEGIN');
    // FOR UPDATE: guards and the status change must not be raceable (TOCTOU).
    const pend = await dbc.query(
      `SELECT referrer_id, device_blocked FROM referrals
        WHERE referee_id=$1 AND status='pending' FOR UPDATE`,
      [refereeId]
    );
    if (!pend.rows.length) { await dbc.query('ROLLBACK'); return 'none'; }
    const referrerId = pend.rows[0].referrer_id;

    const rb = await dbc.query(
      'SELECT is_banned, device_id FROM instagram_accounts WHERE id=$1', [referrerId]
    );
    // Banned referrer earns nothing. (In SubsShare the referee still gets their own
    // side; here there is no payout at all yet, so we only record the block.)
    if (!rb.rows.length || rb.rows[0].is_banned) {
      await dbc.query(`UPDATE referrals SET status='blocked' WHERE referee_id=$1`, [refereeId]);
      await dbc.query('COMMIT');
      return 'blocked';
    }

    // Same-device guard: referring yourself from a second account on one phone.
    // Checks the referrer's ENTIRE device history (device_accounts), not just the
    // device currently stamped on their row — otherwise a farmer signs the referrer
    // in once from a second device and the guard is defeated.
    //
    // device_id is spoofable here (no Play Integrity on InstaBooster, and on web it
    // is just localStorage — any incognito window is a "new device"), so this raises
    // the cost of farming rather than preventing it. Size rewards accordingly.
    const refDev = await dbc.query('SELECT device_id FROM device_accounts WHERE user_id=$1', [referrerId]);
    const referrerDevices = new Set(refDev.rows.map((x) => x.device_id));
    if (rb.rows[0].device_id) referrerDevices.add(rb.rows[0].device_id);

    if (deviceId && referrerDevices.has(deviceId)) {
      // Remembered permanently: once these two accounts are seen on one device the
      // relationship stays blocked even if they later appear on different devices.
      await dbc.query(
        `UPDATE referrals SET status='blocked', device_blocked=TRUE WHERE referee_id=$1`,
        [refereeId]
      );
      await dbc.query('COMMIT');
      logger.warn('referral blocked: same device', { refereeId, referrerId });
      return 'blocked';
    }

    await dbc.query('COMMIT');
    return 'pending';
  } catch (e) {
    await dbc.query('ROLLBACK');
    logger.error('evaluateReferral failed', { refereeId, error: e.message });
    return 'none';
  } finally {
    dbc.release();
  }
}

/**
 * Pay the referrer a share of a purchase. INERT until a purchase flow exists.
 *
 * When payments ship, call this from inside the payment credit path's existing
 * exactly-once claim (as SubsShare does in paymentController's crypto and Google
 * Play paths) so idempotency is inherited rather than reinvented. It must never
 * throw: a referral failure must not roll back a purchase the user has paid for.
 */
async function payPurchaseReferral(/* dbc, buyerId, coinsPurchased */) {
  // Intentionally empty. See the header before implementing a flat alternative.
  return { paid: 0, reason: 'no purchase flow on InstaBooster yet' };
}

/**
 * Clawback when a referee turns out to be a bad actor (banned / repeatedly reclaimed).
 *
 * ⚠️ The amount is read back OUT OF THE LEDGER, never assumed from a constant.
 * SubsShare's version used to deduct flat REFEREE_BONUS/REFERRER_BONUS constants;
 * once referrals became a share of purchases those constants were never credited,
 * so the clawback destroyed up to 250 coins the user had earned elsewhere and wrote
 * a reversal for a payment that never happened — breaking the ledger-vs-balance
 * invariant. Reverse what was actually paid, or nothing.
 */
async function reverseReferralForReferee(refereeId) {
  const dbc = await pool.connect();
  try {
    await dbc.query('BEGIN');
    const r = await dbc.query(
      `SELECT referrer_id FROM referrals WHERE referee_id=$1 AND status='rewarded' FOR UPDATE`,
      [refereeId]
    );
    if (r.rows.length) {
      const referrerId = r.rows[0].referrer_id;

      const shares = await dbc.query(
        `SELECT COALESCE(SUM(amount), 0) AS n FROM transactions
          WHERE user_id = $1 AND type = 'bonus' AND description LIKE $2`,
        [referrerId, 'tx:referral_share|%|from:' + refereeId + '|%']
      );
      const first = await dbc.query(
        `SELECT COALESCE(SUM(amount), 0) AS n FROM transactions
          WHERE user_id = $1 AND type = 'bonus' AND description LIKE 'tx:referral_first_purchase%'`,
        [refereeId]
      );
      const referrerAmt = parseInt(shares.rows[0].n, 10) || 0;
      const refereeAmt = parseInt(first.rows[0].n, 10) || 0;

      await dbc.query(`UPDATE referrals SET status='reversed' WHERE referee_id=$1`, [refereeId]);

      if (refereeAmt > 0) {
        await dbc.query('UPDATE instagram_accounts SET coins=GREATEST(0,coins-$1) WHERE id=$2', [refereeAmt, refereeId]);
        await dbc.query(
          `INSERT INTO transactions (user_id,amount,type,description) VALUES ($1,$2,'spent','tx:referral_reversed')`,
          [refereeId, refereeAmt]
        );
      }
      if (referrerAmt > 0) {
        await dbc.query('UPDATE instagram_accounts SET coins=GREATEST(0,coins-$1) WHERE id=$2', [referrerAmt, referrerId]);
        await dbc.query(
          `INSERT INTO transactions (user_id,amount,type,description) VALUES ($1,$2,'spent','tx:referral_reversed')`,
          [referrerId, referrerAmt]
        );
      }
      logger.info('referral reversed', { refereeId, referrerId, refereeAmt, referrerAmt });
    }
    await dbc.query('COMMIT');
  } catch (e) {
    await dbc.query('ROLLBACK');
    logger.error('reverseReferralForReferee failed', { refereeId, error: e.message });
  } finally {
    dbc.release();
  }
}

/**
 * Everything the referral screen needs.
 * `earned` is summed from the LEDGER, not computed as count x constant — under a
 * percentage model there is no constant, and a figure the wallet cannot reconcile
 * against is worse than no figure.
 */
async function getReferralInfo(userId) {
  const code = await ensureReferralCode(userId);

  const counts = await pool.query(
    `SELECT
       COUNT(*) FILTER (WHERE status='rewarded') AS rewarded,
       COUNT(*) FILTER (WHERE status='pending')  AS pending,
       COUNT(*) FILTER (WHERE status='blocked')  AS blocked
     FROM referrals WHERE referrer_id=$1`,
    [userId]
  );

  const earned = await pool.query(
    `SELECT COALESCE(SUM(amount), 0) AS n FROM transactions
      WHERE user_id = $1 AND type = 'bonus'
        AND (description LIKE 'tx:referral_share|%' OR description = 'tx:referral_referrer')`,
    [userId]
  );

  return {
    code,
    invited: parseInt(counts.rows[0].rewarded, 10) + parseInt(counts.rows[0].pending, 10),
    rewarded: parseInt(counts.rows[0].rewarded, 10),
    pending: parseInt(counts.rows[0].pending, 10),
    earned: parseInt(earned.rows[0].n, 10) || 0,
    // Tells the client to describe the programme as "coming soon" rather than
    // promising a payout that cannot happen yet.
    active: false,
  };
}

module.exports = {
  ensureReferralCode,
  applyReferralAtSignup,
  evaluateReferral,
  payPurchaseReferral,
  reverseReferralForReferee,
  getReferralInfo,
};
