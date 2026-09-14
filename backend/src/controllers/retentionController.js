const retention = require('../services/retentionService');

/** GET /retention/due — a batch of the caller's completions to re-check. */
async function getDue(req, res, next) {
  try {
    const items = await retention.dueForUser(req.userId);
    res.json({ items });
  } catch (err) { next(err); }
}

/**
 * POST /retention/report — the client's re-check observations.
 * body: { results: [{ completion_id, state }] }  state: 'ok'|'gone'|'unreadable'
 */
async function report(req, res, next) {
  try {
    const results = Array.isArray(req.body && req.body.results) ? req.body.results : [];
    let reclaimed = 0, coins = 0;
    for (const r of results.slice(0, 20)) {
      const id = parseInt(r.completion_id, 10);
      const state = ['ok', 'gone', 'unreadable'].includes(r.state) ? r.state : null;
      if (!Number.isInteger(id) || !state) continue;
      const out = await retention.record(req.userId, id, state);
      if (out.reclaimed) { reclaimed += 1; coins += out.coins || 0; }
    }
    res.json({ ok: true, reclaimed, coins });
  } catch (err) { next(err); }
}

module.exports = { getDue, report };
