const pool = require('../db/pool');
const instagram = require('../services/instagramService');
const settings = require('../services/settingsService');
const cfg = require('../config');

async function requireOwner(req, res) {
  const r = await pool.query('SELECT role FROM instagram_accounts WHERE id = $1', [req.userId]);
  if (r.rows[0]?.role !== 'owner') { res.status(403).json({ error: 'Owner only' }); return false; }
  return true;
}

async function getStatus(req, res, next) {
  try {
    if (!(await requireOwner(req, res))) return;
    const [mode, appSettings, stats] = await Promise.all([
      settings.getMode(),
      settings.getSettings(),
      pool.query(`
        SELECT
          (SELECT COUNT(*) FROM instagram_accounts)                                AS users,
          (SELECT COUNT(*) FROM instagram_accounts WHERE role = 'premium')         AS premium_users,
          (SELECT COUNT(*) FROM instagram_accounts WHERE is_banned = TRUE)         AS banned_users,
          (SELECT COUNT(*) FROM tasks WHERE status = 'active')                     AS active_tasks,
          (SELECT COUNT(*) FROM completions WHERE verify_status = 'verified')      AS verified_completions,
          (SELECT COUNT(*) FROM completions WHERE verify_status = 'pending')       AS pending_completions,
          (SELECT COUNT(*) FROM completions WHERE verify_status = 'reclaimed')     AS reclaimed_completions,
          (SELECT COALESCE(SUM(coins), 0) FROM instagram_accounts)                 AS total_coins_in_circulation
      `),
    ]);
    res.json({ api_mode: mode.mode, degraded_reason: mode.reason, settings: appSettings, stats: stats.rows[0] });
  } catch (err) { next(err); }
}

async function updateSettings(req, res, next) {
  try {
    if (!(await requireOwner(req, res))) return;
    // Allow-list, not a deny-list: a typo in the panel must not create a junk setting
    // that silently shadows a real one.
    const allowed = [
      'daily_limit_user', 'daily_limit_premium',
      'coins_follow', 'coins_like', 'coins_comment',
      'coins_like_comment', 'coins_full',
      'house_margin', 'margin_unverified', 'margin_verified',
      'completion_delay_seconds', 'max_campaigns_per_user',
      // Per-surface economics. The web surface is cheaper to serve and harder to
      // farm-at-scale is FALSE here — see webMultiplier note in taskController.
      'web_reward_bonus_pct', 'web_slot_discount_pct',
      // Release control. 0 = no gate, which is why these go through the numeric
      // path (>= 0) rather than the text one.
      'min_supported_version', 'latest_version',
    ];
    // (text / array / object settings are handled separately below — parseInt would
    //  turn them into NaN and drop them.)
    // Non-numeric settings need their own handling: parseInt() on a banner message
    // yields NaN and the value is silently dropped, which looks like "saving does
    // nothing" from the panel.
    const TASK_TYPES = ['follow', 'like', 'comment', 'like_comment', 'full'];
    const textKeys = ['maintenance_message', 'announcement_message', 'announcement_link', 'update_message'];

    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        const val = parseInt(req.body[key], 10);
        if (!isNaN(val) && val >= 0) updates[key] = val;
      }
    }

    for (const key of textKeys) {
      if (typeof req.body[key] === 'string') updates[key] = req.body[key].slice(0, 500);
    }
    if (['both', 'web', 'mobile'].includes(req.body.announcement_platform)) {
      updates.announcement_platform = req.body.announcement_platform;
    }
    if (Array.isArray(req.body.disabled_task_types)) {
      // Filter against the known list so a typo cannot disable everything by accident.
      updates.disabled_task_types = req.body.disabled_task_types.filter((x) => TASK_TYPES.includes(x));
    }
    if (req.body.features && typeof req.body.features === 'object' && !Array.isArray(req.body.features)) {
      // Only flags a client actually reads belong here — a switch that silently
      // does nothing is worse than no switch at all during an incident.
      const FEATURE_KEYS = ['referral', 'campaigns', 'earning'];
      const f = {};
      for (const k of FEATURE_KEYS) {
        if (req.body.features[k] !== undefined) {
          f[k] = req.body.features[k] === true || req.body.features[k] === 'true';
        }
      }
      updates.features = f;
    }
    if (req.body.daily_cap_by_type && typeof req.body.daily_cap_by_type === 'object') {
      const caps = {};
      for (const ty of TASK_TYPES) {
        const n = parseInt(req.body.daily_cap_by_type[ty], 10);
        if (Number.isFinite(n) && n >= 0) caps[ty] = n;
      }
      updates.daily_cap_by_type = caps;
    }
    if (!Object.keys(updates).length)
      return res.status(400).json({ error: 'No valid settings provided' });
    await settings.updateSettings(updates);
    res.json({ ok: true, settings: await settings.getSettings() });
  } catch (err) { next(err); }
}

