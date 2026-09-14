require('./loadEnv')();
const pool = require('./db/pool');

const SCHEMA = `
-- Drop old schema (safe: DB was wiped)
DROP TABLE IF EXISTS completions CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS device_accounts CASCADE;
DROP TABLE IF EXISTS tasks CASCADE;
DROP TABLE IF EXISTS instagram_accounts CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS app_settings CASCADE;
DROP TABLE IF EXISTS account_history CASCADE;

CREATE TABLE IF NOT EXISTS account_history (
  instagram_user_id VARCHAR(255) PRIMARY KEY,
  bonus_granted     BOOLEAN DEFAULT FALSE,
  was_banned        BOOLEAN DEFAULT FALSE,
  ban_reason        TEXT,
  updated_at        TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS instagram_accounts (
  id SERIAL PRIMARY KEY,
  instagram_user_id VARCHAR(255) UNIQUE NOT NULL,
  username VARCHAR(255) NOT NULL,
  account_type VARCHAR(50),
  profile_pic_url TEXT,
  access_token TEXT,
  refresh_token TEXT,
  token_expiry TIMESTAMP,
  coins INTEGER DEFAULT 0,
  role VARCHAR(20) DEFAULT 'user',
  is_premium BOOLEAN DEFAULT FALSE,
  is_banned BOOLEAN DEFAULT FALSE,
  ban_reason TEXT,
  last_task_at TIMESTAMP,
  device_id VARCHAR(255),
  reclaim_count INTEGER DEFAULT 0,
  trust_score INTEGER DEFAULT 100,
  banned_at TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tasks (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES instagram_accounts(id) ON DELETE CASCADE,
  account_id INTEGER REFERENCES instagram_accounts(id) ON DELETE CASCADE,
  task_type VARCHAR(50) NOT NULL,
  target_instagram_user_id VARCHAR(255),
  instagram_media_id VARCHAR(255),
  instagram_media_thumbnail TEXT,
  instagram_media_permalink TEXT,
  instagram_media_caption TEXT,
  reward INTEGER NOT NULL,
  slot_cost INTEGER NOT NULL DEFAULT 0,
  remaining_slots INTEGER NOT NULL,
  total_slots INTEGER NOT NULL,
  status VARCHAR(20) DEFAULT 'active',
  owner_tier INTEGER DEFAULT 3,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS completions (
  id SERIAL PRIMARY KEY,
  task_id INTEGER REFERENCES tasks(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES instagram_accounts(id) ON DELETE CASCADE,
  instagram_user_id VARCHAR(255),
  verify_method VARCHAR(20) DEFAULT 'api',
  verify_status VARCHAR(20) DEFAULT 'verified',
  coins_awarded INTEGER DEFAULT 0,
  last_audit_at TIMESTAMP,
  audit_count INTEGER DEFAULT 0,
  verified_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(task_id, user_id)
);

CREATE TABLE IF NOT EXISTS transactions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES instagram_accounts(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  type VARCHAR(50) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS device_accounts (
  id SERIAL PRIMARY KEY,
  device_id VARCHAR(255) NOT NULL,
  user_id INTEGER REFERENCES instagram_accounts(id) ON DELETE CASCADE,
  UNIQUE(device_id, user_id)
);

CREATE TABLE IF NOT EXISTS task_starts (
  task_id        INTEGER REFERENCES tasks(id) ON DELETE CASCADE,
  user_id        INTEGER REFERENCES instagram_accounts(id) ON DELETE CASCADE,
  baseline_count INTEGER,
  started_at     TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (task_id, user_id)
);

CREATE TABLE IF NOT EXISTS app_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  api_mode VARCHAR(20) DEFAULT 'live',
  degraded_reason TEXT,
  settings JSONB DEFAULT '{}',
  updated_at TIMESTAMP DEFAULT NOW()
);

INSERT INTO app_settings (id, api_mode, settings)
VALUES (1, 'live', '{}')
ON CONFLICT (id) DO NOTHING;

CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_user ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_created ON tasks(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_completions_task ON completions(task_id);
CREATE INDEX IF NOT EXISTS idx_completions_user ON completions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_instagram_accounts_ig_user ON instagram_accounts(instagram_user_id);
CREATE INDEX IF NOT EXISTS idx_device_accounts_device ON device_accounts(device_id);
CREATE INDEX IF NOT EXISTS idx_task_starts_user ON task_starts(user_id);
CREATE INDEX IF NOT EXISTS idx_completions_task_verified ON completions(task_id, verified_at);
`;

