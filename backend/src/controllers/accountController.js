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
    // Re-read the role so the app knows whether to show admin (a bound owner
    // handle just promoted it).
    const after = await pool.query('SELECT role FROM instagram_accounts WHERE id = $1', [req.userId]);
    return res.json({ handle, bound: true, role: after.rows[0]?.role || 'user' });
  } catch (err) { next(err); }
}

module.exports = { getMyPosts, disconnect, bindHandle };