async function setMode(req, res, next) {
  try {
    if (!(await requireOwner(req, res))) return;
    const { mode, reason } = req.body;
    if (!['live', 'degraded'].includes(mode))
      return res.status(400).json({ error: "mode must be 'live' or 'degraded'" });
    await settings.setMode(mode, reason || (mode === 'degraded' ? 'Manual: owner switch' : null));
    res.json({ ok: true, api_mode: mode });
  } catch (err) { next(err); }
}

// Resolves a target account to exactly one id. Prefers an explicit user_id;
// falls back to username but REFUSES when the username is ambiguous — usernames
// are not unique in the schema (only instagram_user_id is), so a rename collision
// could otherwise mutate the wrong account (or every match).
async function resolveTargetId(body, res) {
  if (body.user_id !== undefined && body.user_id !== null && body.user_id !== '') {
    const id = parseInt(body.user_id, 10);
    if (!Number.isInteger(id)) { res.status(400).json({ error: 'Invalid user_id' }); return null; }
    const r = await pool.query('SELECT id FROM instagram_accounts WHERE id = $1', [id]);
    if (!r.rows.length) { res.status(404).json({ error: 'User not found' }); return null; }
    return id;
  }
  if (!body.username) { res.status(400).json({ error: 'username or user_id required' }); return null; }
  const r = await pool.query(
    'SELECT id FROM instagram_accounts WHERE LOWER(username) = LOWER($1)', [body.username]
  );
  if (!r.rows.length) { res.status(404).json({ error: 'User not found' }); return null; }
  if (r.rows.length > 1) {
    res.status(409).json({ error: `Multiple accounts use "${body.username}" — search and target the exact user.`, code: 'AMBIGUOUS_USERNAME' });
    return null;
  }
  return r.rows[0].id;
}

async function promoteUser(req, res, next) {
  try {
    if (!(await requireOwner(req, res))) return;
    const { role } = req.body;
    if (!['premium', 'user'].includes(role))
      return res.status(400).json({ error: 'role (premium/user) required' });
    const id = await resolveTargetId(req.body, res);
    if (id === null) return;
    const r = await pool.query(
      `UPDATE instagram_accounts SET role = $1, is_premium = $2 WHERE id = $3 RETURNING id, role`,
      [role, role === 'premium', id]
    );
    res.json({ ok: true, user: r.rows[0] });
  } catch (err) { next(err); }
}

async function grantCoins(req, res, next) {
  try {
    if (!(await requireOwner(req, res))) return;
    // Negative amounts are allowed on purpose: an admin must be able to REMOVE
    // coins (reverse a mistaken grant, claw back after a manual review), not only
    // add them. Rejecting negatives left the panel unable to undo its own action.
    const coins = parseInt(req.body.amount, 10);
    if (isNaN(coins) || coins === 0)
      return res.status(400).json({ error: 'non-zero amount required' });
    const id = await resolveTargetId(req.body, res);
    if (id === null) return;
    // GREATEST(...,0) so a removal can empty a balance but never drive it negative —
    // a negative balance is unrecoverable for the user and reads as punitive.
    const r = await pool.query(
      `UPDATE instagram_accounts SET coins = GREATEST(0, coins + $1) WHERE id = $2
       RETURNING id, username, coins`,
      [coins, id]
    );
    await pool.query(
      `INSERT INTO transactions (user_id, amount, type, description)
       VALUES ($1, $2, $3, 'admin:manual_adjust')`,
      [r.rows[0].id, coins, coins > 0 ? 'bonus' : 'admin_deduct']
    );
    res.json({ ok: true, username: r.rows[0].username, granted: coins, new_balance: r.rows[0].coins });
  } catch (err) { next(err); }
}

