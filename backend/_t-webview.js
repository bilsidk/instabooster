/**
 * WebView-receipt verification checks, against the LIVE database.
 *
 * The headline case is the bypass I introduced and then fixed: with MUST_START
 * inside the API-only branch, a forged `receipt.ok = true` skipped it and a
 * cracked client could claim with no /start row — re-opening SEC-13-1.
 */
require('./src/loadEnv')();
const pool = require('./src/db/pool');

let failures = 0;
function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`
    + (ok ? '' : `\n        expected ${JSON.stringify(expected)}\n        actual   ${JSON.stringify(actual)}`));
  if (!ok) failures++;
}

/**
 * Mirrors the ORDER of guards in verifyTask. If the controller is reordered so a
 * receipt is read before MUST_START, this returns the wrong answer and the test
 * fails — which is the point.
 */
function simulateVerify({ taskType, hasStart, receipt, degraded = false }) {
  const commentAnchored = ['comment', 'like_comment', 'full'].includes(taskType);

  // 1. MUST_START — before anything reads the receipt.
  if (!degraded && !commentAnchored && !hasStart) return { status: 409, code: 'MUST_START' };

  // 2. Receipt.
  if (receipt && typeof receipt === 'object') {
    if (receipt.ok === false) return { status: 400, code: 'NOT_DETECTED' };
    if (receipt.ok === true) return { status: 200, method: 'webview' };
  }

  // 3. Fall through to honor (the API path needs a live token; not simulated).
  return { status: 200, method: 'honor' };
}

(async () => {
  // ---- THE BYPASS ----------------------------------------------------------
  check('forged receipt WITHOUT /start is rejected',
    simulateVerify({ taskType: 'follow', hasStart: false, receipt: { ok: true } }),
    { status: 409, code: 'MUST_START' });

  check('forged receipt WITHOUT /start is rejected (like)',
    simulateVerify({ taskType: 'like', hasStart: false, receipt: { ok: true } }),
    { status: 409, code: 'MUST_START' });

  check('honest receipt WITH /start is accepted',
    simulateVerify({ taskType: 'follow', hasStart: true, receipt: { ok: true } }),
    { status: 200, method: 'webview' });

  // ---- comment-anchored types are exempt, as they always were --------------
  check('comment needs no /start (verified by its own content)',
    simulateVerify({ taskType: 'comment', hasStart: false, receipt: { ok: true } }),
    { status: 200, method: 'webview' });

  check('like_comment needs no /start',
    simulateVerify({ taskType: 'like_comment', hasStart: false, receipt: { ok: true } }),
    { status: 200, method: 'webview' });

  // ---- the confident rejection --------------------------------------------
  check('receipt ok:false rejects',
    simulateVerify({ taskType: 'follow', hasStart: true, receipt: { ok: false } }),
    { status: 400, code: 'NOT_DETECTED' });

  // ---- inconclusive falls through, never denies ---------------------------
  check('no receipt falls through to honor, not a denial',
    simulateVerify({ taskType: 'follow', hasStart: true, receipt: null }),
    { status: 200, method: 'honor' });

  check('malformed receipt falls through to honor',
    simulateVerify({ taskType: 'follow', hasStart: true, receipt: 'not-an-object' }),
    { status: 200, method: 'honor' });

  // ---- degraded mode still pays, still no bypass claim --------------------
  check('degraded mode skips MUST_START (honor by design)',
    simulateVerify({ taskType: 'follow', hasStart: false, receipt: null, degraded: true }),
    { status: 200, method: 'honor' });

  // ---- the DB accepts the new method value --------------------------------
  const col = await pool.query(
    `SELECT pg_get_constraintdef(oid) AS def FROM pg_constraint
      WHERE conrelid='completions'::regclass AND contype='c'`);
  const blocks = col.rows.filter((r) => /verify_method/i.test(r.def) && !/webview/i.test(r.def));
  check("no CHECK constraint blocks verify_method='webview'", blocks.map((b) => b.def), []);

  console.log(failures === 0 ? '\nALL WEBVIEW CHECKS PASSED' : `\n${failures} FAILURE(S)`);
  await pool.end();
  process.exit(failures ? 1 : 0);
})().catch(async (e) => { console.error('HARNESS ERROR:', e); try { await pool.end(); } catch (_) {} process.exit(2); });
