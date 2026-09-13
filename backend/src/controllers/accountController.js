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

    if (acc.handle_verified) {
      if (String(acc.username).toLowerCase() === handle) {
        return res.json({ handle, bound: true });
      }
      return res.status(409).json({
        error: `This InstaBooster account is linked to @${acc.username}. Switch Instagram to that account.`,
        code: 'HANDLE_MISMATCH',
        handle: acc.username,
      });
    }

    try {
      await pool.query(
        `UPDATE instagram_accounts
            SET username = $1, handle_verified = TRUE, handle_verified_at = NOW()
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
    return res.json({ handle, bound: true });
  } catch (err) { next(err); }
}

module.exports = { getMyPosts, disconnect, bindHandle };