async function getUsers(req, res, next) {
  try {
    if (!(await requireOwner(req, res))) return;
    const page   = Math.max(1, parseInt(req.query.page) || 1);
    const limit  = 50;
    const offset = (page - 1) * limit;
    const search = req.query.username ? `%${req.query.username.toLowerCase()}%` : null;
    // TWO placeholder numberings, because the two queries have different parameter
    // lists. Sharing one `where` string put `LIKE $3` into the COUNT query, whose
    // only parameter is $1 — Postgres cannot infer a type for an undefined $3 and
    // fails the whole request with 42P18. User search was therefore broken for any
    // search term; only the unfiltered listing ever worked.
    const whereList  = search ? 'WHERE LOWER(ia.username) LIKE $3' : '';
    const whereCount = search ? 'WHERE LOWER(ia.username) LIKE $1' : '';
    const params = search ? [limit, offset, search] : [limit, offset];

    const r = await pool.query(
      `SELECT ia.id, ia.username, ia.username AS instagram_username, ia.profile_pic_url,
              ia.coins, ia.role, ia.is_banned, ia.ban_reason,
              ia.trust_score, ia.reclaim_count, ia.created_at, ia.is_test,
              (SELECT COUNT(*) FROM completions WHERE user_id = ia.id) AS tasks_completed
       FROM instagram_accounts ia
       ${whereList}
       ORDER BY ia.created_at DESC LIMIT $1 OFFSET $2`,
      params
    );
    const total = await pool.query(
      `SELECT COUNT(*) FROM instagram_accounts ia ${whereCount}`,
      search ? [search] : []
    );
    res.json({ users: r.rows, total: parseInt(total.rows[0].count), page, pages: Math.ceil(total.rows[0].count / limit) });
  } catch (err) { next(err); }
}


/**
 * Mark an account as a TEST account.
 *
 * Test accounts are excluded from revenue and analytics, so the owner's own
 * testing does not distort the numbers the business is judged on. Without this,
 * every manual end-to-end test inflates the completion and coin figures.
 */
async function setTestAccount(req, res, next) {
  try {
    if (!(await requireOwner(req, res))) return;
    const isTest = req.body.is_test === true || req.body.is_test === 'true' || req.body.is_test === 1 || req.body.is_test === '1';
    const id = await resolveTargetId(req.body, res);
    if (id === null) return;
    const r = await pool.query(
      'UPDATE instagram_accounts SET is_test = $1 WHERE id = $2 RETURNING id, username, is_test',
      [isTest, id]
    );
    res.json({ ok: true, user: r.rows[0] });
  } catch (err) { next(err); }
}

/**
 * Top users — BOTH sides of the marketplace.
 *
 * "Top users" is ambiguous and the two answers are different people:
 *   creators — the demand side, who spend coins running campaigns
 *   earners  — the supply side, who complete tasks
 * A healthy exchange needs both, and a collapse in either is the first sign of
 * trouble, so both are returned in one call.
 *
 * Test accounts are excluded so the owner's own testing does not top the chart.
 */
async function getTopUsers(req, res, next) {
  try {
    if (!(await requireOwner(req, res))) return;
    const limit = Math.min(50, Math.max(5, parseInt(req.query.limit, 10) || 20));

    const [creators, earners] = await Promise.all([
      pool.query(
        `SELECT ia.id, ia.username, ia.coins, ia.role, ia.is_banned, ia.is_test,
                COUNT(t.id)                                        AS campaigns,
                COALESCE(SUM(t.total_slots - t.remaining_slots),0) AS slots_filled
           FROM instagram_accounts ia
           JOIN tasks t ON t.account_id = ia.id
          WHERE ia.is_test = FALSE
          GROUP BY ia.id
          ORDER BY campaigns DESC, slots_filled DESC
          LIMIT $1`, [limit]),
      pool.query(
        `SELECT ia.id, ia.username, ia.coins, ia.role, ia.is_banned, ia.is_test,
                ia.trust_score, ia.reclaim_count,
                COUNT(c.id) AS completed,
                COALESCE(SUM(c.coins_awarded), 0) AS coins_earned
           FROM instagram_accounts ia
           JOIN completions c ON c.user_id = ia.id
          WHERE ia.is_test = FALSE
          GROUP BY ia.id
          ORDER BY completed DESC
          LIMIT $1`, [limit]),
    ]);

    res.json({ creators: creators.rows, earners: earners.rows });
  } catch (err) { next(err); }
}

