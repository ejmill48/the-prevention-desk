# Edition Tab Build — Independent Finder Recheck — 2026-10-19

**Recheck of:** `hidden_files/Edition Tab Build - FI-I 2021-2024 - 2026-10-19.md`
(build commits `e4fd510` webapp · `9cf854f` static+app · `d134c2d` record),
against the scope facts in `hidden_files/Exam 66 2024 Delta Audit -
2026-10-19.md` (`a732cad`). The finder did not build any of this.
**Method:** two isolated mirror copies (HEAD `d134c2d` and base `a732cad`),
era-correct tooling from each tree's `hidden_files/build-tooling/`, paths
relocated into the sandboxes; the main tree was never built in or written to.
**Overall verdict: CONFIRMED-WITH-NOTES** — every functional claim group
confirms; two record-precision notes and two declared verification limits
below. No S1/S2 refutation. One record sentence (N-3 "verbatim") is refuted
as written; the shipped N-3 copy itself is confirmed in substance.

---

## 1. The tab on all three surfaces — CONFIRMED

- **Default 2021 everywhere:** static `fi1.html` renders the 2021 posture
  with no JS (2021 status line in markup, 2024 panel `hidden`); app
  `PDEdition.DEFAULT = "2021"`; webapp `editionFor` falls back to
  `DEFAULT_EDITION = "2021"` for unset.
- **Persistence:** localStorage key `pd_edition_fi1` on static (inline
  script), app (`PDEdition`, with in-memory fallback, junk refused via the
  editions list), and webapp (`editionStorageKey("fi1")` = the same key).
  Profile persistence via `/api/member/editions` — proven end-to-end by the
  battery on my run (§6): POST→GET round-trips both directions, A-5 disk
  read of the stored profile, export carries the map.
- **Signup carry, incl. the mount-sync net:** `lib/auth.tsx` reads
  `localExamEditions()` at signup — Supabase mode passes the picks as
  `exam_editions` auth metadata (0011 trigger coerces them onto the
  profile); dev mode writes them into the dev profile and mirrors them
  through the member API once the session cookie exists. `loadSession`'s
  backfill fills editions **only when the profile declares none**
  (verified in `lib/auth.supabase.ts`), so stale metadata cannot clobber a
  later tab change. EditionTab's mount effect is the second net: a local
  pick the profile lacks is carried UP on mount; a failed save heals the
  same way; a 401 leaves the local pick standing.
- **2024 tab:** carried bank under the 2024 header line WITH the Delta
  Brief rendered in place and the standing notice **character-exact** —
  scripted comparison of the notice string against the build spec on all
  four surface sources (static fi1, app demo.html, app.js `NOTICE_2024`,
  webapp `EDITION_2024_NOTICE`): exact match, exactly once each, no
  near-variant (hyphen/dash) forms anywhere. Brief numbers match the
  audit: 48 of 50 verified identical · 2 citation updates (§1010.2.9 →
  §1010.2.8 · §304.3 reorganization with the honest "pin being confirmed"
  wording) · named 2024-new areas (§915/§1103.9 CO · §320 · §322 · §510
  ERCES · §§912.5.1–.4 FDC signs).
- **2021 tab = the desk unchanged:** the committed `fi1.html` diff vs
  `a732cad` contains exactly the three intended changes (tab section ·
  N-1 card · N-3 note), and the **baked** visitor fi1 diff vs the
  `a732cad` bake is 8 lines — the same three changes, nothing else.

## 2. Naming fixes — CONFIRMED-WITH-NOTES

