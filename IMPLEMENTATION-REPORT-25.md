# Implementation Report — Increment 25: secret scan + dependency audit cures

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `a05bcf0` (Increment 24,
verified first-hand before building). Local commit only — no push, no
merge, no deploy. Authority: Eric Miller, Dec 23, 2026, "Dont stop
working all day" + "Make sure we use resources when needed" (Batch 22
item 2). Free tools, no account, $0 spend, installed into scratch
`~/workspace/batch22-item2-tools/` (outside the tree; nothing added to
`webapp/package.json` except the dependency cures below): **Gitleaks
8.30.0** (official GitHub release binary) and **OSV-Scanner 2.2.4**
(Google, official GitHub release binary). Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152, pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, original-pool gate closed (`rulingReference` null, untouched),
no content bytes changed. **No secret value appears in this report or
the logs** — findings are file/line/rule only, scanner run with
`--redact`.

## 1. Secret scan (Gitleaks 8.30.0, default ruleset, `--redact`)

Scope: full git history of the isolated branch (28 commits, ~33.01 MB
scanned) plus a directory scan of the tracked files at HEAD (1,616
tracked files via `git archive`, ~32.57 MB). Both scans returned the
same 6 findings, all rule `generic-api-key`, all introduced in commit
`4db8adedcd`:

| File | Line | Classification |
|---|---|---|
| `webapp/components/SleepRoutineTool.tsx` | 18 | `STORAGE_KEY` localStorage key name — false positive |
| `webapp/components/StressReflectionTool.tsx` | 18 | `STORAGE_KEY` localStorage key name — false positive |
| `webapp/components/kids/SpotHazardGame.tsx` | 37 | `STORE_KEY` localStorage key name — false positive |
| `webapp/lib/collections.ts` | 43 | `COLLECTIONS_SEEN_KEY` localStorage key name — false positive |
| `webapp/lib/retention.ts` | 48 | `QOTD_STREAK_KEY` localStorage key name — false positive |
| `webapp/scripts/device-store-drift.mjs` | 229 | device-store registry key name in a drift test — false positive |

Classification was by masked line context (quoted values masked before
inspection); the flagged strings are browser storage key names, not
credentials. **Zero real-looking credentials found** in tracked files
or history. Supporting checks: no tracked `.env`/credential/`.pem`/
`.key`/`id_rsa` files; a high-confidence pattern sweep over tracked
files (private-key headers, `sk-ant-`, `sk-proj-`, AWS `AKIA…`,
`ghp_…`, Slack `xox…`) returned no files. Nothing to rotate, revoke,
or delete; no `.gitleaksignore` added (allowlisting storage-key names
is optional housekeeping, filed not done, so the scan stays strict).
Redacted JSON: `inc25-logs/gitleaks-git-redacted.json`.

## 2. Dependency audit

`npm audit` in `webapp/` is **blocked in this environment**: the npm
audit endpoint returned `403 Forbidden … policy_denied` through the
proxy (registry reads work; the audit POST does not). Equivalent run
instead: **OSV-Scanner 2.2.4** against `webapp/package-lock.json`
(OSV database, GHSA records). Before cures: **408 packages, 14
vulnerability records — 1 critical, 2 high, 11 moderate** across 5
packages:

| Package | Version | Severity | Direct? | Fixed in |
|---|---|---|---|---|
| cross-spawn | 7.0.6 | 1 critical + 2 high (GHSA-ghv9-86vm-4v8m, -m6qr-m48x-3xhh, -w3gc-668g-rf8f) | transitive, dev (via eslint) | 7.1.1 |
| next | 16.4.2 | 7 moderate (GHSA-7qx7-33qx-rqx2, -f3mh-rxg3-f5g2, -mfr8-8qww-v76h, -pc58-hwjq-p385, -rhh4-g77r-r9qj, -vc7v-qv4w-wrv8, -vvgp-ww4w-46vf) | **direct, prod** | 16.4.5 |
| minimatch | 10.2.6 | 2 moderate (GHSA-c859-jr93-m5j4, -g3hv-75wg-m249) | transitive, dev (via @typescript-eslint/typescript-estree) | 11.0.8 |
| semver | 6.3.1 + 7.8.5 (×3) | 2 moderate records (GHSA-rfgr-cjwv-66j6) | transitive; 6.3.1 dev, 7.8.5 dev ×2 + prod under sharp | 6.3.2 / 7.8.6 |