async function banUser(req, res, next) {
  try {
    if (!(await requireOwner(req, res))) return;
    const { reason, unban } = req.body;
    const id = await resolveTargetId(req.body, res);
    if (id === null) return;

    if (unban) {
      const r = await pool.query(
        `UPDATE instagram_accounts SET is_banned = FALSE, ban_reason = NULL, banned_at = NULL
         WHERE id = $1 RETURNING id, is_banned`,
        [id]
      );
      return res.json({ ok: true, user: r.rows[0] });
    }
    const r = await pool.query(
      `UPDATE instagram_accounts SET is_banned = TRUE, ban_reason = $2, banned_at = NOW()
       WHERE id = $1 RETURNING id, is_banned, ban_reason`,
      [id, reason || 'Banned by admin']
    );
    res.json({ ok: true, user: r.rows[0] });
  } catch (err) { next(err); }
}

module.exports = {
  setTestAccount, getTopUsers, getStatus, updateSettings, setMode, promoteUser, grantCoins, getUsers, banUser, selfTest, getAnalytics };

// ─── Self-test ────────────────────────────────────────────────────────────────
// Ported from SubsBooster (subsshare-backend adminController.selfTest).
//
// Every check exercises the SAME code path production uses — a self-test that takes a
// different route is testing something else. Each returns {code,name,ok,detail} so a
// red line can be copied verbatim into a bug report.

async function _check(code, name, fn) {
  const t0 = Date.now();
  try {
    const detail = await fn();
    return { code, name, ok: true, detail: `${detail} (${Date.now() - t0}ms)` };
  } catch (e) {
    return { code, name, ok: false, detail: String((e && e.message) || e).slice(0, 200) };
  }
}

