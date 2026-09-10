-- Referral system — ported from SubsShare (services/referralService.js).
--
-- Structure only, per the decision on 2026-09-07: InstaGrowth has no purchases yet,
-- and SubsShare's live model pays a PERCENTAGE OF WHAT THE REFEREE SPENDS. The flat
-- signup bonus it used before was retired precisely because it paid for a fabricated
-- account's mere existence — free money to anyone with spare Instagram accounts.
--
-- So nothing is minted here. The plumbing (codes, links, pending referrals, guards,
-- clawback) is live; the payout function is a no-op until a purchase flow exists.
-- See SubsShare/Reference/Referral System.

ALTER TABLE instagram_accounts ADD COLUMN IF NOT EXISTS referral_code VARCHAR(12);
ALTER TABLE instagram_accounts ADD COLUMN IF NOT EXISTS referred_by INTEGER
  REFERENCES instagram_accounts(id) ON DELETE SET NULL;

-- Partial unique index: many rows legitimately have NULL (code is generated lazily,
-- on first view of the referral screen), and a plain UNIQUE would allow only one.
CREATE UNIQUE INDEX IF NOT EXISTS idx_accounts_referral_code
  ON instagram_accounts (referral_code) WHERE referral_code IS NOT NULL;

CREATE TABLE IF NOT EXISTS referrals (
  -- referee_id is the PRIMARY KEY: a user can be referred exactly once, ever.
  -- This is the constraint that makes "claim a referral, get banned, re-signup,
  -- claim again" impossible without also defeating account_history.
  referee_id    INTEGER PRIMARY KEY REFERENCES instagram_accounts(id) ON DELETE CASCADE,
  referrer_id   INTEGER NOT NULL    REFERENCES instagram_accounts(id) ON DELETE CASCADE,
  status        VARCHAR(20) NOT NULL DEFAULT 'pending',
  device_blocked BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
  rewarded_at   TIMESTAMP,
  CHECK (referee_id <> referrer_id),                       -- self-referral, at the DB level
  CHECK (status IN ('pending','rewarded','blocked','reversed'))
);

CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON referrals (referrer_id, status);
