# Implementation Report 149 — Remaining-surface enterKeyHint sequencing cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `8e34710`
(Increment 148, journey 1003/0) verified first-hand before any edit.
Class from Inc148 §5 filed remainder ("remaining text-input surfaces
outside the Inc146–148 census (background packet, gift, flag-question,
miss-journal entry, calculators and other capture/tool faces) filed
for their own census pass"), verified first-hand before curing.
Local-only; no push/merge/deploy. Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416 objectives / 12 lessons
/ 0 tree bodies — three grains, never collapsed), pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, Kids Corner entangled filed not executed, seating/bank-of-record
untouched.

## 1. Audit — verified first

Estate-wide census of tracked `.tsx`/`.jsx` under `webapp/` (excluding
`webapp/data/`), text-like inputs (text/email/search/tel/url/password/
number/typeless-helper) without `enterKeyHint`
(`inc149-logs/census-before.txt`): **47 sites**. Four are excluded on
stated grounds and remain unhinted: 2 honeypot spam traps
(`name="website" tabIndex={-1}`, SprintWaitlistForm/TabMapCapture —
never keyboard-reached, a hint would be inert) and 2 fenced Kids
surfaces (kids-consent email, kids certificate name — Kids Corner
entangled, filed not executed). The remaining **43 sites across 20
files** carried no hint, so mobile keyboards showed a generic return
key instead of the sequencing action Enter performs.

## 2. Cure — keyboard action matches field sequence

Attribute-only, 43 attribute sites across 20 files, no copy/logic
change:

- Text helpers (2): background-packet and run-room `text()` helpers
  `"next"`, omitted (`undefined`) for date/month types — same idiom
  as Inc147 practice-application/resume.
- Multi-field captures/tools `"next"` (further fields follow):
  interview anchors role/setting/timeframe (3), gift name/email (2),
  flag-question sourceRef, miss-journal topic/pairA/pairB (3),
  radio-report unit/address (2), reviewer section 9 fields,
  shift-recovery when/move (2), sleep-routine 3, support-plan
  name/reach (2), word-games single-char cells (auto-advance).
- Single-field submit/check `"go"` (submit or Enter-handler follows):
  collection rename, new-collection title, flag-question note,
  inspection-game citation (Enter already runs `cite()`),
  miss-journal fix, reading-smoke code, reviewer noteBody,
  teen display name.
- Live-compute numeric `"done"` (result computes on input, no
  submit): calculators occ/ext/spr area (3), clear-path fit value,
  the-call clock minutes.

Journey pins J-enterkey-rest (+7, none weakened). One prior pin
(J-media-input-types.4) updated to the cured markup — same explicit
`type="text"` assertion, not weakened. Census after
(`inc149-logs/census-after.txt`): unhinted text-like inputs
**47 → 4**, exactly the 2 honeypots + 2 fenced Kids sites. The
Inc146–149 enterKeyHint census is now closed estate-wide outside
those stated exclusions.

## 3. Verification (logs in `inc149-logs/`)

| Check | Result |
|---|---|
| Journey battery | **1010/0** (+7 J-enterkey-rest; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 PASS |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc148 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0** (2 pre-existing warnings on untouched run-room lines) |
| ESLint whole-estate | **112 problems**, same count as Inc148 |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak / gate posture | **NOT RUN — ports 3120/3121 occupied by another lane, not killed; retry owed** (Inc141 cleared both at `3f882e7`) |

**No content bytes changed**: `git status` clean under
`webapp/data/`. **Browser/real-device/screen-reader NOT
TESTED** (source, harness, build, HTTP-probe evidence only).
Slappy2 acceptance owed Inc11–149.

Files changed (20 component/page files + journey harness + this
report). `inc149-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc149 landed locally (isolated tree, no push/merge/deploy):
remaining-surface enterKeyHint sequencing cure — 43 sites/20 files
(background/run-room helpers next date/month omitted, gift/flag/
miss-journal/calculators and other capture/tool faces; census
47→4, remainder 2 honeypots + 2 fenced Kids), journey 1010/0, data
unchanged; tsc 0, changed ESLint exit 0 (2 pre-existing warnings),
whole ESLint 112 same as Inc148, build 558/558 config restored,
smoke 19/0, prerender 17/0, leak/gate NOT RUN ports 3120/3121
occupied retry owed. Browser/device/screen-reader NOT TESTED;
Slappy2 owed Inc11–149."

## 5. Filed, not cured

EnterKeyHint census closed outside stated exclusions (2 honeypots,
2 fenced Kids inputs). Inc148 §5 remainder otherwise carried:
iframe sandbox tokens filed (scripted same-origin players, needs
design pass); autoplay-without-muted and div onClick
verified-stale classes carried as filed. Kids Corner move/root,
F2/F3, seating/bank-of-record, pricing, R-02, plate E1–E9:
policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · pricing DEFERRED · untracked items preserved
unstaged · no push/merge/deploy; HEAD local-only.