async function selfTest(req, res, next) {
  try {
    if (!(await requireOwner(req, res))) return;
    const asUsername = (req.query.as || '').trim();

    const checks = await Promise.all([
      _check('DB', 'Postgres', async () => {
        await pool.query('SELECT 1');
        return 'connected';
      }),

      _check('SETTINGS', 'Settings / economy config', async () => {
        const s = await settings.getSettings();
        if (!s || typeof s.coins_comment !== 'number') throw new Error('settings did not load');
        return `loaded (comment=${s.coins_comment}, delay=${s.completion_delay_seconds}s)`;
      }),

      _check('MODE', 'Verification mode', async () => {
        const m = await settings.getMode();
        // Degraded is not a failure — it is a deliberate state — but it MUST be visible:
        // in degraded mode coins are granted on honor and are never audited.
        if (m.mode !== 'live') throw new Error(`DEGRADED — coins are being granted on honor. ${m.degraded_reason || ''}`);
        return 'live (API verification active)';
      }),

      // Samples REAL users' tokens, not the owner's. The question that matters is "can
      // the app verify tasks for its users?", not "does the owner's own account work?".
      // ?as=<username> narrows it to one account, for when a user reports failures.
      _check('IG_TOKENS', 'Instagram tokens (fleet sample)', async () => {
        const sample = await pool.query(
          asUsername
            ? `SELECT id, username FROM instagram_accounts WHERE LOWER(username)=LOWER($1)`
            : `SELECT id, username FROM instagram_accounts
                WHERE access_token IS NOT NULL AND is_banned = FALSE AND is_active = TRUE
                ORDER BY id DESC LIMIT 5`,
          asUsername ? [asUsername] : []
        );
        if (!sample.rows.length) {
          throw new Error(asUsername ? 'no account with that username' : 'no accounts hold a token');
        }
        const buckets = { ok: 0, expired: 0, no_scope: 0, other: 0 };
        for (const u of sample.rows) {
          try {
            const n = await instagram.getFollowersCount(u.id);
            if (n === null) buckets.expired++; else buckets.ok++;
          } catch (e) {
            const m = String((e && e.message) || '');
            const st = e.response && e.response.status;
            if (st === 401 || /expired|invalid.*token|OAuthException/i.test(m)) buckets.expired++;
            else if (/scope|permission/i.test(m)) buckets.no_scope++;
            else buckets.other++;
          }
        }
        const detail = Object.entries(buckets).filter(([, v]) => v > 0).map(([k, v]) => `${k}=${v}`).join(' ');
        // Green when at least ONE sampled token works: that proves the app id, secret and
        // API are all fine. Individual dead tokens are a user-side problem the app already
        // surfaces to them, not an integration fault.
        if (!buckets.ok) throw new Error(`no sampled token could read the API (${detail})`);
        return `${buckets.ok}/${sample.rows.length} tokens healthy (${detail})`;
      }),

      // The only EXACTLY verifiable task type, so its endpoint is the one that decides
      // whether the economy can be trusted. Needs instagram_business_manage_comments AND
      // the Meta app to be in Live mode — in Development the edge returns [] even when
      // comments_count is non-zero.
      _check('IG_COMMENTS', 'Comment verification (exact path)', async () => {
        const r = await pool.query(
          `SELECT t.instagram_media_id, t.user_id
             FROM tasks t
            WHERE t.instagram_media_id IS NOT NULL
            ORDER BY t.id DESC LIMIT 1`
        );
        if (!r.rows.length) throw new Error('no campaign with a media id yet — create one to test this');
        const { instagram_media_id, user_id } = r.rows[0];
        // Deliberately queries a username that cannot match: we are testing that the
        // endpoint ANSWERS, not that a particular person commented. false = it read the
        // list and found nobody; null would mean the owner token is unusable.
        const out = await instagram.verifyComment(user_id, instagram_media_id, '__selftest__', '__selftest__');
        if (out === null) throw new Error('owner token unusable — comment verification would fall back to honor');
        return 'comments edge readable';
      }),

      _check('OEMBED', 'Private-account check (oEmbed)', async () => {
        const r = await pool.query(
          `SELECT instagram_media_permalink FROM tasks
            WHERE instagram_media_permalink IS NOT NULL ORDER BY id DESC LIMIT 1`
        );
        if (!r.rows.length) return 'no permalink to test (skipped)';
        const vis = await instagram.isPostPubliclyVisible(r.rows[0].instagram_media_permalink);
        if (vis === null) throw new Error('oEmbed unreachable — private accounts cannot be detected');
        return vis ? 'reachable (last campaign post is public)' : 'reachable (last campaign post NOT public)';
      }),

      _check('LEDGER', 'Balances reconcile with the ledger', async () => {
        // The invariant that catches a whole class of money bugs: every coin in a balance
        // must be explained by a transaction row.
        const r = await pool.query(
          `SELECT COUNT(*) AS bad FROM (
             SELECT ia.id, ia.coins,
                    COALESCE(SUM(CASE WHEN t.type='spent' THEN -t.amount ELSE t.amount END),0) AS ledger
               FROM instagram_accounts ia
               LEFT JOIN transactions t ON t.user_id = ia.id
              GROUP BY ia.id, ia.coins
             ) q WHERE q.coins <> q.ledger`
        );
        const bad = parseInt(r.rows[0].bad, 10);
        if (bad > 0) throw new Error(`${bad} account(s) have a balance that does not match their transactions`);
        return 'all balances match';
      }),
    ]);

    res.json({ ok: checks.every((c) => c.ok), checks, at: new Date().toISOString() });
  } catch (err) { next(err); }
}

