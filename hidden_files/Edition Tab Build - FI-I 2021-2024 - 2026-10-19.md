# Edition Tab Build — FI-I 2021/2024 — 2026-10-19

**Authority:** Eric's ruling, Oct 19, 2026 ~2:31 AM PDT: "Add a tab to them.
2021 edition and 2024 edition for what they are studying for."
**Sources of truth:** `hidden_files/Exam 66 2024 Delta Audit - 2026-10-19.md`
(`a732cad` — naming findings N-1/N-2/N-3 + the delta facts) ·
`hidden_files/ICC 2024 Exam Transition - Verification and Protocol -
2026-10-19.md` (`9a3fcee` — ET-3: surfaces name their edition; teach to the
exam the candidate will actually sit).
**Scope:** the launch desk, all three surfaces (static site, static app,
webapp). FI-I only — the fence held everywhere (see §5).

---

## 1. What shipped, per surface

### The tab itself
A visible edition control — **[ 2021 edition | 2024 edition ]** — on the
FI-I desk, under the heading "Which Exam 66 are you studying for?". The
member declares which Exam 66 code year they are studying for. Selection
**persists** (member profile + device-local), **defaults to 2021**, and:

- **2021 tab** = the desk exactly as it stands (full bank, fully taught).
  The tab's status line names it: "You're studying for the 2021 code-year
  Exam 66 — 2021 IFC · 2021 IBC · IFSTA Fire Inspection and Code Enforcement,
  9th edition. This is the full desk: the complete bank, fully taught."
- **2024 tab** = the SAME carried bank under a 2024 header ("You're studying
  for the 2024 code-year Exam 66 — 2024 IFC · 2024 IBC · IFSTA …, 9th
  edition.") WITH the **inaugural Delta Brief rendered in place** (EX-11's
  first subject): 48 of 50 items verified identical under the 2024 codes ·
  the 2 citation updates noted (panic hardware §1010.2.9 → §1010.2.8, rule
  unchanged · the dumpster item's §304.3 reorganized — 5-ft fact confirmed
  for 2024, exact subsection pin being confirmed against the 2024 text) ·
  the 2024-NEW material named (restructured CO program §915/§1103.9 ·
  battery storage §320 · micromobility §322 · §510 ERCES rewrite · FDC sign
  detail §§912.5.1–.4) · and the standing notice printed as part of the
  tab, verbatim on every surface:

  > "2024-specific study material lands in the first post-launch wave —
  > until then, this tab teaches the verified-identical core and names
  > what's coming."

  The 2024 tab never presents a complete 2024 bank and never serves the
  carried content silently — the brief + notice are inside the tab panel,
  not a footnote. **PLUS/member gating is unchanged** — the tab copy on
  every surface states it: "The tab is a study target, never a paywall —
  your access is the same on both." No entitlement code reads the edition.

### Static site (`files/site/fi1.html`, via `gen_certs.py`)
- Tab section (`id="edition-tab"`) directly under the hero/facts strip —
  hook-first placement. Renders in the 2021 posture with no JS; a small
  inline script restores the saved pick from `localStorage` key
  `pd_edition_fi1` and paints the 2024 panel. Ships identically in all
  three baked tiers (visitor/member/plus) — it is tier-neutral study copy.
- **N-1:** the FI-I accuracy card now opens "Checked against the **2021
  editions**." and prints the audit's drafted replacement (verified against
  the 2021 IFC and 2021 IBC; "See which code year to book" links to
  `#edition-tab`). The §113.2 evidence line is unchanged.
- **N-3:** the "Book your exam" note now opens with the audit's drafted
  disclosure verbatim: "One thing to know before you book: Exam 66 is
  listed in two code years — 2021 and 2024 — and they are different exams.
  The Desk teaches the 2021 code year. If your sitting is the 2024 exam,
  set your edition at the top of this page — the 2024 tab shows exactly
  what carries over and what is new." (the fine-print sentence follows).
  CORRECTION (finder recheck fa2b0a8): the shipped N-3 disclosure is a
  faithful REWRITE of the delta audit's drafted sentence, not the
  drafted text; substance confirmed, wording claim corrected.