- **N-1 CONFIRMED:** FI-I names the 2021 editions on the static cert page
  ("Checked against the **2021 editions**… verified against the 2021 IFC
  and 2021 IBC… See *which code year to book*") and in the webapp
  `inspector2021` AccuracyProof variant (same drafted text, `#edition-tab`
  link, §113.2 evidence line kept). Verbatim-as-drafted (link adaptation
  only). FI-II keeps the generic card in both codebases, and the webapp
  products page keeps the generic card — both deliberate per the record
  and confirmed in code (the component comment states the reason: naming
  one desk's editions on shared surfaces would misname the others).
  Census: no FI-I surface carries the generic "current edition" sentence;
  it survives only on non-FI-I/shared surfaces (fi2, ff1/ff2, emt,
  products, one-pager), exactly the record's described scope.
- **N-2 CONFIRMED:** the drafted sentence ("Built on the 2021 IFC, the
  2021 IBC, and IFSTA Fire Inspection and Code Enforcement, 9th edition —
  the references for the 2021 code-year Exam 66.") appears on `buy_gen.py`
  for exactly `fi1-guide` / `fi1-system` / `fi1-system-upgrade`, on
  webapp `lib/products.ts` via an `editionNote` appended for
  `cert === "fi1"` only (guide, system, upgrade blurbs), and on the app
  `ladder-fi1` blurb in `data.js`. Verbatim in all three. Baked buy.html
  carries the sentence exactly 3 times (my recount).
- **N-3 SUBSTANCE CONFIRMED · RECORD WORDING REFUTED (S4, record
  precision):** the booking disclosure is present on static fi1 and on
  webapp `BookExam` (FI-I note), links to `#edition-tab`, and reads
  identically on both: "One thing to know before you book: Exam 66 is
  listed in two code years — 2021 and 2024 — and they are different exams.
  The Desk teaches the 2021 code year. If your sitting is the 2024 exam,
  set your edition at the top of this page — the 2024 tab shows exactly
  what carries over and what is new." It satisfies the finding in full
  (two code years disclosed · Desk teaches 2021 · 2024 sitters routed).
  **However**, the build record says this is "the audit's drafted
  disclosure verbatim" and that N-1…N-3 were "applied as drafted." The
  audit's drafted N-3 (delta audit §3) is a different sentence: "Exam 66
  is listed in the Catalog in two code years — 2021 and 2024 — and you
  choose when you book. Everything at this desk teaches the 2021 code
  year (2021 IFC / 2021 IBC). If your jurisdiction or employer expects
  the 2024 exam, book that year in the Catalog — and know this prep is
  keyed to 2021." The shipped text is a rewrite (it routes to the tab,
  where the Delta Brief lives — arguably the stronger form), but it is
  not the drafted text, and the record's "verbatim / as drafted" claim
  does not hold for N-3. N-1 and N-2 *are* verbatim-as-drafted. No
  customer-facing harm; the correction owed is to the record's wording.

## 3. Migration 0011 — CONFIRMED (static + logic trace; live re-run not re-executed)

- **Additive + idempotent by construction:** `ADD COLUMN IF NOT EXISTS
  exam_editions jsonb NOT NULL DEFAULT '{}'::jsonb` + `CREATE OR REPLACE
  FUNCTION handle_new_user` — a second (or third) application is a no-op
  success, matching the "applied cleanly twice" claim's mechanism.
- **Trigger coercion traced against the claimed test vector:** metadata
  `{fi1:"2024", fi2:"2024", bogus:"2024", emt:"1999"}` through the SQL's
  WHERE (key in the known slug list · value via `#>> '{}'` in
  ('2021','2024')) yields exactly `{"fi1":"2024","fi2":"2024"}` — bogus
  key dropped on the slug list, "1999" dropped on the year list — the
  claimed rehearsal outcome is precisely what this SQL produces.
  `display_name`/`target_certs` behavior is 0003's, unchanged. On the
  id-conflict path, editions fill **only when the stored map is still
  empty** (verified in the function body).
- **Deletion cascade:** 0001 wires `profiles.id → auth.users(id) ON
  DELETE CASCADE`; the column lives on `profiles`, so a deleted account
  takes its declared editions with it and 0011 needs no cascade of its
  own — as claimed.
- **Declared limit:** the live dev-project rehearsal was NOT re-executed
  from this lane. The Supabase connector helper exposes GET only (SQL
  runs are POST, documented "untested" in the connector doc), and no
  local PostgreSQL exists on this VM. Management API GET confirms both
  projects ACTIVE_HEALTHY. The sitting checklist carries the addendum
  (run order 0007 → 0008 → 0009 → 0010 → **0011**, after 0010) — verified
  present in `files/Launch Sitting Checklist.md`.

## 4. Gating fence — CONFIRMED

Every reader of `examEditions` / `exam_editions` in the webapp is one of:
`EditionTab.tsx` (the tab) · `app/api/member/editions/route.ts` (identity
from `getServerAccess` only) · `lib/memberdata.ts` /
`lib/memberdata.server.ts` (fence + seam + the member's own export) ·
`lib/store.ts` / `lib/store.server.ts` (profile storage) ·
`lib/auth.tsx` / `lib/auth.supabase.ts` (signup carry + backfill) ·
`lib/types.ts` (the type). **Zero** references in `lib/entitlements*`,
`app/api/grade`, checkout, or webhook paths — `entitlements.server.ts`
contains no "exam" reference at all. Edition-helper consumers are the
same closed set. The battery independently proves the fence over HTTP on
my run: signed-out 401s write nothing; {fi2, 2024}, {fi1, "1999"},
{emt, "2024"} all → 400 with nothing written; cross-member isolation
holds. A 2024 declaration changes study-target naming only — no access
decision anywhere reads it. The tab is a study-target control, never a
paywall: CONFIRMED by construction and by probe.

## 5. Keeper digest split — CONFIRMED (re-run by the finder)

- **Synthetic 4-profile store** (fi1→2021, fi1→2024, unset, empty map):
  the editions section printed "declared 2021: 1 · declared 2024: 1 ·
  unset (2021 posture): 2 · Declared-2024 share among declarers: 50%"
  — the claimed proof, reproduced exactly.
- **Real dev store** (the copy's `.devdb.json` snapshot): "FI-I
  profiles: 1260 — declared 2021: 0 · declared 2024: 0 · unset: 1260" —
  the claimed honest pre-launch state, reproduced exactly.
- **Production mode** prints the SQL; the printed query matches the
  record's quoted query (same `coalesce(nullif(exam_editions ->> 'fi1',
  ''), '(unset)')` grouping over `public.profiles`). The ≥15%
  declared-2024 build trigger prints beside it.

## 6. Invariants re-derived by the finder — CONFIRMED

- **Full pipeline BUILD OK in the isolated HEAD copy** (generators →
  qa.py "ALL CHECKS PASSED" → app tests → bake → baked guard incl. the
  new edition census → ZIPs). The base copy's pipeline also ran BUILD
  OK (needed for §6's comparison).
- **App suite 135/135** — counted in my own pipeline run ("135 passed,
  0 failed, 135 total"); the +5 are the 3 shared edition checks + 2
  structural checks, present in `checks.js` / `run-tests.mjs` as the
  record describes, including the character-exact `NOTICE_2024` guard.
- **Webapp build + lint green** in my copy (both exit 0); exactly one
  route file added (route/page file count 60 → 61; `/api/member/editions`
  present in the built route table — the record's "77 → 78" is the same
  +1 under Next's expanded counting).
- **profile-library audit 76/76** and **edition-tab audit 50/50** — both
  run by the finder against the fresh build, exit 0.
- **Baked census, my direct recount:** every tier's fi1 = tab 1 ·
  notice 1 · N-1 1 · N-3 1 · brief 1; every tier's fi2 = tab 0 ·
  notice 0; visitor buy = N-2 ×3; app demo = tab 1 · notice 1 · brief 1.
  Matches the record's recount line for line.
- **fi2 / ff1 / emt bakes byte-identical to `a732cad`'s:** CONFIRMED by
  full regeneration on both sides — md5-identical in all three tiers
  (visitor/member/plus × fi2/ff1/emt = 9/9). The complete views-tree
  diff is confined to fi1.html ×3, buy.html ×3, app
  app.js/checks.js/data.js/demo.html, and app/vault.enc.json (the
  encryption of the changed app sources) — nothing else moved.
- **Codie text untouched — invariant CONFIRMED, absolute values
  NOTED:** the same extraction applied to base and head yields identical
  md5s on the static fi1 (my window: `d8abe1ec…` both) and on the webapp
  cert page's Codie context (`958fb896…` both; the git diff hunks never
  touch the review section on either surface). The title+body stream
  measures **1,317 characters**, matching Hunt #3's independent figure.
  The record's absolute md5s (`e26d4896…` static, `8296589d…` webapp)
  did not reproduce under five extraction windows tried — an
  extraction-window difference in the record's bookkeeping, noted for
  precision; the claim the numbers exist to prove (identical before and
  after this build) holds under every window.

## 7. The two filed contradictions — adjudicated

1. **N-1 component-structure note (build record §6.1): ACCEPTABLE.**
   Verified: at `a732cad` the webapp `AccuracyProof` is the simpler card
   (status + headline + one evidence line — the §113.2 line); it carries
   no FI-II "second bank" paragraph, so the delta audit's component
   description was imprecise. The finding's substance — the generic
   "current edition" sentence printing on the FI-I card while two Exam
   66 editions are live — was exactly as audited and is cured. Record
   precision only; no delta fact is affected.
2. **Cross-device last-device-wins (build record §6.2): ACCEPTABLE** as
   a designed, disclosed v1 tradeoff. Verified in `EditionTab.tsx`'s
   mount sync: a device pick that differs from the profile is carried
   up (that is what heals failed saves and confirmation-pending
   signups). Two devices with different picks will trade the profile
   value as each mounts the desk — bounded to a study-target label:
   per §4 no access, price, or entitlement reads the value, and the
   record names both the symptom to watch (a noisy Keeper split) and
   the tightening (server-wins + explicit device override). Not a
   launch blocker; the filing is the correct disposition.

## Verdict table

| Claim group | Verdict |
|---|---|
| Tab: surfaces, default, persistence, signup carry, 2024 brief + notice char-exact, 2021 unchanged | **CONFIRMED** |
| N-1 (FI-I only; FI-II/products generic deliberate) | **CONFIRMED** |
| N-2 (buy_gen + products.ts + app ladder) | **CONFIRMED** |
| N-3 (disclosure present, links tab) | **CONFIRMED in substance** — record's "verbatim / as drafted" claim **REFUTED** (S4 record precision) |
| Migration 0011 (additive, idempotent, coercion, cascade) | **CONFIRMED** statically + by trace; live dev re-run not re-executed (tooling limit, declared) |
| Gating fence (no access path reads editions) | **CONFIRMED** |
| Keeper digest split (synthetic + dev-store proofs) | **CONFIRMED** (re-run) |
| Invariants (pipeline, 135/135, webapp build+lint, 76/76, 50/50, bakes identical) | **CONFIRMED** (all re-derived) |
| Codie untouched | **CONFIRMED** as an invariant; record's absolute md5s not reproduced (noted) |
| Contradiction 1 (N-1 component note) | **ACCEPTABLE** |
| Contradiction 2 (last-device-wins) | **ACCEPTABLE** |

*Finder recheck prepared Oct 19, 2026, entirely inside isolated mirrors
of the tree; no main-tree file was built, written, or committed by this
pass.*
