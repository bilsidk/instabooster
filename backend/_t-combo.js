/**
 * Combo target keys, against the LIVE production database.
 *
 * The bug: like_comment and full are COMPOUND, but earnedTargetKey mapped each
 * task to one key, so the like inside a combo claimed nothing. A user could take
 * the standalone like AND the combo on the same media and be paid twice for one
 * like — and the combo pays 14 against the like's 3, so it was the better farm.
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

// Mirrors earnedTargetKeys() in taskController.
function keysFor(t) {
  const media = t.instagram_media_id || '';
  const follow = 'follow:' + t.user_id, like = 'like:' + media, comment = 'comment:' + media;
  switch (t.task_type) {
    case 'follow': return [follow];
    case 'like': return [like];
    case 'comment': return [comment];
    case 'like_comment': return [like, comment];
    case 'full': return [follow, like, comment];
    default: return [comment];
  }
}

check('like_comment claims BOTH actions',
  keysFor({ task_type: 'like_comment', instagram_media_id: '99', user_id: 7 }),
  ['like:99', 'comment:99']);
check('full claims all THREE',
  keysFor({ task_type: 'full', instagram_media_id: '99', user_id: 7 }),
  ['follow:7', 'like:99', 'comment:99']);
check('simple types unchanged',
  [keysFor({ task_type: 'like', instagram_media_id: '99' }),
   keysFor({ task_type: 'comment', instagram_media_id: '99' }),
   keysFor({ task_type: 'follow', user_id: 7 })],
  [['like:99'], ['comment:99'], ['follow:7']]);
check('unknown type still claims something (never an empty guard)',
  keysFor({ task_type: 'weird', instagram_media_id: '99' }), ['comment:99']);

const FEED_KEYS = `CASE t.task_type
    WHEN 'follow'       THEN ARRAY['follow:' || t.user_id::text]
    WHEN 'like'         THEN ARRAY['like:'   || COALESCE(t.instagram_media_id,'')]
    WHEN 'comment'      THEN ARRAY['comment:'|| COALESCE(t.instagram_media_id,'')]
    WHEN 'like_comment' THEN ARRAY['like:'   || COALESCE(t.instagram_media_id,''),
                                   'comment:'|| COALESCE(t.instagram_media_id,'')]
    WHEN 'full'         THEN ARRAY['follow:' || t.user_id::text,
                                   'like:'   || COALESCE(t.instagram_media_id,''),
                                   'comment:'|| COALESCE(t.instagram_media_id,'')]
    ELSE ARRAY['comment:' || COALESCE(t.instagram_media_id,'')]
  END`;

const feed = (uid) => pool.query(
  `SELECT t.id, t.task_type FROM tasks t
     LEFT JOIN completions co ON co.task_id=t.id AND co.user_id=$1
    WHERE t.status='active' AND t.remaining_slots>0 AND t.user_id<>$1 AND co.id IS NULL
      AND NOT EXISTS (SELECT 1 FROM earned_targets et
                       WHERE et.user_id=$1 AND et.target_key = ANY (${FEED_KEYS}))
    ORDER BY t.id`, [uid]).then(r => r.rows.map(x => `${x.id}:${x.task_type}`));

(async () => {
  // Apply the backfill exactly as the boot migration will.
  for (const [type, key] of [
    ["('like_comment','full')", "'like:' || COALESCE(t.instagram_media_id,'')"],
    ["('like_comment','full')", "'comment:' || COALESCE(t.instagram_media_id,'')"],
    ["('full')", "t.user_id::text"],
  ]) {
    const k = key === "t.user_id::text" ? "'follow:' || t.user_id::text" : key;
    await pool.query(
      `INSERT INTO earned_targets (user_id, target_key, task_id)
       SELECT c.user_id, ${k}, c.task_id FROM completions c JOIN tasks t ON t.id=c.task_id
        WHERE t.task_type IN ${type} ON CONFLICT DO NOTHING`);
  }

  const u1 = await feed(1);
  const u20 = await feed(20);
  console.log('\nuser 1  feed:', u1.join(' ') || '(empty)');
  console.log('user 20 feed:', u20.join(' ') || '(empty)');

  // user 20 did the standalone LIKE on media 18132977557632239.
  check('user 20: like_comment on that media is now HIDDEN', u20.includes('5:like_comment'), false);
  check('user 20: comment still offered (different work)', u20.includes('2:comment'), true);
  check('user 20: follow still offered (shares no key)', u20.includes('4:follow'), true);

  // user 1 did comment AND like_comment (the historic double-pay).
  check('user 1: standalone like now HIDDEN (paid inside the combo)', u1.includes('3:like'), false);
  check('user 1: follow still offered', u1.includes('4:follow'), true);

  console.log(fail ? `\n${fail} FAILURE(S)` : '\nALL COMBO KEY CHECKS PASSED');
  await pool.end();
  process.exit(fail ? 1 : 0);
})().catch(async (e) => { console.error('HARNESS ERROR:', e.message); try { await pool.end(); } catch (_) {} process.exit(2); });