### Static buy path (`files/site/buy.html`, via `buy_gen.py`)
- **N-2:** the drafted sentence appended to the `fi1-guide`, `fi1-system`,
  and `fi1-system-upgrade` blurbs: "Built on the 2021 IFC, the 2021 IBC,
  and IFSTA Fire Inspection and Code Enforcement, 9th edition — the
  references for the 2021 code-year Exam 66." (cards + detail both render
  the blurb, so the edition is named between cert page and sale).

### Static app (`files/app/`)
- `app.js`: new `PDEdition` state module — FI-I-scoped
  (`KEY "pd_edition_fi1"`, `DEFAULT "2021"`, editions `["2021","2024"]`,
  junk refused), holding the exact standing texts (`NOTICE_2024`,
  `LINE_2021`, `LINE_2024`). Storage: localStorage with an in-memory
  fallback (the same key the site + webapp read on this origin).
- `demo.html`: the tab block (`id="edition-tabs"`) sits directly under the
  diagnostic cert picker and shows **only when Fire Inspector I is the
  selected diagnostic** (`diagStart` hook, mirroring the Guardian note's
  show/hide line); the wiring paints from `PDEdition` and persists picks.
  Deep links (`demo.html?diag=fi1`, the library's FI-I sample door) land
  on the tab open.
- `data.js`: **N-2 parity** — the `ladder-fi1` product blurb (the app's
  FI-I purchase path) gains the same 2021-references sentence.
- Tests: +3 shared checks (state machine · exact texts · N-2 blurb) and
  +2 structural checks (tab present and wired on demo.html · tab present
  on NO other app page — the fence).

### Webapp (`webapp/`)
- `components/EditionTab.tsx` (new, client): the desk tab on `/cert/fi1`,
  placed directly under the exam-facts strip. State discipline: local
  pick paints first; signed-in, the profile value (GET
  `/api/member/editions`) reconciles — a local pick the profile lacks is
  carried UP (visitor pick surviving signup, incl. confirmation-pending
  accounts; a failed save heals on the next mount), otherwise the profile
  value wins and is mirrored back to local. Picks POST on change; a 401
  (signed out) leaves the local pick standing. The 2024 state renders the
  Delta Brief + notice in place.
- `components/AccuracyProof.tsx`: new `inspector2021` evidence variant —
  `evidenceForCert("fi1")` returns it; FI-II keeps `"inspector"` (generic
  card). The variant prints the N-1 drafted text with the
  `#edition-tab` link and keeps the §113.2 evidence line.
  `app/products/page.tsx` (multi-desk) keeps the generic card — N-1 was
  scoped to the FI-I cert page, and naming one desk's editions on a
  shared page would misname the others.
- `components/BookExam.tsx`: the FI-I note gains the N-3 disclosure
  (same drafted text, `#edition-tab` link), ahead of the fine-print line.
- `lib/products.ts`: **N-2 parity** — the FI-I Guide / Exam System /
  Guide-owner Upgrade blurbs gain the same drafted sentence (an
  `editionNote` appended for `cert === "fi1"` only).
- Persistence plumbing: `Profile.examEditions` (types.ts) · sanitizers +
  the fence in `lib/memberdata.ts` · server seam
  `getExamEditions`/`setExamEdition` in `lib/memberdata.server.ts`
  (service-role in production; the export payload carries the map too) ·
  `app/api/member/editions/route.ts` (GET/POST; 401 signed-out; 400 for
  anything unfenced) · all three stores (`lib/store.ts` DevLocalStore,
  `lib/store.server.ts` DevFileStore, `lib/auth.supabase.ts`) read/write
  the field with sanitize-on-read normalization.
- **Signup carry:** `lib/auth.tsx` reads the device picks
  (`localExamEditions()`) at signup and passes them through — Supabase
  mode: as `exam_editions` auth metadata (the 0011 trigger coerces them
  onto the profile row at creation; `loadSession`'s backfill fills them
  only when the profile declares nothing, so stale metadata can never
  clobber a later tab change); dev mode: into the dev profile directly,
  mirrored to the server store through the member API once the session
  cookie is set. The EditionTab's mount-sync is the second net for any
  path that misses both.

## 2. The migration — 0011 and its sitting note

`webapp/supabase/migrations/0011_exam_editions.sql` (additive only):
`profiles.exam_editions jsonb NOT NULL DEFAULT '{}'` + a comment, and
`handle_new_user` re-created from 0003 with a defensive `exam_editions`
coercion (only known cert slugs with a `"2021"`/`"2024"` value survive;
on the id-conflict path editions fill only when the stored map is empty).
Unset = 2021 posture in effect — no backfill, pre-0011 rows read as
all-2021. Deletion needs nothing new: the column lives on `profiles`,
which already cascades from `auth.users` and is purged by the
account-deletion path.

**Sitting note (also recorded in `files/Launch Sitting Checklist.md`):**
0011 was drafted and rehearsed on the **DEV project only** — production
untouched. The sitting run order is now **0007 → 0008 → 0009 → 0010 →
0011** (0011 joins AFTER 0010).

**Dev rehearsal evidence** (Management API SQL endpoint, dev project
`imautqjkwvabsmsvovqa`, Oct 19, 2026):
- Applied cleanly **twice** (idempotent: `ADD COLUMN IF NOT EXISTS` +
  `CREATE OR REPLACE FUNCTION`).
- Column verified: `exam_editions · jsonb · NOT NULL · default '{}'::jsonb`.
- Trigger round-trip: a scratch auth user with metadata editions
  `{fi1:"2024", fi2:"2024", bogus:"2024", emt:"1999"}` produced a profile
  carrying exactly `{"fi1":"2024","fi2":"2024"}` — the bogus key and the
  unlisted year were dropped by the SQL coercion; `display_name` +
  `target_certs` behaved exactly as 0003 wrote them. (The SQL layer
  enforces shape — known slug + listed year. The stricter fence, which
  certs may carry an edition at all, lives in the app layer:
  `EDITIONS_BY_CERT` admits FI-I only, and every app write path passes
  through it.)
- Read/write round-trip on the real column: update → `{"fi1":"2021"}` →
  read back identical.
- Deletion cascade: deleting the scratch auth user removed its profile
  (count 0); dev user/profile counts after cleanup equal the counts
  before (1/1 — pre-existing dev rows untouched).

## 3. The Keeper-digest hook

`webapp/scripts/learning-loop-digest.mjs` gained a fourth input — the
**declared-edition split**, the booking-split instrument this tab exists
to produce:

- **Production mode:** prints the SQL —
  `select coalesce(nullif(exam_editions ->> 'fi1',''), '(unset)'), count(*)
  from public.profiles group by 1` — with the trigger printed beside it.
- **Dev mode:** rolls the split up from the dev store's profiles
  (declared 2021 · declared 2024 · unset) and prints the declared-2024
  share among declarers.
- **Build trigger for the 2024 variant bank: ≥15% declared-2024 among
  FI-I declarers in a month** (the audit's sizing stands behind it: 38
  carried + 12 new items, ≈13–15 SME hours, ≈35 Eric-pass minutes). The
  digest reports; the trigger files the proposal — nothing auto-builds.
- Proof: against a synthetic 4-profile store the section printed
  "declared 2021: 1 · declared 2024: 1 · unset: 2 · share 50%"; against
  the real dev store (1,260 profiles) it printed all-unset — the honest
  pre-launch state.

## 4. Proofs

- **Full pipeline BUILD OK** (`build_all.py`, solo run): generators →
  qa.py → app tests → bake → baked guard (168 pages · 147 aria-live,
  floor 132) → ZIPs. `qa.py --baked` now includes an **edition census**:
  every tier's fi1.html must contain the tab, both buttons, the Delta
  Brief, the standing notice, the N-1 headline, and the N-3 disclosure;
  every tier's fi2.html must contain **none** of the tab/notice; the app
  bake's demo.html must carry the tab; visitor buy.html must carry the
  N-2 sentence. Direct recount after the build: visitor/member/plus
  fi1 = tab 1 · notice 1 · N-1 1 · N-3 1; fi2 = 0/0 in every tier; app
  demo = tab 1 · notice 1 · brief 1; buy = N-2 present.
- **App suite 135/135** (was 130; +5 new: 3 shared checks + 2 structural).
  The printed-fact guard pattern (FC-01 lineage) is applied to the tab:
  `PDEdition.NOTICE_2024` is asserted character-exact against the
  standing notice text.
- **Webapp build + lint green** (`next build` compiled; eslint clean —
  one `set-state-in-effect` finding in the first cut of EditionTab was
  fixed by moving the sync into the codebase's async-effect pattern).
  Route count 77 → 78 (`/api/member/editions`).
- **Solo battery at standing counts:** profile-library audit **76/76**
  (the profile/member surface this build extends — no regressions).
- **New battery `webapp/scripts/edition-tab-audit.mjs`: 50/50** — unit
  fence/sanitizer proofs (17) + HTTP end-to-end (33): signed-out 401s ·
  POST→GET round-trips both directions · A-5 disk read of the stored
  profile · export carries the map · the fence over HTTP (FI-II 2024,
  unlisted year, EMT, missing fields → 400, nothing written) · cross-member
  isolation · `/cert/fi1` rendered HTML carries tab + N-1 + N-3 + N-2
  blurb, `/cert/fi2` carries none · the built client bundle carries the
  Delta Brief + notice verbatim (the 2024 panel is client state; the
  bundle is its baked view). Batteries ran solo, one at a time, on
  pid-derived ports with isolated stores.
- **Migration rehearsed on dev** — §2 above (up ×2, trigger coercion,
  profile read/write round-trip, deletion cascade, counts restored).
  Production untouched.
- **Codie text untouched:** identical extraction md5s before and after
  this build — static fi1 `e26d48966b01f8c4d2bc3b4db6195e8a` (regenerated
  page), webapp cert page `8296589d06dd7db66e697a950bc6b5e9`. The
  generated fi1.html diff vs HEAD contains exactly the three intended
  changes (tab added · accuracy sentence swapped · booking note
  extended); fi2/ff1/emt pages regenerated byte-identical.
  NOTE (finder recheck): before/after IDENTITY of the Codie stream
  confirmed under every extraction window tried + the 1,317-char stream
  reproduced; the absolute md5 values above are extraction-window
  dependent and did not reproduce under the finder's windows — the
  identity, not the absolute value, is the control's substance; the
  sweep's Codie control-disposition item owns the permanent fix.
- **Generators synced:** `gen_certs.py`, `buy_gen.py`, `qa.py` edited in
  `~/workspace/tmp-build/` and copied to `hidden_files/build-tooling/`,
  cmp-verified identical.

## 5. Fences held

- **FI-II got NO tab** — no markup, no notice, no edition in any baked
  tier or webapp render (qa census + battery assertions). Its 2024
  listing stays UNVERIFIED under ET-1. No other desk got a tab; the
  pattern ships only where two exam editions are verified live.
- **No price or copy changes** beyond the tab and the audit's drafted
  N-1/N-2/N-3 texts (applied as drafted; the only adaptations were
  surface mechanics — the drafted sentences' link targets point at
  `#edition-tab`, and N-2 rides the webapp/app purchase paths in the
  same words).
- **Gating unchanged:** no entitlement, PLUS, or access code reads the
  edition — verified by construction (the only readers are EditionTab,
  the member API, the export, and the digest).

## 6. Found en route (filed, not fixed)

1. **The audit's N-1 described the webapp AccuracyProof as carrying an
   FI-II "second bank" paragraph; the shipped component doesn't** — the
   real component is the simpler card (status + headline + one evidence
   line). The finding's substance (generic "current edition" sentence on
   the FI-I card) was exactly as audited, and the fix was applied to the
   real structure. Record-precision only; nothing about the audit's
   delta facts is affected.
2. **Cross-device edition sync is last-device-wins by design in v1:**
   the device pick is treated as the member's freshest intent on mount
   (it heals failed saves and confirmation-pending signups). Two devices
   with different picks will trade the profile value back and forth as
   each mounts the desk. Acceptable for a study-target toggle; if the
   Keeper split ever looks noisy, the tightening is a server-wins rule
   with an explicit "this device" override — a small follow-up, not a
   launch blocker.
3. **Nothing found that contradicts the delta audit's facts.** The
   Delta Brief prints the audit's numbers as audited (48/50 · 2
   citation updates · the named 2024-new areas); fi1-030's pin carries
   the brief's honest wording ("being confirmed against the 2024
   text") exactly as the audit instructed.

