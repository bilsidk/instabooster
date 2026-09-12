/**
 * Passwordless device sign-in, against the LIVE database.
 *
 * The cases that matter: the same device must return the SAME account (not a new
 * one each launch), a banned device must stay banned through account_history, and
 * no welcome bonus may be granted while Play Integrity is absent.
 */
require('./src/loadEnv')();
const pool = require('./src/db/pool');
const deviceAuth = require('./src/services/deviceAuthService');

let fail = 0;
const check = (label, actual, expected) => {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`
    + (ok ? '' : `\n        expected ${JSON.stringify(expected)}\n        actual   ${JSON.stringify(actual)}`));
  if (!ok) fail++;
};

const DEV_A = 'test-device-aaaaaaaaaaaaaaaaaaa';
const DEV_B = 'test-device-bbbbbbbbbbbbbbbbbbb';

(async () => {
  const keyA = deviceAuth.deriveAccountKey(DEV_A);
  const keyB = deviceAuth.deriveAccountKey(DEV_B);

  // Clean any previous run so the test is repeatable.
  await pool.query('DELETE FROM device_accounts WHERE device_id = ANY($1)', [[DEV_A, DEV_B]]);
  await pool.query('DELETE FROM transactions WHERE user_id IN (SELECT id FROM instagram_accounts WHERE instagram_user_id = ANY($1))', [[keyA, keyB]]);
  await pool.query('DELETE FROM instagram_accounts WHERE instagram_user_id = ANY($1)', [[keyA, keyB]]);
  await pool.query('DELETE FROM account_history WHERE instagram_user_id = ANY($1)', [[keyA, keyB]]);

  const { deviceSignIn } = require('./src/controllers/authController');
  const call = (body) => new Promise((resolve, reject) => {
    const res = { json: (d) => resolve({ status: 200, body: d }),
                  status: (s) => ({ json: (d) => resolve({ status: s, body: d }) }) };
    deviceSignIn({ body }, res, (e) => reject(e));
  });

  // ---- first launch -------------------------------------------------------
  const r1 = await call({ device_id: DEV_A });
  check('first launch returns a token', typeof r1.body.token === 'string' && r1.body.token.length > 20, true);
  check('no welcome bonus without Play Integrity', r1.body.user.coins, 0);
  check('handle starts unverified', r1.body.user.handle_verified, false);

  // ---- second launch, same device ----------------------------------------
  const r2 = await call({ device_id: DEV_A });
  check('same device returns the SAME account', r2.body.user.id, r1.body.user.id);

  // ---- a different device is a different account --------------------------
  const r3 = await call({ device_id: DEV_B });
  check('different device is a different account', r3.body.user.id !== r1.body.user.id, true);

  // ---- ban evasion --------------------------------------------------------
  // Mark device A banned in account_history, then delete the account entirely —
  // exactly what "clear app data and come back" looks like.
  await pool.query(
    `INSERT INTO account_history (instagram_user_id, was_banned, ban_reason, updated_at)
     VALUES ($1, TRUE, 'test ban', NOW())
     ON CONFLICT (instagram_user_id) DO UPDATE SET was_banned = TRUE, ban_reason = 'test ban'`,
    [keyA]);
  await pool.query('DELETE FROM device_accounts WHERE device_id = $1', [DEV_A]);
  await pool.query('DELETE FROM transactions WHERE user_id = $1', [r1.body.user.id]);
  await pool.query('DELETE FROM instagram_accounts WHERE id = $1', [r1.body.user.id]);

  let banned = null;
  try { await call({ device_id: DEV_A }); }
  catch (e) { banned = e.code || e.message; }
  check('a banned device cannot re-register', banned, 'ACCOUNT_BANNED');

  // ---- input validation ---------------------------------------------------
  let short = null;
  try { await call({ device_id: 'tiny' }); } catch (e) { short = e.code; }
  check('short device id rejected', short, 'BAD_DEVICE_ID');

  let missing = null;
  try { await call({}); } catch (e) { missing = e.code; }
  check('missing device id rejected', missing, 'BAD_DEVICE_ID');

  // cleanup
  await pool.query('DELETE FROM device_accounts WHERE device_id = ANY($1)', [[DEV_A, DEV_B]]);
  await pool.query('DELETE FROM transactions WHERE user_id IN (SELECT id FROM instagram_accounts WHERE instagram_user_id = ANY($1))', [[keyA, keyB]]);
  await pool.query('DELETE FROM instagram_accounts WHERE instagram_user_id = ANY($1)', [[keyA, keyB]]);
  await pool.query('DELETE FROM account_history WHERE instagram_user_id = ANY($1)', [[keyA, keyB]]);

  console.log(fail ? `\n${fail} FAILURE(S)` : '\nALL DEVICE AUTH CHECKS PASSED');
  await pool.end();
  process.exit(fail ? 1 : 0);
})().catch(async (e) => { console.error('HARNESS ERROR:', e); try { await pool.end(); } catch (_) {} process.exit(2); });
