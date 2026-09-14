/**
 * Retention re-check.
 *
 * A paid follow/like/comment can be undone later. The old audit only re-checked
 * API-verified comments, and everything now goes through the WebView, so nothing
 * was re-checked. This closes that.
 *
 * OPPORTUNISTIC by necessity: there is no reliable background execution on a
 * closed app. When the user opens the app, the client asks for a small batch of
 * their own recent completions, loads each target in a hidden WebView, reads
 * whether the action is still in place, and reports back. Coins are reclaimed only
 * after RETENTION_GONE_STREAK consecutive 'gone' reads, so one flaky read never
 * costs an honest user.
 *
 * It cannot re-check a user who never reopens the app — bounded by design, since
 * coins are only worth something spent inside the app.
 */
const pool = require('../db/pool');
const cfg = require('../config');
const logger = require('../utils/logger');

/**
 * A batch of the caller's own completions due for re-check.
 * Returns [{ completion_id, task_type, target_handle, media_id, permalink }].
 */
async function dueForUser(userId) {
  const r = await pool.query(
    `SELECT c.id AS completion_id, t.task_type,
            t.target_handle, t.instagram_media_id AS media_id,
            t.instagram_media_permalink AS permalink,
            owner.username AS owner_username
       FROM completions c
       JOIN tasks t ON t.id = c.task_id
       JOIN instagram_accounts owner ON owner.id = t.user_id
      WHERE c.user_id = $1
        AND c.verify_status IN ('verified','pending')
        AND (c.next_recheck_at IS NULL OR c.next_recheck_at <= NOW())
      ORDER BY c.next_recheck_at ASC NULLS FIRST
      LIMIT $2`,
    [userId, cfg.RETENTION_BATCH]);

  return r.rows.map((row) => ({
    completion_id: row.completion_id,
    task_type: row.task_type,
    // What the client should load and read:
    //  follow -> the target profile; is the Follow button "Following"?
    //  like/comment/combo -> the post; is it liked / does the comment exist?
    target_handle: row.task_type === 'follow'
      ? (row.target_handle || row.owner_username) : null,
    media_id: row.media_id,
    permalink: row.permalink,
  }));
}

/**
 * Record one re-check observation and reclaim if the streak is reached.
 * state: 'ok' | 'gone' | 'unreadable'
 */
async function record(userId, completionId, state) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const c = await client.query(
      `SELECT id, user_id, coins_awarded, retention_streak, verify_status
         FROM completions WHERE id = $1 AND user_id = $2 FOR UPDATE`,
      [completionId, userId]);
    if (!c.rows.length) { await client.query('ROLLBACK'); return { ok: false }; }
    const comp = c.rows[0];
    if (!['verified','pending'].includes(comp.verify_status)) { await client.query('ROLLBACK'); return { ok: true, already: true }; }

    const nextAt = `NOW() + INTERVAL '${cfg.RETENTION_INTERVAL_HOURS} hours'`;

    if (state === 'ok') {
      await client.query(
        `UPDATE completions SET retention_state='ok', retention_streak=0,
                last_audit_at=NOW(), next_recheck_at=${nextAt}, audit_count=audit_count+1
          WHERE id=$1`, [completionId]);
      await client.query('COMMIT');
      return { ok: true, state: 'ok' };
    }

    if (state === 'unreadable') {
      // Do not advance the gone-streak; just try again later. Never reclaims.
      await client.query(
        `UPDATE completions SET retention_state='unreadable',
                last_audit_at=NOW(), next_recheck_at=${nextAt}, audit_count=audit_count+1
          WHERE id=$1`, [completionId]);
      await client.query('COMMIT');
      return { ok: true, state: 'unreadable' };
    }

    // state === 'gone'
    const streak = (comp.retention_streak || 0) + 1;
    if (streak < cfg.RETENTION_GONE_STREAK) {
      await client.query(
        `UPDATE completions SET retention_state='gone', retention_streak=$2,
                last_audit_at=NOW(), next_recheck_at=${nextAt}, audit_count=audit_count+1
          WHERE id=$1`, [completionId, streak]);
      await client.query('COMMIT');
      return { ok: true, state: 'gone', streak, reclaimed: false };
    }

    // Streak reached -> reclaim.
    await client.query(
      `UPDATE completions SET verify_status='reclaimed', retention_state='gone',
              retention_streak=$2, last_audit_at=NOW(), reclaimed_at=NOW(),
              audit_count=audit_count+1
        WHERE id=$1`, [completionId, streak]);
    // Remove the coins (floor at 0) and record the ledger entry.
    await client.query(
      'UPDATE instagram_accounts SET coins = GREATEST(0, coins - $1) WHERE id = $2',
      [comp.coins_awarded, userId]);
    await client.query(
      `INSERT INTO transactions (user_id, amount, type, description)
       VALUES ($1, $2, 'reclaim', $3)`,
      [userId, -comp.coins_awarded, `tx:reclaim|completion:${completionId}`]);
    await client.query('COMMIT');

    logger.info('Retention reclaim', { userId, completionId, coins: comp.coins_awarded });
    return { ok: true, state: 'gone', reclaimed: true, coins: comp.coins_awarded };
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

module.exports = { dueForUser, record };