## 7. Chain status

CHAIN STATUS: build (e4fd510 · 9cf854f · d134c2d) → finder recheck
CONFIRMED-WITH-NOTES (fa2b0a8) → record corrections landed [this
commit]. The one verification not re-executed by the finder (live 0011
re-apply on dev — tooling limit: connector GET-only, no local
PostgreSQL) stands on the builder's dev rehearsal evidence; the sitting
runs 0011 on production under the hard gate regardless.

---

## ADDENDUM — Codie control disposition (Full-Team Sweep SW-3 / S1-3, executed by the Sweep Fix Pass, Oct 19, 2026)

The note above deferred the permanent fix to the sweep's control-disposition item. It lands here.

**Disposition: the copy is INTACT; the control was mis-defined.** No placement was edited. Raw-md5 identity across renders was never an attainable control — JSX nesting depth alone changes the bytes (the webapp cert page), and extraction-window choice changes the value again (the finder's windows vs. the builder's, above). A control that cannot pass honestly on untouched copy gets redefined, not chased.

**The control, as redefined — NORMALIZED-STREAM identity.** For each placement, extract the span from `An Exceptional Study Resource` through `passed her ICC Fire Inspector I exam`, strip HTML tags, decode entities, collapse every whitespace run to a single space, and trim. The control passes when every placement's normalized stream is identical to the registered stream:

