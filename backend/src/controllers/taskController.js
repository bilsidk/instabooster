const pool = require('../db/pool');
const cfg = require('../config');
const settings = require('../services/settingsService');
const antiCheat = require('../services/antiCheatService');
const instagram = require('../services/instagramService');
const logger = require('../utils/logger');

/**
 * Shapes a genuine WebView receipt can have.
 *
 * Mirrors SIGNALS in mobile/src/services/webviewReceipt.js. Kept deliberately
 * loose: a false negative here costs an honest user a retry (they fall through to
 * the normal path, they do not lose coins), while the point is only to make the
 * cheapest forgery — posting a bare {ok:true} — stop working.
 *
 * If Instagram changes an endpoint, receipts stop validating and everyone quietly
 * falls back. Watch for that rather than assuming this is maintenance-free.
 */
const RECEIPT_ENDPOINT_RE =
  /(friendships\/\d+\/follow|friendships\/create\/\d+|likes\/\d+\/like|media\/\d+\/like|comments\/\d+\/add|media\/\d+\/comment|\/api\/graphql|\/graphql\/query)/i;

/**
 * GraphQL operation names the client may legitimately report.
 *
 * Instagram's web client performs every action as POST /api/graphql, so the
 * endpoint alone carries no information — the operation name does. A receipt
 * claiming /api/graphql MUST therefore also carry a recognised op, or the
 * endpoint check would be satisfied by any page load.
 *
 * Observed on a real device 2026-09-13:
 *   usePolarisLikeMediaXIGLikeMutation   (like)
 * Follow and comment names are still unobserved and these patterns are
 * deliberately loose; tighten them once captured.
 */
const RECEIPT_OP_RE =
  /(LikeMediaXIGLikeMutation|Comment.*Mutation|PolarisFollowMutation|FollowUserMutation|XIGFollowMutation)/i;

// Undo operations. A receipt reporting one of these is the client telling us the
// action was REVERSED, which must never be accepted as completion.
/**
 * The component actions each task type requires.
 *
 * A combo pays for ALL of them. Enforced on the SERVER because the client cannot
 * police itself: the first real payout gave 14 coins for a like on a like_comment
 * task — half the work at full price — and a modified client would do that
 * deliberately.
 */
const TASK_COMPONENTS = {
  follow: ['follow'],
  like: ['like'],
  comment: ['comment'],
  like_comment: ['like', 'comment'],
  full: ['follow', 'like', 'comment'],
};

// Checked BEFORE the positive pattern. "Unfollow" contains "Follow", so an undo
// would otherwise satisfy RECEIPT_OP_RE and read as a completed action.
const RECEIPT_OP_NEGATIVE_RE =
  /(Unlike|Unfollow|DeleteComment|CommentDelete)/i;

// A receipt must belong to the session it is submitted with. Older than this and
// it is a replay of a real observation, which is the forgery worth blocking.
const RECEIPT_MAX_AGE_MS = 30 * 60 * 1000;
const RECEIPT_SKEW_MS = 5 * 60 * 1000;

/**
 * Which surface is this request from? The web SPA generates device ids prefixed
 * `web_` (see web/app.js getDeviceId), mobile uses `dev_`.
 *
 * ⚠️ CLIENT-CONTROLLED. Anyone can send a `web_` id from anywhere, so this is only
 * safe for PRICING, never for a security decision. If web is ever paid more than
 * mobile, a farmer simply claims to be on web — which is exactly why the default
 * multipliers are 0.
 */
function isWebSurface(deviceId) {
  return typeof deviceId === 'string' && deviceId.startsWith('web_');
}

/** Apply the per-surface reward bonus. Rounds to a whole coin, never below 1. */
function surfaceReward(base, deviceId, appSettings) {
  const pct = appSettings.web_reward_bonus_pct ?? 0;
  if (!pct || !isWebSurface(deviceId)) return base;
  return Math.max(1, Math.round(base * (1 + pct / 100)));
}

/**
 * The permanent "already earned" key for a task's TARGET.
 *
 * UNIQUE(task_id,user_id) only stops the same TASK twice. Two campaigns on the
 * same media are ordinary — one already exists in production — so without this a
 * user is paid twice for one comment. Comment-anchored types all key on the
 * media, because the comment is the part that gets verified.
 *
 * MUST stay in step with the expression in the feed query and the backfill in
 * migration 008, or a key written here will not match the one checked there.
 */
function earnedTargetKeys(task) {
  const media = task.instagram_media_id || '';
  const follow = 'follow:' + task.user_id;
  const like = 'like:' + media;
  const comment = 'comment:' + media;

  switch (task.task_type) {
    case 'follow':       return [follow];
    case 'like':         return [like];
    case 'comment':      return [comment];
    // COMBOS CLAIM EVERY ACTION THEY CONTAIN.
    //
    // This was the bug. Returning only the comment key meant the LIKE inside a
    // combo was invisible to the guard, so a user could take the standalone like
    // task and then like_comment on the same media and be paid twice for one
    // like. Found in production: user 1 holds completions for both `comment` (6)
    // and `like_comment` (14) on media 18132977557632239.
    //
    // The economics made it the preferred farm, not a marginal one: like_comment
    // pays 14 against the standalone like's 3.
    case 'like_comment': return [like, comment];
    case 'full':         return [follow, like, comment];
    // Unknown type: fall back to the comment key rather than returning nothing.
    // An empty array would claim NOTHING and silently disable the guard entirely
    // for that task, which is the worst possible failure here.
    default:             return [comment];
  }
}

