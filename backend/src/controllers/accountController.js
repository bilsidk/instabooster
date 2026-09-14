const pool = require('../db/pool');
const instagram = require('../services/instagramService');

async function getMyPosts(req, res, next) {
  try {
    const token = await instagram.getValidToken(req.userId);
    if (!token) return res.status(400).json({ error: 'Instagram token expired. Reconnect.' });

    const acc = await pool.query(
      'SELECT instagram_user_id FROM instagram_accounts WHERE id = $1',
      [req.userId]
    );
    if (!acc.rows.length) return res.status(400).json({ error: 'No Instagram account connected' });

    const posts = await instagram.fetchUserPosts(acc.rows[0].instagram_user_id, token);
    res.json({ posts });
  } catch (err) { next(err); }
}

async function disconnect(req, res, next) {
  try {
    await pool.query(
      "UPDATE instagram_accounts SET access_token = NULL, refresh_token = NULL WHERE id = $1",
      [req.userId]
    );
    await pool.query(
      "UPDATE tasks SET status = 'paused' WHERE user_id = $1 AND status = 'active'",
      [req.userId]
    );
    res.json({ ok: true });
  } catch (err) { next(err); }
}

/**
 * Bind the Instagram handle the WebView reports as logged in.
 * POST /accounts/handle { username }
 *
 * WHY
 * Without this, one app account acted as several Instagram accounts — observed:
 * benaoun.bilel and then bils.test under the same app account, each able to earn.
 * The first handle an account uses becomes ITS handle, permanently, and a handle
 * can belong to only one account.
 *
 * The username comes from the logged-in Instagram page, so being signed in there
 * IS the ownership proof — no bio code, no caption code. It is still a CLIENT
 * report and a modified app could lie, which is why verifyTask also checks every
 * receipt against the bound handle rather than trusting this call alone.
 *
 * Responses:
 *   200 { handle, bound: true }                 bound now, or already this handle
 *   409 { code: 'HANDLE_MISMATCH', handle }     account is bound to a different one
 *   409 { code: 'HANDLE_TAKEN' }                another account already owns it
 */
const HANDLE_RE = /^[a-z0-9._]{1,30}$/;

async function bindHandle(req, res, next) {
  try {
    const raw = req.body && req.body.username;
    const handle = typeof raw === 'string' ? raw.trim().toLowerCase().replace(/^@/, '') : '';
    if (!HANDLE_RE.test(handle)) {
      return res.status(400).json({ error: 'Invalid Instagram username', code: 'BAD_HANDLE' });
    }

    const me = await pool.query(
      'SELECT id, username, handle_verified FROM instagram_accounts WHERE id = $1', [req.userId]);
    if (!me.rows.length) return res.status(404).json({ error: 'Account not found' });
    const acc = me.rows[0];

    const ownerHandlesEarly = String(process.env.OWNER_HANDLES || '')
      .split(',').map((h) => h.trim().toLowerCase().replace(/^@/, '')).filter(Boolean);

    if (acc.handle_verified) {
      if (String(acc.username).toLowerCase() === handle) {
        // Already bound to this handle. Still ensure owner status is applied —
        // OWNER_HANDLES may have been set after the account first bound.
        if (ownerHandlesEarly.includes(handle)) {
          await pool.query("UPDATE instagram_accounts SET role = 'owner' WHERE id = $1 AND role <> 'owner'", [req.userId]);
        }
        const r = await pool.query('SELECT role FROM instagram_accounts WHERE id = $1', [req.userId]);
        return res.json({ handle, bound: true, role: r.rows[0]?.role || 'user' });
      }
      return res.status(409).json({
        error: `This InstaBooster account is linked to @${acc.username}. Switch Instagram to that account.`,
        code: 'HANDLE_MISMATCH',
        handle: acc.username,
      });
    }

    // If this handle is the configured owner handle, promote the account to
    // owner in the same write. This is how a PASSWORDLESS device account becomes
    // owner: the old OWNER_INSTAGRAM_ID bootstrap keys on a Meta id, which a
    // device account never has. Binding the owner's Instagram handle in the
    // WebView — proven by being signed in as it — is the equivalent proof.
    const ownerHandles = String(process.env.OWNER_HANDLES || '')
      .split(',').map((h) => h.trim().toLowerCase().replace(/^@/, '')).filter(Boolean);
    const isOwner = ownerHandles.includes(handle);

    try {
      await pool.query(
        `UPDATE instagram_accounts
            SET username = $1, handle_verified = TRUE, handle_verified_at = NOW()
                ${isOwner ? ", role = 'owner'" : ''}
          WHERE id = $2 AND handle_verified IS NOT TRUE`,
        [handle, req.userId]);
    } catch (err) {
      // idx_accounts_verified_handle: another account already owns this handle.
      if (err.code === '23505') {
        return res.status(409).json({
          error: `@${handle} is already linked to another InstaBooster account.`,
          code: 'HANDLE_TAKEN',
        });
      }
      throw err;
    }
    // Seed the follow-target list with this handle as the default, so a follow
    // campaign can grow the owner's own account with no extra step.
    await pool.query(
      `INSERT INTO follow_targets (account_id, handle, is_default)
       VALUES ($1, $2, TRUE) ON CONFLICT (account_id, handle) DO NOTHING`,
      [req.userId, handle]);

    // Re-read the role so the app knows whether to show admin (a bound owner
    // handle just promoted it).
    const after = await pool.query('SELECT role FROM instagram_accounts WHERE id = $1', [req.userId]);
    return res.json({ handle, bound: true, role: after.rows[0]?.role || 'user' });
  } catch (err) { next(err); }
}