// ─── Analytics ────────────────────────────────────────────────────────────────
// Ported from SubsBooster. `daily()` fills gaps with generate_series so a chart shows
// zero days rather than silently skipping them — an omitted day reads as "no data" and
// makes a dead week look like a busy one.
async function getAnalytics(req, res, next) {
  try {
    if (!(await requireOwner(req, res))) return;
    let days = parseInt(req.query.days, 10);
    if (!Number.isFinite(days) || days < 1) days = 30;
    if (days > 365) days = 365;
    const from = new Date(Date.now() - days * 86400000);
    const to = new Date();

    const daily = (innerSql) => pool.query(
      `SELECT to_char(g.d::date,'YYYY-MM-DD') AS day, COALESCE(x.v,0)::float AS v
         FROM generate_series($1::timestamp, $2::timestamp, interval '1 day') g(d)
         LEFT JOIN (${innerSql}) x ON x.dd = g.d::date
        ORDER BY g.d`, [from, to]);

    const [kpi, byType, byStatus, byMethod, sNew, sCompletions, sEarned, sSpent, topEarners] =
      await Promise.all([
        pool.query(`SELECT
          (SELECT COUNT(*) FROM instagram_accounts) AS users_total,
          (SELECT COUNT(*) FROM instagram_accounts WHERE is_banned) AS banned_users,
          (SELECT COUNT(*) FROM instagram_accounts WHERE role='premium' OR is_premium) AS premium_users,
          (SELECT COUNT(*) FROM instagram_accounts WHERE created_at > $1) AS new_range,
          (SELECT COUNT(*) FROM instagram_accounts WHERE last_task_at > $1) AS active_range,
          (SELECT COALESCE(SUM(coins),0) FROM instagram_accounts) AS coins_in_circulation,
          (SELECT COUNT(*) FROM account_history) AS accounts_ever,
          (SELECT COUNT(*) FROM tasks) AS campaigns_total,
          (SELECT COUNT(*) FROM tasks WHERE status='active') AS campaigns_active,
          (SELECT COUNT(*) FROM completions) AS completions_total,
          (SELECT COUNT(*) FROM completions WHERE verify_method='api') AS completions_api,
          (SELECT COUNT(*) FROM completions WHERE verify_method='honor') AS completions_honor,
          (SELECT COUNT(*) FROM referrals) AS referrals_total,
          (SELECT COUNT(*) FROM referrals WHERE status='blocked') AS referrals_blocked
        `, [from]),

        pool.query(`SELECT task_type, COUNT(*)::int AS n FROM tasks GROUP BY task_type ORDER BY n DESC`),
        pool.query(`SELECT status, COUNT(*)::int AS n FROM tasks GROUP BY status ORDER BY n DESC`),
        // The split that matters most: 'honor' completions were granted WITHOUT proof and
        // can never be audited. A rising honor share means the economy is drifting away
        // from being verifiable.
        pool.query(`SELECT verify_method, COUNT(*)::int AS n FROM completions GROUP BY verify_method ORDER BY n DESC`),

        daily(`SELECT created_at::date AS dd, COUNT(*) AS v FROM instagram_accounts
                WHERE created_at > '${from.toISOString()}' GROUP BY 1`),
        daily(`SELECT verified_at::date AS dd, COUNT(*) AS v FROM completions
                WHERE verified_at > '${from.toISOString()}' GROUP BY 1`),
        daily(`SELECT created_at::date AS dd, SUM(amount) AS v FROM transactions
                WHERE type='earned' AND created_at > '${from.toISOString()}' GROUP BY 1`),
        daily(`SELECT created_at::date AS dd, SUM(amount) AS v FROM transactions
                WHERE type='spent' AND created_at > '${from.toISOString()}' GROUP BY 1`),

        pool.query(
          `SELECT ia.username, ia.coins, COUNT(c.id)::int AS completions
             FROM instagram_accounts ia
             LEFT JOIN completions c ON c.user_id = ia.id
            GROUP BY ia.id, ia.username, ia.coins
            ORDER BY completions DESC, ia.coins DESC LIMIT 10`
        ),
      ]);

    const k = kpi.rows[0];
    const verifiedPct = Number(k.completions_total) > 0
      ? Math.round((Number(k.completions_api) / Number(k.completions_total)) * 100)
      : null;

    res.json({
      range: { days, from: from.toISOString(), to: to.toISOString() },
      kpi: { ...k, verified_pct: verifiedPct },
      breakdown: {
        by_task_type: byType.rows,
        by_campaign_status: byStatus.rows,
        by_verify_method: byMethod.rows,
      },
      series: {
        new_users:   sNew.rows,
        completions: sCompletions.rows,
        coins_earned: sEarned.rows,
        coins_spent:  sSpent.rows,
      },
      top_earners: topEarners.rows,
    });
  } catch (err) { next(err); }
}