async function getAvailableTasks(req, res, next) {
  try {
    const { type } = req.query;
    const params = [req.userId];
    let typeFilter = '';
    if (type) { params.push(type); typeFilter = `AND t.task_type=$${params.length}`; }

    const r = await pool.query(
      `SELECT t.id, t.task_type, t.reward, t.remaining_slots, t.total_slots,
              t.instagram_media_id, t.instagram_media_thumbnail, t.instagram_media_permalink,
              t.instagram_media_caption, t.created_at,
              ia.username AS owner_username, ia.profile_pic_url AS owner_profile_pic,
              t.target_handle AS target_handle,
              ia.role AS owner_role,
              CASE ia.role WHEN 'owner' THEN 1 WHEN 'premium' THEN 2 ELSE 3 END AS tier,
              CASE WHEN COALESCE(t.total_slots, t.remaining_slots) > 0
                   THEN (COALESCE(t.total_slots, t.remaining_slots) - t.remaining_slots)::float
                        / COALESCE(t.total_slots, t.remaining_slots)
                   ELSE 0 END AS progress_ratio
       FROM tasks t
       JOIN instagram_accounts ia ON ia.id = t.account_id
       LEFT JOIN completions co ON co.task_id = t.id AND co.user_id = $1
       WHERE t.status = 'active' AND t.remaining_slots > 0 AND t.user_id != $1
         AND co.id IS NULL
         -- Per-TARGET show-once. The completions join above only hides the same
         -- TASK; this hides the same target reached through a different campaign.
         --
         -- A combo claims EVERY action it contains, so the task is hidden when any
         -- one of its keys is already earned — otherwise the feed offers a task
         -- the payout would then refuse, which reads to the user as a broken app.
         -- Must stay in step with earnedTargetKeys().
         AND NOT EXISTS (
           SELECT 1 FROM earned_targets et
            WHERE et.user_id = $1
              AND et.target_key = ANY (CASE t.task_type
                    WHEN 'follow'       THEN ARRAY['follow:' || t.user_id::text]
                    WHEN 'like'         THEN ARRAY['like:'   || COALESCE(t.instagram_media_id,'')]
                    WHEN 'comment'      THEN ARRAY['comment:'|| COALESCE(t.instagram_media_id,'')]
                    WHEN 'like_comment' THEN ARRAY['like:'   || COALESCE(t.instagram_media_id,''),
                                                   'comment:'|| COALESCE(t.instagram_media_id,'')]
                    WHEN 'full'         THEN ARRAY['follow:' || t.user_id::text,
                                                   'like:'   || COALESCE(t.instagram_media_id,''),
                                                   'comment:'|| COALESCE(t.instagram_media_id,'')]
                    ELSE ARRAY['comment:' || COALESCE(t.instagram_media_id,'')]
                  END)
         )
         -- Steer the user to the richer task on the same post.
         --
         -- When a combo campaign and a plain like/comment campaign both target one
         -- media, showing both leaves it to chance: whichever the user picks locks
         -- out the other (they share keys), and the plain like pays 3 against the
         -- combo's 14. Hiding the subset is better for everyone — the user earns
         -- more per visit, and the campaign owner gets a COMMENT, the only action
         -- that is actually verifiable.
         --
         -- Evaluated against live remaining_slots, never cached, so the moment a
         -- combo fills, the plain task reappears on the next feed load rather than
         -- leaving the user staring at an empty list.
         --
         -- Strict subset only: a combo never suppresses a follow, because a follow
         -- is separate work reaching a different target key.
         AND NOT EXISTS (
           SELECT 1 FROM tasks sup
            WHERE sup.status = 'active'
              AND sup.remaining_slots > 0
              AND sup.user_id <> $1
              AND sup.id <> t.id
              AND sup.instagram_media_id IS NOT NULL
              AND sup.instagram_media_id = t.instagram_media_id
              AND t.task_type IN ('like', 'comment')
              AND sup.task_type IN ('like_comment', 'full')
              -- The suppressing combo must itself be claimable by this user, or a
              -- user who already earned it would see NEITHER task.
              AND NOT EXISTS (
                SELECT 1 FROM completions sc
                 WHERE sc.task_id = sup.id AND sc.user_id = $1
              )
              AND NOT EXISTS (
                SELECT 1 FROM earned_targets se
                 WHERE se.user_id = $1
                   AND se.target_key = ANY (CASE sup.task_type
                         WHEN 'like_comment' THEN ARRAY['like:'   || COALESCE(sup.instagram_media_id,''),
                                                        'comment:'|| COALESCE(sup.instagram_media_id,'')]
                         ELSE ARRAY['follow:' || sup.user_id::text,
                                    'like:'   || COALESCE(sup.instagram_media_id,''),
                                    'comment:'|| COALESCE(sup.instagram_media_id,'')]
                       END)
              )
         ) ${typeFilter}
       ORDER BY tier ASC, progress_ratio ASC, t.created_at DESC LIMIT 80`,
      params
    );
    res.json(r.rows);
  } catch (err) { next(err); }
}