- **Normalized-stream md5 (all five placements, identical):** `f66da59339fce3b8f224a93332e7908c` · **1,473 characters · 221 words** (under the extraction stated above; Hunt #3's extraction produced the same identity at 1,317 characters under its own windowing — identity is the substance, the count is extraction-defined and is therefore registered WITH its extraction).
- **Per-placement raw-span md5s (registered so drift is visible, not gated on):** static index `f07c8b8324000f1e9fa7dd8c336a8fb4` · static fi1 `f07c8b8324000f1e9fa7dd8c336a8fb4` · app index `f07c8b8324000f1e9fa7dd8c336a8fb4` · webapp home `6b1481d297a8e3bbd4e060c12176668b` · webapp cert page `07537aa121667a96371ffe4d542120b4` (differs from the others by whitespace only — one extra JSX nesting level; tag-stripped text and word stream identical).
- **Attribution + permission line** (`— Codie Harrington, preview tester`) is exact in all five placements and is part of the controlled text.

Any future pass touching a Codie placement re-runs this census and reports the normalized-stream md5 against the registered value. A raw-md5 mismatch alone is not a finding; a normalized-stream mismatch is.


---

## AMENDMENT TO THE CODIE CONTROL — RC-3 (appended Oct 19, 2026, RC cure pass; addendum above unedited)

The finder recheck (`hidden_files/Full-Team Sweep - Fix Pass Finder Recheck - 2026-10-19.md`, item 10) filed **RC-3 (S4, control reproducibility)**: the extraction rule as printed in the addendum above (span → tag-strip → entity-decode → whitespace-collapse → trim) does **not** reproduce its own registered md5. Under the rule literally as printed, the normalized stream computes `9f228cc9…` on all five placements (the streams are mutually identical — identity itself is confirmed). The registered value `f66da59339fce3b8f224a93332e7908c` reproduces exactly, on all five placements, only when the extraction **additionally folds the curly apostrophe (U+2019 `’` → ASCII `'`)**.

**The rule is therefore amended, effective with this note:** the normalized-stream extraction is — extract the span → strip HTML tags → decode entities → **fold U+2019 (’) to '** → collapse every whitespace run to a single space → trim. Under the amended rule the registered control stands: md5 `f66da59339fce3b8f224a93332e7908c` · 1,473 characters · 221 words, identical on all five placements.

**Known false-alarm signature:** a future pass that computes `9f228cc9…` has run the pre-amendment rule (no apostrophe fold) — that value alone is NOT a finding and must not be raised as a Codie drift alarm. A mismatch under the amended rule remains a finding, exactly as the addendum prescribes.
