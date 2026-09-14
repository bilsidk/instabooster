module.exports = {
  OWNER_EMAIL: (process.env.OWNER_EMAIL || '').toLowerCase(),

  // NOTE: rewards/slot costs are NOT defined here — they live in app_settings (DB),
  // editable from the admin panel, and are read via settingsService.getSettings().

  TIER: { OWNER: 1, PREMIUM: 2, USER: 3 },

  MIN_SECONDS_BETWEEN_TASKS: 20,
  MAX_TASKS_PER_HOUR: 40,
  MAX_ACCOUNTS_PER_DEVICE: 3,
  RECLAIMS_BEFORE_BAN: 3,
  TRUST_FLOOR_BAN: 25,
  TRUST_PENALTY: 15,

  // ── Retention re-check ──────────────────────────────────────────────────
  // Consecutive 'gone' reads before a completion is reclaimed. >1 so a single
  // flaky/rate-limited read never takes coins from an honest user.
  RETENTION_GONE_STREAK: 2,
  // A freshly paid action is not re-checked for this long (let it settle) and is
  // then eligible on a rolling basis.
  RETENTION_FIRST_DELAY_HOURS: 6,
  RETENTION_INTERVAL_HOURS: 24,
  // How many of a user's completions to hand back for re-check per app-open, so
  // one session never has to load dozens of pages.
  RETENTION_BATCH: 5,
  // Only these types are re-checkable by loading state. A comment's presence is
  // readable; a like/follow state is readable. All three qualify.
  RETENTION_TYPES: ['follow', 'like', 'comment', 'like_comment', 'full'],
};
