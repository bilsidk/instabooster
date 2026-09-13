/**
 * Combo prioritisation, against the LIVE production database.
 *
 * When a combo and a plain like/comment target the same media, only the combo is
 * offered — the user earns more and the owner gets a verifiable comment. The case
 * that matters most is the FALLBACK: once the combo's slots are gone the plain
 * task must come back, or the user is left with an empty feed.
 *
 * Uses a transaction that is always ROLLED BACK, so production data is untouched.
 */
require('./src/loadEnv')();
const pool = require('./src/db/pool');

let fail = 0;
const check = (label, actual, expected) => {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}`
    + (ok ? '' : `\n        expected ${JSON.stringify(expected)}\n        actual   ${JSON.stringify(actual)}`));
  if (!ok) fail++;
};

const KEYS = (a) => `CASE ${a}.task_type
    WHEN 'follow'       THEN ARRAY['follow:' || ${a}.user_id::text]
    WHEN 'like'         THEN ARRAY['like:'   || COALESCE(${a}.instagram_media_id,'')]
    WHEN 'comment'      THEN ARRAY['comment:'|| COALESCE(${a}.instagram_media_id,'')]
    WHEN 'like_comment' THEN ARRAY['like:'   || COALESCE(${a}.instagram_media_id,''),
                                   'comment:'|| COALESCE(${a}.instagram_media_id,'')]
    WHEN 'full'         THEN ARRAY['follow:' || ${a}.user_id::text,
                                   'like:'   || COALESCE(${a}.instagram_media_id,''),
                                   'comment:'|| COALESCE(${a}.instagram_media_id,'')]
    ELSE ARRAY['comment:' || COALESCE(${a}.instagram_media_id,'')]
  END`;

const FEED = `
  SELECT t.id, t.task_type FROM tasks t
    LEFT JOIN completions co ON co.task_id = t.id AND co.user_id = $1
   WHERE t.status='active' AND t.remaining_slots > 0 AND t.user_id <> $1 AND co.id IS NULL
     AND NOT EXISTS (SELECT 1 FROM earned_targets et
                      WHERE et.user_id=$1 AND et.target_key = ANY (${KEYS('t')}))
     AND NOT EXISTS (
       SELECT 1 FROM tasks sup
        WHERE sup.status='active' AND sup.remaining_slots > 0
          AND sup.user_id <> $1 AND sup.id <> t.id
          AND sup.instagram_media_id IS NOT NULL
          AND sup.instagram_media_id = t.instagram_media_id
          AND t.task_type IN ('like','comment')
          AND sup.task_type IN ('like_comment','full')
          AND NOT EXISTS (SELECT 1 FROM completions sc WHERE sc.task_id=sup.id AND sc.user_id=$1)
          AND NOT EXISTS (SELECT 1 FROM earned_targets se
                           WHERE se.user_id=$1 AND se.target_key = ANY (${KEYS('sup')}))
     )
     AND t.user_id = $2
   ORDER BY t.id`;

(async () => {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');

    // A clean synthetic owner + viewer, so the assertions do not depend on
    // whatever real rows happen to exist.
    const own = await c.query(
      `INSERT INTO instagram_accounts (instagram_user_id, username, coins)
       VALUES ('test_owner_prio','t_owner',0) RETURNING id`);
    const viewer = await c.query(
      `INSERT INTO instagram_accounts (instagram_user_id, username, coins)
       VALUES ('test_viewer_prio','t_viewer',0) RETURNING id`);
    const O = own.rows[0].id, V = viewer.rows[0].id;
    const MEDIA = 'testmedia_prio_1';

    const mk = (type, slots) => c.query(
      `INSERT INTO tasks (user_id, account_id, task_type, instagram_media_id,
                          reward, slot_cost, remaining_slots, total_slots, status)
       VALUES ($1,$1,$2,$3,1,1,$4,10,'active') RETURNING id`,
      [O, type, type === 'follow' ? null : MEDIA, slots]).then(r => r.rows[0].id);

    const likeId  = await mk('like', 5);
    const comboId = await mk('like_comment', 5);
    const follId  = await mk('follow', 5);

    const feed = async () => (await c.query(FEED, [V, O])).rows.map(r => `${r.task_type}`);

    check('combo shown, plain like hidden', (await feed()).sort(),
      ['follow', 'like_comment']);

    // Fill the combo. The plain like must return.
    await c.query('UPDATE tasks SET remaining_slots=0 WHERE id=$1', [comboId]);
    check('combo full -> plain like reappears', (await feed()).sort(),
      ['follow', 'like']);

    // Combo has slots again, but this viewer already earned its keys: they must
    // still see the plain like rather than nothing at all.
    await c.query('UPDATE tasks SET remaining_slots=5 WHERE id=$1', [comboId]);
    await c.query(
      `INSERT INTO earned_targets (user_id, target_key, task_id)
       VALUES ($1,$2,$3) ON CONFLICT DO NOTHING`,
      [V, 'comment:' + MEDIA, comboId]);
    check('viewer who already earned the combo is not left empty',
      (await feed()).sort(), ['follow', 'like']);

    // A follow on the same owner is separate work and must never be suppressed.
    check('follow never suppressed by a combo', (await feed()).includes('follow'), true);

    await c.query('ROLLBACK');
  } catch (e) {
    await c.query('ROLLBACK');
    throw e;
  } finally {
    c.release();
  }

  console.log(fail ? `\n${fail} FAILURE(S)` : '\nALL PRIORITISATION CHECKS PASSED');
  await pool.end();
  process.exit(fail ? 1 : 0);
})().catch(async (e) => { console.error('HARNESS ERROR:', e.message); try { await pool.end(); } catch (_) {} process.exit(2); });
