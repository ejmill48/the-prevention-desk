# Implementation Report — Increment 26: lint-debt cure (mechanical subset)

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `98a24ec` (Increment 25,
verified first-hand before building). Local commit only — no push, no
merge, no deploy, no sends, no spend. Authority: Eric Miller, Dec 23,
2026 11:54 PST, "Yes — proceed with the Inc25 package and Inc26 lint
cure despite the warning" (Batch 24 item 2). Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152, pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, original-pool gate closed (`rulingReference` null, untouched),
no content bytes changed, ESLint config **not** weakened.

## 1. Reproduction (first-hand)

`npx eslint app components lib -f json` at baseline HEAD reproduces
Inc25's filed count **exactly: 102 problems (58 errors, 44 warnings)
in 56 files** (`inc26-logs/eslint-before.json` +
`eslint-before-summary.txt`):

| Rule | Sev | Before | After | Disposition |
|---|---|---|---|---|
| react-hooks/set-state-in-effect | error | 38 | 38 | filed |
| @typescript-eslint/no-unused-vars | warn | 23 | 0 | **cured** |
| react-hooks/refs | error | 8 | 8 | filed |
| @next/next/no-img-element | warn | 7 | 7 | filed |
| (unused eslint-disable directive) | warn | 6 | 0 | **cured** |
| react-hooks/purity | error | 6 | 6 | filed |
| react/no-unescaped-entities | error | 5 | 0 | **cured** |
| react-hooks/exhaustive-deps | warn | 4 | 4 | filed |
| @next/next/no-location-assign-relative-destination | warn | 3 | 3 | filed |
| @next/next/no-html-link-for-pages | error | 1 | 1 | filed |
| jsx-a11y/role-supports-aria-props | warn | 1 | 1 | filed |
| **Total** | | **102** (58E/44W) | **68** (53E/15W) | 34 cured, 68 filed |

No new problems introduced; every remaining problem is a pre-existing
one from the before list (`inc26-logs/eslint-after.json` +
`eslint-after-summary.txt`, 40 files).

## 2. Cured — mechanical, no behavior change (34)

- **23 unused vars.** 5 unused imports removed (`ProfileDoorLink` ×4
  cert pages, `ProfilePhoto` + now-orphaned `memberLabel` on
  `app/profile/page.tsx`). 4 dead pure computations removed
  (`label`/`plusEnt`/`initials` on profile; `editionNote` in
  `lib/products.ts` — see filed copy question §3). 14 intentional
  patterns preserved byte-for-byte in effect: rest-omission
  destructures (`_owner`/`_path`/`_ok` in store/member-files/
  recordings/bureau-admin — removing the names would leak
  userId/storagePath/ok into returned entries) and the two fence-locus
  signatures (`isSystemMembershipFenced(cert)`,
  `isCfiSaleFenced(product)`) now carry an explicit `void` use with a
  comment, instead of weakening the rule config with an ignore
  pattern.
- **6 unused eslint-disable directives** removed; where the directive
  carried rationale (cadet emblem, Hallway cover, CertCover masters)
  the rationale stays as a plain comment.
- **5 unescaped entities** cured with `&apos;` (rendered text
  identical) in `app/cert/[slug]/page.tsx` ×3 and
  `components/AccuracyProof.tsx` ×2.
- Journey battery gained 4 `J-lint-debt` assertions pinning the cures
  (imports stay removed, directives stay removed, entities cured,
  void patterns + holds intact).

Files changed (19): the 18 source files above plus
`webapp/scripts/journey-academies-harness.mjs`. Diff: 53 insertions,
31 deletions. `webapp/eslint.config.mjs` untouched.

## 3. Filed, not cured — needs a design/behavior ruling (68)

- **react-hooks/set-state-in-effect ×38, refs ×8, purity ×6**
  (React Compiler rules; GuidedBreathingTool, QuizEngine, kids/*
  games, profile/inbox/get-hired, tools that read localStorage/Date
  on mount): curing means restructuring state/effect timing
  (lazy initializers change SSR/hydration behavior; moving ref reads
  out of render changes animation/timer behavior). Each needs a
  per-component behavior decision + browser verification, not a
  mechanical pass. Full file/line list in
  `inc26-logs/eslint-after-summary.txt`.
- **@next/next/no-img-element ×7** (`app/page.tsx` track-band
  photos): converting to `next/image` changes loading/layout/LCP
  behavior and needs sizes/quality decisions (Inc23 already filed
  brand-image 404s + performance mass).
- **react-hooks/exhaustive-deps ×4** (QuizEngine ×3, PhotoIdDeck):
  adding `exam`/round deps changes callback/effect identity timing in
  the practice engine — behavior ruling + journey verification.
- **no-location-assign-relative-destination ×3** (get-hired):
  `window.location.href` full reloads vs router navigation is a
  behavior choice (state reset semantics).
- **no-html-link-for-pages ×1** (`app/global-error.tsx`): plain
  anchor full-reload from the global error boundary is plausibly
  intentional recovery behavior; converting to `<Link>` changes it.
- **jsx-a11y/role-supports-aria-props ×1**
  (`app/start-here/kids-corner` pending card): `aria-disabled` is
  unsupported on `article`; cure requires choosing the pending card's
  semantics (role/label), an a11y design decision.
- **Copy question surfaced by a cure:** `lib/products.ts` computed a
  2021-edition `editionNote` (N-2, Exam 66 delta audit) that nothing
  appended, while `editionNote2024` is appended in three places. The
  dead var is removed (current served copy unchanged); whether the
  2021 note should be wired into the FI-I purchase path is Eric's
  copy ruling. Same shape on profile (`label`/`initials`/`plusEnt`
  computed, never rendered) — removed, current face unchanged; if a
  member-label/initials element was intended, that is a design item.

## 4. Verification (logs in `inc26-logs/`, 18 files)

- Journey battery **399/0** (395 + 4 J-lint-debt, none weakened).
- Build exit 0, **558 pages** (boundary check BOUNDARIES HOLD, 188
  accounted). Canonical route check ALL CHECKS PASSED, census 152/152
  · practice-state 65/0 · Delivery Guard 33/0 · miss-journal 46/0 ·
  engines 48/48 · ingestion gate 18/0/0 · unified gate battery 15/0 ·
  leak probe **NO LEAKS** · gate posture ALL POSTURES AS SPECIFIED ·
  served smoke 19/0 · tsc 0 · ESLint on touched harness 0/0;
  full-tree ESLint 102 → 68 as tabled above (exit 1 remains, on the
  filed set only).
- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical before/after, both
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (the Increment 19–25 pin, unchanged; before/after manifests in
  `inc26-logs/`).
- One environment note: a service restart interrupted the first build
  attempt mid-`next build`; the build was re-run clean (exit 0). The
  leak probe's first run raced that build (`.next` incomplete) and
  was re-run after the build: NO LEAKS.
- **Real-device/browser/screen-reader NOT TESTED.** Independent
  acceptance (Slappy2) still owed for Increments 12–26.

## 5. Holds

SME 0/152 · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced · FO1 recovered set
untouched · original-pool gate closed (`rulingReference` null,
untouched) · pricing DEFERRED, nothing re-priced · untracked tree
items (`SLAPPY2-ACCEPTANCE/`, `inc11-logs/`,
`incoming/increment-12-inc03r2-bank/`) preserved unstaged · no
push/merge/deploy; this tree's HEAD is local-only.