/**
 * Follow-target list: the accounts an owner can grow with a follow campaign.
 * The first (their bound handle) is the default; more can be added.
 */
const TARGET_HANDLE_RE = /^[a-z0-9._]{1,30}$/;

async function listTargets(req, res, next) {
  try {
    const r = await pool.query(
      'SELECT id, handle, is_default FROM follow_targets WHERE account_id = $1 ORDER BY is_default DESC, created_at ASC',
      [req.userId]);
    res.json({ targets: r.rows });
  } catch (err) { next(err); }
}

async function addTarget(req, res, next) {
  try {
    const raw = req.body && req.body.handle;
    const handle = typeof raw === 'string'
      ? raw.trim().toLowerCase().replace(/^@/, '').replace(/instagram\.com\//i, '')
      : '';
    if (!TARGET_HANDLE_RE.test(handle)) {
      return res.status(400).json({ error: 'Enter a valid Instagram username.', code: 'BAD_HANDLE' });
    }
    // A soft cap keeps one account from registering thousands of handles.
    const count = await pool.query('SELECT COUNT(*) n FROM follow_targets WHERE account_id = $1', [req.userId]);
    if (parseInt(count.rows[0].n, 10) >= 20) {
      return res.status(400).json({ error: 'You can add up to 20 accounts.', code: 'TARGET_LIMIT' });
    }
    const r = await pool.query(
      `INSERT INTO follow_targets (account_id, handle) VALUES ($1, $2)
       ON CONFLICT (account_id, handle) DO NOTHING
       RETURNING id, handle, is_default`,
      [req.userId, handle]);
    // Already present is fine — return the existing row.
    const row = r.rows[0] || (await pool.query(
      'SELECT id, handle, is_default FROM follow_targets WHERE account_id = $1 AND handle = $2',
      [req.userId, handle])).rows[0];
    res.json({ target: row });
  } catch (err) { next(err); }
}

async function removeTarget(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    // The default (the owner's own bound handle) cannot be removed.
    const r = await pool.query(
      'DELETE FROM follow_targets WHERE id = $1 AND account_id = $2 AND is_default IS NOT TRUE RETURNING id',
      [id, req.userId]);
    if (!r.rows.length) return res.status(400).json({ error: 'Cannot remove that account.', code: 'CANNOT_REMOVE' });
    res.json({ removed: id });
  } catch (err) { next(err); }
}

module.exports = { getMyPosts, disconnect, bindHandle, listTargets, addTarget, removeTarget };