Comparison with the Inc12 CI report from another lane (1 critical +
10 moderate): same critical (cross-spawn class), moderate count
differs (11 here) and this scan also surfaces 2 high — different
database (OSV vs npm advisory), different tree state; not assumed
identical, reported as measured.

## 3. Cures (all in-range / patch-level, no breaking change)

- `next` 16.4.2 → **16.4.5** and `eslint-config-next` 16.4.2 →
  **16.4.5** (exact pins preserved, patch bump).
- `cross-spawn` 7.0.6 → **7.1.2** (`npm update`, inside eslint's
  `^7.0.6` range).
- `semver` 6.3.1 → **6.3.2**, 7.8.5 → **7.8.6** (all copies, in-range).
- `typescript-eslint` family 8.71.2 → **8.77.0** (`npm update`,
  inside eslint-config-next's `^8.56.0` range), which moves its
  `minimatch` 10.2.6 → **11.0.22** without an override.
- Incidental in-range patch: `fastq` 1.20.3 → 1.20.5.
- Lockfile diff vs baseline: 33 entries changed, all listed above
  (next family ×12 incl. SWC platform packages). No other package
  moved. `npm audit fix` was **not** run.
- One aborted install mid-cure (network ECONNRESET) damaged
  `node_modules/next` only; tracked files were untouched, the partial
  directory was moved to scratch (not deleted) and the install
  completed cleanly on retry. `node_modules` is regenerable build
  state, not custody.
- **After cures: OSV-Scanner 0 vulnerability records / 409 packages**
  (`inc25-logs/osv-before.json`, `osv-after.json`).
- Journey battery gained 4 `J-security-audit` assertions pinning the
  cured versions in `package.json`/lockfile so a regression fails the
  battery.

## 4. Verification (logs in `inc25-logs/`, 17 files)

- Journey battery **395/0** (391 + 4 J-security-audit, none weakened).
- Build exit 0, **558 pages** (boundary check BOUNDARIES HOLD, 188
  accounted, on next 16.4.5). Canonical route check ALL CHECKS
  PASSED, census 152/152 · practice-state 65/0 · Delivery Guard 33/0
  · miss-journal 46/0 · engines 48/48 · ingestion gate 18/0/0 ·
  unified gate battery 15/0 · leak probe NO LEAKS · tsc 0 ·
  ESLint 0/0 on the touched file
  (`scripts/journey-academies-harness.mjs`).
- **Filed, not hidden:** a full-tree ESLint run (`app components
  lib`, new typescript-eslint 8.77) reports 102 problems (58 errors,
  44 warnings; react-hooks/set-state-in-effect 38, no-unused-vars 23,
  refs 8, no-img-element 7, purity 6, …) on source this increment did
  not touch. Prior increments linted touched files only (0/0), so
  there is no like-for-like baseline in-tree; the findings are
  pre-existing surface, not introduced by the version bumps (no
  source changed), and are filed for a future lint-debt increment —
  not cured here, not claimed clean.
- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical before/after:
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (the Increment 19–24 pin, unchanged).
- Gate-posture probe and served smoke were not re-run this increment
  (no served-face or gate code touched; dependency patch only) —
  labeled NOT RUN rather than implied.
- **Real-device/browser/screen-reader NOT TESTED.** Independent
  acceptance (Slappy2) still owed for Increments 12–25. `npm audit`
  itself NOT RUN (endpoint 403, above) — OSV is the audit of record
  for this increment.

Files changed: `webapp/package.json`, `webapp/package-lock.json`,
`webapp/scripts/journey-academies-harness.mjs` (J-security-audit),
this report, `inc25-logs/` (17 logs). Tooling stayed in scratch
outside the tree.

## 5. Holds

SME 0/152 · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced · FO1 recovered set
untouched · original-pool gate closed (`rulingReference` null,
untouched) · pricing DEFERRED, nothing re-priced · untracked tree
items (`SLAPPY2-ACCEPTANCE/`, `inc11-logs/`,
`incoming/increment-12-inc03r2-bank/`) preserved unstaged · no
push/merge/deploy; this tree's HEAD is local-only.