// Non-destructive migration for existing deployments
const ADDITIVE = `
CREATE TABLE IF NOT EXISTS account_history (
  instagram_user_id VARCHAR(255) PRIMARY KEY,
  bonus_granted     BOOLEAN DEFAULT FALSE,
  was_banned        BOOLEAN DEFAULT FALSE,
  ban_reason        TEXT,
  updated_at        TIMESTAMP DEFAULT NOW()
);

ALTER TABLE instagram_accounts ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;

CREATE TABLE IF NOT EXISTS task_starts (
  task_id        INTEGER REFERENCES tasks(id) ON DELETE CASCADE,
  user_id        INTEGER REFERENCES instagram_accounts(id) ON DELETE CASCADE,
  baseline_count INTEGER,
  started_at     TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (task_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_task_starts_user ON task_starts(user_id);
-- verifyTask counts api completions since a timestamp on the hot path
CREATE INDEX IF NOT EXISTS idx_completions_task_verified ON completions(task_id, verified_at);

-- ─── Per-target show-once (2026-09-11, extended 2026-09-12) ────────────────
-- UNIQUE(task_id,user_id) on completions only stops the same TASK twice. Two
-- campaigns on the same media are ordinary, so without this a user is paid twice
-- for one action. This table was created by hand in production; defining it here
-- means a fresh deploy gets it too.
CREATE TABLE IF NOT EXISTS earned_targets (
  user_id    BIGINT NOT NULL,
  target_key TEXT   NOT NULL,
  task_id    BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, target_key)
);
CREATE INDEX IF NOT EXISTS idx_earned_targets_user ON earned_targets(user_id);

-- Combos claim EVERY action they contain. Mapping like_comment/full to a single
-- comment key left the LIKE inside them unclaimed, so a user could take the
-- standalone like task AND the combo on the same media and be paid twice for one
-- like. Real, not theoretical: user 1 held completions for both a comment task
-- and a like_comment task on media 18132977557632239. The incentive pointed the
-- wrong way too: like_comment pays 14 against the standalone like's 3.
--
-- Backfills the keys those completions should have claimed. Idempotent.
INSERT INTO earned_targets (user_id, target_key, task_id)
SELECT c.user_id, 'like:' || COALESCE(t.instagram_media_id, ''), c.task_id
  FROM completions c JOIN tasks t ON t.id = c.task_id
 WHERE t.task_type IN ('like_comment', 'full')
ON CONFLICT DO NOTHING;

INSERT INTO earned_targets (user_id, target_key, task_id)
SELECT c.user_id, 'comment:' || COALESCE(t.instagram_media_id, ''), c.task_id
  FROM completions c JOIN tasks t ON t.id = c.task_id
 WHERE t.task_type IN ('like_comment', 'full')
ON CONFLICT DO NOTHING;

INSERT INTO earned_targets (user_id, target_key, task_id)
SELECT c.user_id, 'follow:' || t.user_id::text, c.task_id
  FROM completions c JOIN tasks t ON t.id = c.task_id
 WHERE t.task_type = 'full'
ON CONFLICT DO NOTHING;

-- ─── Email/password auth (2026-09-12) ───────────────────────────────────────
-- Instagram OAuth only ever worked for TESTERS: both requested scopes sit at
-- Standard access, and Advanced Access needs a business portfolio this Meta
-- account is barred from creating. A production app therefore CANNOT use it.
--
-- These columns are added ALONGSIDE the OAuth ones rather than replacing them.
-- instagram_user_id stays NOT NULL and keeps its unique index: it is referenced
-- by account_history (ban-evasion memory) and is the identity key everywhere.
-- For a password account it holds a generated local id instead of a Meta one.
-- Nothing is dropped, so existing OAuth accounts keep working unchanged.
ALTER TABLE instagram_accounts ADD COLUMN IF NOT EXISTS email VARCHAR(255);
ALTER TABLE instagram_accounts ADD COLUMN IF NOT EXISTS password_hash TEXT;
ALTER TABLE instagram_accounts ADD COLUMN IF NOT EXISTS auth_provider VARCHAR(20) DEFAULT 'instagram';
-- The handle the user TYPED. Unverified until ownership is proven, which is why
-- it is separate from username (which, for OAuth accounts, came from Meta and
-- was therefore trustworthy).
ALTER TABLE instagram_accounts ADD COLUMN IF NOT EXISTS handle_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE instagram_accounts ADD COLUMN IF NOT EXISTS handle_verified_at TIMESTAMP;

-- Case-insensitive unique email. Partial, so the many existing OAuth rows with a
-- NULL email do not collide with each other (in Postgres NULL != NULL for unique
-- purposes, but being explicit here documents the intent and keeps the index small).
-- ─── Retention re-check (2026-09-14) ────────────────────────────────────────
-- A follow/like/comment that was paid can be UNDONE later (unfollow, unlike,
-- delete). The audit could only re-check API-verified comments; everything now
-- goes through the WebView, so nothing was re-checked. These columns drive an
-- opportunistic re-check: when the user opens the app, a hidden WebView loads
-- their recent targets and reports whether the action is still in place.
--
--   retention_state:  'ok' (default) | 'gone' (confirmed undone) | 'unreadable'
--   retention_streak: consecutive 'gone' reads. A single flaky read must not
--                     reclaim, so a reclaim needs RETENTION_GONE_STREAK in a row.
--   next_recheck_at:  when this completion becomes eligible again (spreads load,
--                     and a freshly paid action is not re-checked instantly).
ALTER TABLE completions ADD COLUMN IF NOT EXISTS retention_state VARCHAR(12) DEFAULT 'ok';
ALTER TABLE completions ADD COLUMN IF NOT EXISTS retention_streak INTEGER DEFAULT 0;
ALTER TABLE completions ADD COLUMN IF NOT EXISTS next_recheck_at TIMESTAMPTZ;
ALTER TABLE completions ADD COLUMN IF NOT EXISTS reclaimed_at TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS idx_completions_recheck
  ON completions(user_id, next_recheck_at) WHERE verify_status = 'verified';

-- ─── Follow targets (2026-09-14) ────────────────────────────────────────────
-- The accounts an owner can grow with a FOLLOW campaign. The first is their own
-- bound handle (added on first bind); "+ Add account" registers more, so an
-- owner can run growth for pages other than their own. A typed handle is
-- accepted as-is — the owner spends their own coins, so a wrong handle is their
-- loss, matching the paste-a-URL model for like/comment.
CREATE TABLE IF NOT EXISTS follow_targets (
  id         SERIAL PRIMARY KEY,
  account_id INTEGER NOT NULL REFERENCES instagram_accounts(id) ON DELETE CASCADE,
  handle     VARCHAR(30) NOT NULL,
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (account_id, handle)
);
CREATE INDEX IF NOT EXISTS idx_follow_targets_account ON follow_targets(account_id);

-- A follow campaign can point at a chosen target handle rather than the owner's
-- own. NULL keeps the old behaviour (target = owner). Stored on the task so the
-- feed can build the follow URL from it.
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS target_handle VARCHAR(30);

-- ─── One device, one Instagram handle (2026-09-13) ──────────────────────────
-- hw_bound: this account has signed in with a HARDWARE id, i.e. it is the phone
-- app. Such an account must present a WebView receipt to be paid, whatever
-- surface a later request CLAIMS — otherwise a phone account could send a web_
-- device id at verify time purely to fall back to honour.
ALTER TABLE instagram_accounts ADD COLUMN IF NOT EXISTS hw_bound BOOLEAN DEFAULT FALSE;

-- One Instagram handle belongs to at most ONE verified account. Partial, so the
-- placeholder user_xxxx names of unbound accounts never collide, and the OAuth
-- accounts (whose usernames came from Meta, handle_verified false) are untouched.
-- Observed need: one app account acted as both benaoun.bilel and bils.test.
CREATE UNIQUE INDEX IF NOT EXISTS idx_accounts_verified_handle
  ON instagram_accounts (LOWER(username)) WHERE handle_verified = TRUE;

CREATE UNIQUE INDEX IF NOT EXISTS idx_accounts_email_lower
  ON instagram_accounts (LOWER(email)) WHERE email IS NOT NULL;
`;

// Idempotent additive migration — safe to call on every server boot.
async function runAdditiveMigration() {
  await pool.query(ADDITIVE);
}

async function migrate() {
  try {
    // Full schema first (creates base tables on an empty DB), then additive.
    // Order matters: the additive block references instagram_accounts etc., so on a
    // brand-new/empty DB the schema must exist before additive runs.
    if (process.argv.includes('--full')) {
      await pool.query(SCHEMA);
      console.log('[Migrate] Full schema applied');
    }
    await runAdditiveMigration();
    console.log('[Migrate] Additive migration applied');
    process.exit(0);
  } catch (err) {
    console.error('[Migrate] Error:', err.message);
    process.exit(1);
  }
}

module.exports = { runAdditiveMigration };

// Only run the CLI flow when executed directly (node src/migrate.js),
// not when required by the server for boot-time migration.
if (require.main === module) migrate();
