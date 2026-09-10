# InstaGrowth

**Canonical project memory lives in the Obsidian vault, not in this repo:**

## `D:\obsidian vault\mine\InstaGrowth`

Before doing anything in this codebase, read, in order:
1. `InstaGrowth/00 START HERE.md`
2. `InstaGrowth/Project/Current State.md`
3. `InstaGrowth/Tasks/Open Issues.md`

Before touching coins / verification / anti-cheat, also read
`InstaGrowth/Reference/Anti-Cheat & Farming Defenses.md` and
`InstaGrowth/Reference/Verification — Plan A & B.md` (mandatory).

Every fix has a verify check in `InstaGrowth/Fixes/Fixes — Index.md`; run
`InstaGrowth/Fixes/Regression Checklist.md` to confirm nothing regressed.

## Rules
- **Update the vault** when anything changes — it is the single source of truth. Do not
  start a competing memory file in this repo. `PROJECT_STATE.md` and `PROJECT_MAP.md` are
  now just stubs pointing at the vault.
- **Never edit repo files through a bash/Linux mount** (stale-mount risk) — use Read/Write/Edit
  tools only. Bash is fine for git/npm/read-only inspection.

## Quick facts
- Backend: Node/Express + Postgres (Neon), deploys to Railway from GitHub `bilsidk/insta` (branch `main`). Live: `https://insta-production-91be.up.railway.app`.
- Mobile: React Native 0.85, `D:\insta\mobile`, package `com.instagrowth`.
- No web surface. No payments rail wired.