async function getMyTasks(req, res, next) {
  try {
    const r = await pool.query(
      `SELECT t.*, ia.username, ia.profile_pic_url AS owner_avatar,
              (SELECT COUNT(*) FROM completions WHERE task_id = t.id) AS completions_count,
              CASE WHEN COALESCE(t.total_slots, t.remaining_slots) > 0
                   THEN ROUND(100.0 * (COALESCE(t.total_slots, t.remaining_slots) - t.remaining_slots)
                        / COALESCE(t.total_slots, t.remaining_slots))
                   ELSE 0 END AS progress_pct,
              (t.status = 'active') AS can_pause,
              (t.status = 'paused' AND t.remaining_slots > 0) AS can_resume,
              (t.status IN ('active', 'paused')) AS can_cancel
       FROM tasks t
       JOIN instagram_accounts ia ON ia.id = t.account_id
       WHERE t.user_id = $1
       ORDER BY t.created_at DESC`,
      [req.userId]
    );
    res.json(r.rows);
  } catch (err) { next(err); }
}

async function createTask(req, res, next) {
  const client = await pool.connect();
  try {
    const { task_type, instagram_media_permalink,
            instagram_media_thumbnail, instagram_media_caption, followers_wanted,
            target_handle: reqTargetHandle } = req.body;
    const sanitize = (s) => s ? String(s).replace(/[<>]/g, '').slice(0, 2000) : null;
    const slots = parseInt(followers_wanted, 10);

    // The owner PASTES their post URL now — there is no in-app picker, because a
    // passwordless account has no token to list posts with. The shortcode in the
    // URL is a stable per-post identifier and stands in for the internal media id
    // for show-once/earned_targets keying. A client may still send an explicit
    // media id (older builds); prefer that, else derive it.
    function shortcodeFrom(u) {
      if (!u) return null;
      const m = String(u).match(/instagram\.com\/(?:p|reel|tv)\/([A-Za-z0-9_-]+)/i);
      return m ? m[1] : null;
    }
    const instagram_media_id = req.body.instagram_media_id
      || shortcodeFrom(instagram_media_permalink);

    if (!slots || slots < 1) return res.status(400).json({ error: 'Slot count required' });
    // Enforced HERE, not just hidden in the UI: an older app build still has the type
    // in its picker, so hiding it client-side alone would let those users keep creating
    // campaigns of a type the owner has retired.
    {
      const off = (await settings.getSettings()).disabled_task_types || [];
      if (Array.isArray(off) && off.includes(task_type)) {
        return res.status(400).json({ error: 'That task type is currently unavailable.', code: 'TASK_TYPE_DISABLED' });
      }
    }
    if (!['follow', 'like', 'comment', 'like_comment', 'full'].includes(task_type))
      return res.status(400).json({ error: 'Invalid task_type' });
    if (task_type !== 'follow' && !instagram_media_id)
      return res.status(400).json({ error: 'Paste a valid Instagram post link.', code: 'BAD_POST_URL' });

    // Canonicalise the permalink from the shortcode so a messy paste (tracking
    // params, app links, no trailing slash) becomes a clean post URL for earners.
    const canonicalPermalink = (task_type !== 'follow' && instagram_media_id)
      ? `https://www.instagram.com/p/${instagram_media_id}/`
      : (instagram_media_permalink || null);

    const acc = await client.query(
      'SELECT * FROM instagram_accounts WHERE id = $1',
      [req.userId]
    );
    if (!acc.rows.length)
      return res.status(400).json({ error: 'Connect Instagram account first' });

    const me = acc.rows[0];
    if (me.is_banned)
      return res.status(403).json({ error: me.ban_reason || 'Account suspended', code: 'BANNED' });

    // For a follow campaign the earner follows a HANDLE. Default is the owner's
    // own username; if the owner chose another from their follow-target list, use
    // that — but only if it is really in their list, so a client cannot inject an
    // arbitrary handle here. NULL means "the owner's own account".
    let followTargetHandle = null;
    if (task_type === 'follow') {
      const chosen = typeof reqTargetHandle === 'string'
        ? reqTargetHandle.trim().toLowerCase().replace(/^@/, '') : '';
      if (chosen && chosen !== String(me.username).toLowerCase()) {
        const owned = await client.query(
          'SELECT 1 FROM follow_targets WHERE account_id = $1 AND handle = $2', [req.userId, chosen]);
        if (!owned.rows.length) {
          return res.status(400).json({ error: 'That account is not in your list.', code: 'BAD_TARGET' });
        }
        followTargetHandle = chosen;
      }
    }

    // ── Private-account gate ────────────────────────────────────────────────
    // A private account breaks every task type: follows become REQUESTS the owner
    // must approve (and can decline, harvesting free requests while verification
    // fails), and like/comment posts are invisible to non-followers entirely. The
    // campaign would consume slots while failing every verification.
    //
    // The Graph API exposes no privacy field, and a cross-account media read fails
    // identically for PUBLIC posts (subcode 33), so it cannot discriminate. oEmbed
    // can: Instagram refuses to embed media the caller may not see. For like/comment
    // we check the target post; for follow there is no target, so the owner's newest
    // post stands in as a proxy for the account.
    //
    // FAILS OPEN. A null result — oEmbed down, rate limited, or the owner has NO
    // POSTS AT ALL (nothing to use as a proxy) — must never block a legitimate
    // campaign. The no-posts case is genuinely undetectable; repeated verification
    // failure is the only backstop there.
    {
      let checkUrl = canonicalPermalink ? String(canonicalPermalink) : null;
      if (task_type === 'follow' && !checkUrl) {
        try {
          const tok = await instagram.getValidTokenForUser(req.userId);
          if (tok) {
            const posts = await instagram.fetchUserPosts(me.instagram_user_id, tok);
            checkUrl = (posts && posts[0] && posts[0].permalink) || null;
          }
        } catch (_) { /* proxy lookup failed -> fall through, fail open */ }
      }
      if (checkUrl) {
        const visible = await instagram.isPostPubliclyVisible(checkUrl);
        if (visible === false) {
          return res.status(400).json({
            error: 'Your Instagram account appears to be private, or this post is unavailable. '
                 + 'Switch the account to public so others can complete the task.',
            code: 'ACCOUNT_PRIVATE',
          });
        }
      }
    }

    const appSettings = await settings.getSettings();
    const rewardMap = {
      follow:       appSettings.coins_follow,
      like:         appSettings.coins_like,
      comment:      appSettings.coins_comment,
      like_comment: appSettings.coins_like_comment,
      full:         appSettings.coins_full,
    };
    // The house margin scales with how verifiable the task is. follow/like cannot be
    // verified per-user at all (the API exposes no follower or liker list), so some
    // fraud is unavoidable there and the margin absorbs it. Comment-anchored types are
    // exactly verified AND auditable, so they carry a thinner margin.
    const marginMap = {
      follow:       appSettings.margin_unverified ?? 3,
      like:         appSettings.margin_unverified ?? 3,
      comment:      appSettings.margin_verified   ?? 4,
      like_comment: appSettings.margin_verified   ?? 4,
      full:         appSettings.margin_verified   ?? 5,
    };
    const margin     = marginMap[task_type] ?? (appSettings.house_margin ?? 3);
    const taskReward = rewardMap[task_type];
    // Per-surface slot cost. Discount comes out of the HOUSE MARGIN only — the earner's
    // reward is never reduced to fund it, or a cheap campaign would quietly pay workers
    // less. Floor at reward+1 so the house can never run a campaign at a loss.
    const rawCost    = taskReward + margin;
    const discPct    = appSettings.web_slot_discount_pct ?? 0;
    const slotCost   = (discPct && isWebSurface(req.body.device_id))
      ? Math.max(taskReward + 1, Math.round(rawCost * (1 - discPct / 100)))
      : rawCost;

    const isOwner = me.role === 'owner';
    const totalCost = isOwner ? 0 : slots * slotCost;

    const MAX_SLOTS = isOwner ? 10000 : 1000;
    if (slots > MAX_SLOTS)
      return res.status(400).json({ error: `Maximum ${MAX_SLOTS} slots per campaign` });

    if (!isOwner) {
      const activeCount = await client.query(
        `SELECT COUNT(*) FROM tasks WHERE user_id = $1 AND status IN ('active', 'paused')`,
        [req.userId]
      );
      if (parseInt(activeCount.rows[0].count, 10) >= appSettings.max_campaigns_per_user)
        return res.status(400).json({ error: `Maximum ${appSettings.max_campaigns_per_user} active campaigns allowed.` });
    }

    await client.query('BEGIN');

    if (!isOwner) {
      const uRes = await client.query('SELECT coins FROM instagram_accounts WHERE id = $1 FOR UPDATE', [req.userId]);
      if (uRes.rows[0].coins < totalCost) {
        await client.query('ROLLBACK');
        return res.status(402).json({ error: 'Insufficient coins', required: totalCost, available: uRes.rows[0].coins });
      }
      await client.query('UPDATE instagram_accounts SET coins = coins - $1 WHERE id = $2', [totalCost, req.userId]);
    }

    const ownerTier = isOwner ? cfg.TIER.OWNER
                    : me.role === 'premium' ? cfg.TIER.PREMIUM
                    : cfg.TIER.USER;

    const storedSlotCost = isOwner ? 0 : slotCost;

    const taskRes = await client.query(
      `INSERT INTO tasks (user_id, account_id, task_type,
          target_instagram_user_id, target_handle, instagram_media_id, instagram_media_thumbnail,
          instagram_media_permalink, instagram_media_caption,
          reward, slot_cost, remaining_slots, total_slots, owner_tier)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$12,$13) RETURNING *`,
      [req.userId, req.userId, task_type,
       task_type === 'follow' ? me.instagram_user_id : null,
       followTargetHandle,
       sanitize(instagram_media_id), sanitize(instagram_media_thumbnail),
       sanitize(canonicalPermalink), sanitize(instagram_media_caption),
       taskReward, storedSlotCost, slots, ownerTier]
    );

    const txKey = isOwner
      ? `tx:campaign_created|type:${task_type}|slots:${slots}|free:true`
      : `tx:campaign_created|type:${task_type}|slots:${slots}|cost:${slotCost}`;
    await client.query(
      `INSERT INTO transactions (user_id, amount, type, description) VALUES ($1, $2, 'spent', $3)`,
      [req.userId, totalCost, txKey]
    );

    await client.query('COMMIT');
    res.status(201).json({
      task: taskRes.rows[0],
      coins_spent: totalCost,
      slot_cost: slotCost,
      earner_reward: taskReward,
      owner: isOwner,
    });
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
}

// Records the verification baseline server-side when the user opens the task.
// follow → owner followers_count, like → media like_count, comment → exact check later (no baseline).
async function startTask(req, res, next) {
  try {
    const taskId = parseInt(req.params.id, 10);

    const taskRes = await pool.query('SELECT * FROM tasks WHERE id = $1', [taskId]);
    if (!taskRes.rows.length) return res.status(404).json({ error: 'Task not found' });
    const task = taskRes.rows[0];

    if (task.status !== 'active' || task.remaining_slots <= 0)
      return res.status(409).json({ error: 'Campaign no longer available', code: 'CAMPAIGN_UNAVAILABLE' });
    if (task.user_id === req.userId)
      return res.status(403).json({ error: 'Cannot complete your own campaign' });

    const existing = await pool.query(
      'SELECT started_at FROM task_starts WHERE task_id = $1 AND user_id = $2',
      [taskId, req.userId]
    );

    const appSettings = await settings.getSettings();
    const delaySeconds = appSettings.completion_delay_seconds ?? 30;

    // Keep the original start: re-opening must not refresh the baseline or reset the clock
    if (existing.rows.length) {
      return res.json({
        ok: true,
        started_at: new Date(existing.rows[0].started_at).getTime(),
        delay_seconds: delaySeconds,
      });
    }

    const mode = await settings.getMode();
    let baseline = null;
    if (mode.mode !== 'degraded') {
      try {
        if (task.task_type === 'follow')
          baseline = await instagram.getFollowersCount(task.user_id);
        else if (task.task_type === 'like')
          baseline = await instagram.getLikeCount(task.user_id, task.instagram_media_id);
        await settings.recordApiSuccess();
      } catch (err) {
        await settings.recordApiFailure(String(err.response?.status || 'other'));
        baseline = null; // verify falls back to honor for this completion
      }
    }

    const r = await pool.query(
      `INSERT INTO task_starts (task_id, user_id, baseline_count)
       VALUES ($1, $2, $3)
       ON CONFLICT (task_id, user_id) DO UPDATE SET task_id = task_starts.task_id
       RETURNING started_at`,
      [taskId, req.userId, baseline]
    );

    res.json({
      ok: true,
      started_at: new Date(r.rows[0].started_at).getTime(),
      delay_seconds: delaySeconds,
    });
  } catch (err) { next(err); }
}

async function verifyTask(req, res, next) {
  const dbc = await pool.connect();
  try {
    const taskId = parseInt(req.params.id, 10);
    const { started_at, device_id } = req.body;

    try {
      await antiCheat.assertNotBanned(req.userId);
      await antiCheat.assertVelocityOk(req.userId);
      if (device_id) await antiCheat.assertDeviceOk(req.userId, device_id);
    } catch (e) {
      return res.status(e.status || 403).json({ error: e.message, code: e.code });
    }

    // One query for task + this user's recorded start + the doer's account
    const taskRes = await pool.query(
      `SELECT t.*,
              ts.baseline_count, ts.started_at AS ts_started_at,
              doer.instagram_user_id AS doer_ig_id, doer.username AS doer_username,
              doer.hw_bound AS doer_hw_bound, doer.handle_verified AS doer_handle_verified
       FROM tasks t
       LEFT JOIN task_starts ts ON ts.task_id = t.id AND ts.user_id = $2
       LEFT JOIN instagram_accounts doer ON doer.id = $2
       WHERE t.id = $1`,
      [taskId, req.userId]
    );
    if (!taskRes.rows.length) return res.status(404).json({ error: 'Task not found' });
    const task = taskRes.rows[0];
    const hasStart = task.ts_started_at !== null && task.ts_started_at !== undefined;

    // Server-recorded start is authoritative; client started_at only as legacy fallback
    let startedAt;
    if (hasStart) {
      startedAt = new Date(task.ts_started_at).getTime();
    } else if (started_at !== undefined && started_at !== null) {
      startedAt = Number(started_at);
      if (!Number.isFinite(startedAt) || startedAt > Date.now() || startedAt < Date.now() - 86400000)
        return res.status(400).json({ error: 'Invalid started_at', code: 'INVALID_STARTED_AT' });
    } else {
      // No /start row and no client started_at. Legitimate for a receipt-driven
      // auto-submit: the receipt itself carries observed_at. Anchor the delay
      // window at now, which a receipt waives anyway.
      startedAt = Date.now();
    }

    const appSettings = await settings.getSettings();

    // The completion delay is an anti-instant-claim guard for the HONOUR path —
    // it makes a scripted claim wait. A WebView receipt is proof the action
    // actually fired, so the timer is redundant and only adds friction. Waived
    // when a receipt is present; still enforced otherwise.
    const hasReceipt = !!(req.body && typeof req.body.receipt === 'object' && req.body.receipt);
    const delaySeconds = hasReceipt ? 0 : (appSettings.completion_delay_seconds ?? 30);
    const elapsed = (Date.now() - startedAt) / 1000;
    if (elapsed < delaySeconds) {
      return res.status(400).json({
        error: `Wait ${Math.ceil(delaySeconds - elapsed)} more seconds`,
        remaining: Math.ceil(delaySeconds - elapsed),
        code: 'TOO_FAST',
      });
    }

    if (task.status === 'paused')
      return res.status(409).json({ error: 'Campaign is paused', code: 'CAMPAIGN_PAUSED' });
    if (task.status === 'cancelled')
      return res.status(409).json({ error: 'Campaign was cancelled', code: 'CAMPAIGN_CANCELLED' });
    if (task.status !== 'active' || task.remaining_slots <= 0)
      return res.status(409).json({ error: 'Campaign no longer available', code: 'CAMPAIGN_UNAVAILABLE' });
    if (task.user_id === req.userId)
      return res.status(403).json({ error: 'Cannot complete your own campaign' });

    if (!task.doer_ig_id)
      return res.status(400).json({ error: 'Connect Instagram first' });

    // A phone account (hw_bound) must prove the action with a WebView receipt.
    // Without this a modified app could send NO receipt and ride the honour
    // fallback, which is the whole farm the WebView exists to close. The web,
    // which never sets hw_bound, is honour by design and unaffected.
    const receiptPresent = req.body && typeof req.body.receipt === 'object' && req.body.receipt;
    if (task.doer_hw_bound && !receiptPresent) {
      return res.status(400).json({
        error: 'Do the action in the in-app browser so we can confirm it.',
        code: 'RECEIPT_REQUIRED',
      });
    }

    const mode = await settings.getMode();
    const degraded = mode.mode === 'degraded';
    let verifyMethod = 'honor';

    // ── MUST_START — applies to EVERY verification path ──────────────────────
    // Deliberately ABOVE the receipt handling. When this lived inside the API
    // branch, a forged `receipt.ok = true` skipped it entirely and a cracked
    // client could claim without ever calling /start — re-opening the exact
    // zero-engagement farm closed by SEC-13-1 on 2026-06-13.
    //
    // Comment-anchored types are exempt for the original reason: a comment is
    // verified by its own content and needs no baseline.
    // MUST_START required a /start baseline for follow/like so the API could read
    // a count delta. A WebView receipt proves the action directly and needs no
    // baseline, so a receipt waives it — otherwise the receipt-driven auto-submit
    // (no manual /start) would be blocked. Without a receipt the gate stands.
    if (!degraded
        && !hasReceipt
        && !['comment', 'like_comment', 'full'].includes(task.task_type)
        && !hasStart) {
      return res.status(409).json({
        error: 'Open the task in Instagram first, then verify.',
        code: 'MUST_START',
      });
    }

    // ── WebView receipt ──────────────────────────────────────────────────────
    // The app hosts a WebView showing real Instagram and watches the request the
    // page fires when the user taps Follow/Like/Comment. This exists because the
    // Graph API path is CLOSED: verifying a follow is impossible at any access
    // level (no follower-list endpoint, no relationship check), and comment
    // verification needs App Review, which this Meta account cannot reach — it is
    // barred from creating a business portfolio.
    //
    // The receipt originates on the USER'S DEVICE, so a modified APK can forge it,
    // and this app ships outside Play so Play Integrity cannot detect that. It is
    // a claim with better provenance than nothing, never proof. Recorded as
    // 'webview' so analytics can separate it from 'api' and 'honor'.
    const receipt = req.body && req.body.receipt;
    if (receipt && typeof receipt === 'object') {
      // Validate the receipt's CONTENTS, not just its ok flag. A forged
      // `{ok:true}` used to be accepted with any endpoint at all, so the cheapest
      // possible forgery — a one-line patch posting a bare true — was also the
      // most effective one. Requiring a plausible endpoint does not stop a
      // determined attacker (they can copy a real URL), but it does mean the
      // forgery has to be deliberate and specific rather than trivial, and every
      // rejection here is a high-confidence abuse signal worth recording.
      const endpointOk = typeof receipt.endpoint === 'string'
        && RECEIPT_ENDPOINT_RE.test(receipt.endpoint);

      // A GraphQL endpoint proves nothing on its own — every page load hits it.
      // Such a receipt must carry a recognised operation name, and must NOT carry
      // an undo. Without this, /api/graphql would be a free pass.
      const isGraphql = typeof receipt.endpoint === 'string' && /graphql/i.test(receipt.endpoint);
      const op = typeof receipt.op === 'string' ? receipt.op : '';
      const opOk = isGraphql
        ? (RECEIPT_OP_RE.test(op) && !RECEIPT_OP_NEGATIVE_RE.test(op))
        : true;

      // A combo must show EVERY component it pays for. Missing components are
      // treated as an incomplete task, not a forged receipt: the honest case is a
      // user who liked and has not commented yet.
      const required = TASK_COMPONENTS[task.task_type] || [];
      const claimed = Array.isArray(receipt.components) ? receipt.components : [];
      const missing = required.filter((c) => !claimed.includes(c));
      const componentsOk = !isGraphql || missing.length === 0;
      const statusOk = Number.isInteger(receipt.status)
        && receipt.status >= 200 && receipt.status < 300;
      const freshOk = (() => {
        const t = Date.parse(receipt.observed_at);
        if (Number.isNaN(t)) return false;
        const age = Date.now() - t;
        // A receipt older than the session it belongs to is a replay. Allowing a
        // little clock skew either way; rejecting future timestamps outright.
        return age >= -RECEIPT_SKEW_MS && age <= RECEIPT_MAX_AGE_MS;
      })();

      // Incomplete combo: reject with a message naming what is missing, rather
      // than silently falling through to honour and paying anyway.
      if (receipt.ok === true && endpointOk && opOk && statusOk && freshOk && !componentsOk) {
        return res.status(400).json({
          verified: false,
          error: `Not finished yet — still need: ${missing.join(', ')}.`,
          code: 'INCOMPLETE_TASK',
          missing,
        });
      }

      if (receipt.ok === true && !(endpointOk && opOk && statusOk && freshOk)) {
        logger.warn('Malformed webview receipt rejected', {
          userId, taskId: task.id,
          endpointOk, opOk, statusOk, freshOk,
          op: op ? op.slice(0, 80) : null,
          endpoint: typeof receipt.endpoint === 'string' ? receipt.endpoint.slice(0, 120) : null,
        });
        // Fall through to the normal verification paths rather than rejecting:
        // a legitimate client whose receipt shape drifts after an Instagram change
        // must not lose coins. The receipt is simply not honoured.
        receipt.ok = undefined;
      }

      if (receipt.ok === false) {
        // The ONE confident rejection: the app watched, and Instagram refused.
        // parseMessage already excludes 429 and 5xx, which are inconclusive.
        return res.status(400).json({
          verified: false,
          error: 'Action not detected. Complete the task in Instagram then try again.',
          code: 'NOT_DETECTED',
        });
      }
      if (receipt.ok === true) verifyMethod = 'webview';
    }

    // The API path still runs when it CAN: any account with a tester role on the
    // Meta app still gets exact comment verification, which is strictly better
    // than a receipt. Kept rather than deleted so that quality is not thrown away
    // for the users who can still have it.
    if (!degraded && verifyMethod !== 'webview') {
      // Follow/like can only be verified against a baseline recorded by POST /start.
      // Without that row there is nothing to check, so reject instead of silently
      // granting honor coins — otherwise a client could skip /start, forge started_at,
      // and farm follow/like rewards with no actual engagement (never audited).
      // Combo types (like_comment, full) are verified through their COMMENT, which is
      // exact and needs no baseline — same as a plain comment task.
      try {
        let verified = null;
        // like_comment / full are anchored on the comment: it is the only part that can
        // be proven, it names the exact user, and it is the only part an audit can later
        // claw back. The like/follow ride along unverified — but a farmer would have to
        // leave a real comment from a real account to get paid at all, which is the point.
        if (['comment', 'like_comment', 'full'].includes(task.task_type)) {
          verified = await instagram.verifyComment(
            task.user_id, task.instagram_media_id,
            task.doer_ig_id, task.doer_username
          );
        } else if (hasStart && task.baseline_count !== null) {
          // Count completions API-verified after this user's start so concurrent
          // verifiers can't all ride the same +1 delta
          const sinceRes = await pool.query(
            `SELECT COUNT(*) AS n FROM completions
             WHERE task_id = $1 AND verify_method = 'api' AND verified_at > $2`,
            [taskId, new Date(startedAt)]
          );
          const verifiedSince = parseInt(sinceRes.rows[0].n, 10);
          if (task.task_type === 'follow')
            verified = await instagram.verifyFollow(task.user_id, task.baseline_count, verifiedSince);
          else if (task.task_type === 'like')
            verified = await instagram.verifyLike(task.user_id, task.instagram_media_id, task.baseline_count, verifiedSince);
        }
        await settings.recordApiSuccess();

        if (verified === true) {
          verifyMethod = 'api';
        } else if (verified === false) {
          return res.status(400).json({ verified: false, error: 'Action not detected. Complete the task in Instagram then try again.' });
        }
        // verified === null → no baseline / owner token unavailable → honor fallback
      } catch (err) {
        await settings.recordApiFailure(String(err.response?.status || 'other'));
        const after = await settings.getMode();
        if (after.mode === 'degraded') {
          verifyMethod = 'honor';
        } else {
          return res.status(502).json({ error: 'Could not verify right now. Try again shortly.', code: 'VERIFY_RETRY' });
        }
      }
    }

    await dbc.query('BEGIN');

    const lockRes = await dbc.query(
      `SELECT remaining_slots FROM tasks WHERE id = $1 AND status = 'active' AND remaining_slots > 0 FOR UPDATE`,
      [taskId]
    );
    if (!lockRes.rows.length) {
      await dbc.query('ROLLBACK');
      return res.status(409).json({ error: 'Someone just took the last slot — try another task!', code: 'CAMPAIGN_FULL' });
    }

    const dup = await dbc.query(
      'SELECT id FROM completions WHERE task_id = $1 AND user_id = $2',
      [taskId, req.userId]
    );
    if (dup.rows.length) {
      await dbc.query('ROLLBACK');
      return res.status(409).json({ error: 'Already completed this task' });
    }

    // Per-surface reward. task.reward is what the campaign owner PAID for; the earner
    // may receive a different amount if web_reward_bonus_pct is set. The difference is
    // absorbed by the house margin, so the owner is never charged more than they agreed.
    const payout = surfaceReward(task.reward, device_id, appSettings);

    await dbc.query(
      `INSERT INTO completions (task_id, user_id, instagram_user_id, verify_method, verify_status, coins_awarded, next_recheck_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW() + INTERVAL '${cfg.RETENTION_FIRST_DELAY_HOURS} hours')`,
      [taskId, req.userId, task.doer_ig_id,
       verifyMethod, verifyMethod === 'api' ? 'verified' : 'pending', payout]
    );

    // Authoritative per-target guard, in the SAME transaction as the payout. If
    // the key already exists this inserts nothing, and the whole claim is rolled
    // back — so a second campaign on the same media cannot pay a second time,
    // even under a perfectly timed race.
    // A combo claims several keys. ALL of them must be new: if the user already
    // earned any single action this task contains, the whole claim is refused.
    // unnest + ON CONFLICT DO NOTHING inserts them in one statement, so the
    // count check below is exact even under a concurrent claim.
    const keys = earnedTargetKeys(task);
    const etIns = await dbc.query(
      `INSERT INTO earned_targets (user_id, target_key, task_id)
       SELECT $1, k, $3 FROM unnest($2::text[]) AS k
       ON CONFLICT DO NOTHING RETURNING target_key`,
      [req.userId, keys, taskId]
    );
    if (etIns.rows.length !== keys.length) {
      await dbc.query('ROLLBACK');
      return res.status(409).json({
        error: 'You have already earned coins for this account or post.',
        code: 'ALREADY_EARNED',
      });
    }

    await dbc.query(
      `UPDATE tasks SET remaining_slots = remaining_slots - 1,
              status = CASE WHEN remaining_slots - 1 <= 0 THEN 'completed' ELSE status END
       WHERE id = $1`,
      [taskId]
    );

    await dbc.query('UPDATE instagram_accounts SET coins = coins + $1 WHERE id = $2', [payout, req.userId]);
    await dbc.query(
      `INSERT INTO transactions (user_id, amount, type, description) VALUES ($1, $2, 'earned', $3)`,
      [req.userId, payout, `tx:task_completed|type:${task.task_type}|method:${verifyMethod}|surface:${isWebSurface(device_id) ? 'web' : 'app'}`]
    );

    await dbc.query('COMMIT');

    await antiCheat.stampTask(req.userId);
    if (device_id) await antiCheat.registerDevice(req.userId, device_id);

    const bal = await pool.query('SELECT coins FROM instagram_accounts WHERE id = $1', [req.userId]);

    res.json({
      verified: true,
      method: verifyMethod,
      degraded,
      coins_earned: payout,
      new_balance: bal.rows[0].coins,
      message: verifyMethod === 'api'
        ? `✅ Verified! +${payout} coins`
        : degraded
          ? `⚠️ Verification offline — coins awarded, may be checked later.`
          : `Coins awarded. Task may be spot-checked.`,
    });
  } catch (err) {
    await dbc.query('ROLLBACK');
    next(err);
  } finally {
    dbc.release();
  }
}

async function getPricing(req, res, next) {
  try {
    const appSettings = await settings.getSettings();
    const mU = appSettings.margin_unverified ?? appSettings.house_margin ?? 3;
    const mV = appSettings.margin_verified   ?? 4;
    // `verified: true` tells the client this task type is EXACTLY verified (the API
    // names the actor) and can be audited and clawed back. false means count-delta
    // only — the UI should not promise the buyer more than that.
    res.json({
      like_comment: { reward: appSettings.coins_like_comment, slot_cost: appSettings.coins_like_comment + mV, verified: true,  actions: ['like', 'comment'] },
      full:         { reward: appSettings.coins_full,         slot_cost: appSettings.coins_full         + mV, verified: true,  actions: ['follow', 'like', 'comment'] },
      comment:      { reward: appSettings.coins_comment,      slot_cost: appSettings.coins_comment      + mV, verified: true,  actions: ['comment'] },
      follow:       { reward: appSettings.coins_follow,       slot_cost: appSettings.coins_follow       + mU, verified: false, actions: ['follow'] },
      like:         { reward: appSettings.coins_like,         slot_cost: appSettings.coins_like         + mU, verified: false, actions: ['like'] },
      house_margin: mU,
      completion_delay_seconds: appSettings.completion_delay_seconds ?? 30,
      // Operational messages ride along with pricing so every client already fetching
      // it gets the banner without a second round trip.
      maintenance_message: appSettings.maintenance_message || '',
      announcement: appSettings.announcement_message
        ? {
            message: appSettings.announcement_message,
            link: appSettings.announcement_link || '',
            platform: appSettings.announcement_platform || 'both',
          }
        : null,
      disabled_task_types: appSettings.disabled_task_types || [],
    });
  } catch (err) { next(err); }
}

module.exports = { getAvailableTasks, getMyTasks, createTask, startTask, verifyTask, getPricing };
