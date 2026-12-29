# Implementation Report — Increment 19: performance + bundle audit and cures

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `1a69b67` (Increment 18,
verified first-hand before starting). Local commit only — no push, no
merge, no deploy. Authority: Standing Development Authorization
(isolated development, defect correction, testable artifacts) under
Eric Miller's Dec 23, 2026 "Dont stop working all day."

Method: production build at baseline and after cures; Next 16 /
Turbopack prints no per-route sizes, so all numbers are measured from
build output (`.next/static` chunks, prerendered HTML in
`.next/server/app`, gzip via zlib level default). "First-load JS" =
sum of unique `/_next/static/*.js` referenced by the prerendered
HTML (includes low-priority preloads of lazy chunks — the honest
upper bound, not the critical path). **Browser NOT TESTED** — no
timing, no paint, no network waterfall is claimed anywhere below.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152,
pricing DEFERRED, scoredSimulationEligible:false, Talk to Dispatch
dark, ERG quarantine fenced, FO1 recovered set untouched,
original-pool seating gate closed (manifest `rulingReference` null,
untouched), no bank/body bytes changed.

## 1. Baseline measurement (HEAD 1a69b67, build exit 0, 555 pages)

- `.next/static`: 134 files, 5,613,213 B — JS 122 files / 5,280,582 B
  (~1,519,788 B gzip), CSS 2 files / 138,591 B (~28,172 gzip),
  fonts 10 woff2 / 194,040 B.
- Prerendered HTML: 475 files, 26,418,113 B (~6,670,964 gzip).
  Lesson pages (152): min 73,917 B, median 96,307 B, mean 96,906 B,
  max 117,103 B (FI2-M2-L02); mean gzip 26,208 B. The flight payload
  inside each lesson HTML is ~59 KB of that — the full academy
  flashcard deck (65 cards, 26–43 KB JSON per academy) plus the
  rotating practice/scenario windows serialize into every lesson
  face (Increment 14 seating, by design).
- Heaviest learner HTML: Passport 816,315 B (43,730 gzip — 152
  ledger cards rendered server-side and duplicated in the flight
  payload), remediation 573,886 B (131,772 gzip — the full ~778-item
  servable catalog serialized to the client panel), academies index
  211,384 B (35,973 gzip), flashcards shell 11,866 B (dynamic,
  decks load with the session), home 36,786 B.
- First-load JS (raw / gzip): lesson 815,946 / 245,147; academies
  797,634 / 240,049; Passport 801,957 / 241,178; remediation
  799,642 / 240,614; flashcards 771,426 / 243,093; home
  725,562 / 226,012. CSS on every route: 138,591 / 28,172
  (globals.css is 250,816 B source, one 136,225 B minified chunk).
- Largest chunks: 2,377,057 B (diagnostic route only — see §3),
  249,165 B, 235,227 B (React DOM), 222,039 B, 169,347 B,
  136,225 B (CSS), 117,737 B, 112,594 B, 77,773 B, and a 69,099 B
  chunk that begins with the canonical registry JSON — see cure 1.
- Fonts: 10 self-hosted woff2 (Archivo ×3, Inter ×4, Saira
  Condensed ×3), `display: swap`, no woff2 preload links in
  prerender; the only image preload is the 96px header badge.

## 2. Cures applied (behavior identical; no content bytes changed)

1. **Registry JSON out of the client bundle** (`lib/practice-state.ts`).
   The store imported the whole 67,609 B canonical registry to read
   two facts: the storage key and the lessonId→trackId identity map.
   That put a ~69 KB chunk on every route touching the store
   (lesson, academies, Passport, remediation, flashcards marks).
   Both facts now stand as a compact literal (~2 KB: key + lessonIds
   grouped by track); journey J-perf.1 verifies them **exactly**
   against `data/canonical/canonical-registry.json`, so drift fails
   the battery. One harness consequence, fixed without weakening:
   the practice-state harness's standalone tsc compile inferred a
   different rootDir without the JSON import; it now accepts either
   output layout and still requires the compiled module (65/0).
2. **Lazy chunks for non-first-paint components** (`app/layout.tsx`,
   `components/CanonicalLessonReader.tsx`): DispatchChatBox and
   SignInFilmPopup (layout, every route) and
   CanonicalFlashcards/Scenarios/Exercises (below the lesson body)
   load via `next/dynamic`. Same components, same props, same
   server-rendered faces, same mount points; Dispatch posture is
   whatever the component enforces and was not altered. Honest
   cost: routes that gained nothing from cure 1 (home, flashcards)
   pay ~3,123 B raw of dynamic-import overhead in first-load refs,
   and lesson HTML grows ~228 B mean from lazy-chunk flight refs.
3. **Remediation catalog field trim** (`app/academies/remediation/page.tsx`):
   the catalog spread each practice item whole, serializing
   `layer`/`attributionGrain` for ~778 items that the panel never
   renders. Explicit pick of the eight rendered fields; render is
   byte-for-byte the same fields the panel's own type declares.
4. **Bound player iframe `loading="lazy"`**
   (`app/academies/[lessonId]/page.tsx`): same src/title/bytes;
   the player body (heaviest asset on that face) defers until it
   nears the viewport. One prerendered lesson carries the player
   iframe today (DO-M2-L01); the hint stands for every future one.

### Before / after (same measurement both sides)

| Surface | Before | After | Δ |
|---|---|---|---|
| Lesson first-load JS raw | 815,946 | 763,239 | −52,707 (−6.5%) |
| Lesson first-load JS gzip | 245,147 | 239,578 | −5,569 |
| Academies first-load JS raw | 797,634 | 742,388 | −55,246 (−6.9%) |
| Passport first-load JS raw | 801,957 | 746,701 | −55,256 (−6.9%) |
| Remediation first-load JS raw | 799,642 | 744,396 | −55,246 |
| Remediation HTML | 573,886 | 523,251 | −50,635 (−8.8%) |
| Remediation HTML gzip | 131,772 | 130,067 | −1,705 |
| Passport HTML | 816,315 | 816,079 | −236 |
| Academies HTML | 211,384 | 211,151 | −233 |
| Lesson HTML mean (152) | 96,906 | 97,134 | +228 (lazy flight refs) |
| Flashcards first-load JS raw | 771,426 | 774,549 | +3,123 (dynamic overhead) |
| Home first-load JS raw | 725,562 | 728,685 | +3,123 (dynamic overhead) |
| `.next/static` total | 5,613,213 | 5,603,416 | −9,797 (chunk split overhead offsets registry removal estate-wide; the win is per-route first load, not total bytes) |
| CSS per route | 138,591 | 138,591 | 0 (filed, §3) |

## 3. Filed, not cured (with numbers and why)

1. **Diagnostic route 2,377,057 B chunk (618,936 gzip)** — the
   single largest chunk in the estate, referenced only by
   `/diagnostic`. `lib/questions.ts` imports every question bank
   JSON (cfi 495,608 B, hazmat-operations 237,286 B, emt 213,373 B,
   fi1 203,735 B, …) into the client. Curing means a server/API
   redesign of how the diagnostic draws items — behavior and
   entitlement surface, outside a safe isolated cure. Not a
   canonical learner route; filed for a ruled redesign.
2. **Passport HTML 816,079 B (43,751 gzip).** 152 ledger cards
   server-rendered + flight duplication. Trimming means paginating
   or virtualizing the ledger (a face/UX change) or moving the
   ledger client-side (worse). Gzip is already 5.4% of raw; filed.
3. **Remediation catalog 523,251 B HTML (130,067 gzip)** after
   cure 3. The panel needs the full servable catalog to resolve
   any recorded miss; the honest cure is fetching only missed
   items from a gated server route on mount — new API surface +
   timing behavior that cannot be browser-verified in this lane.
   Filed with that shape named; not guessed.
4. **Lesson flight payload ~59 KB/lesson** (full 65-card deck
   26–43 KB JSON + windows). Same fetch-on-demand shape as (3);
   Increment 14 seated the full deck deliberately. Filed.
5. **globals.css 136,225 B minified on every route** (28,172 gzip).
   Splitting per-route CSS risks unstyled faces across 555 pages
   with no browser to verify; needs a design-system ruling + real
   browser pass. Filed.
6. **Auth/Supabase in every route's first load** (112,594 B chunk
   class + auth module 60,877 B source). AuthProvider wraps the
   whole tree; deferring it changes sign-in chrome behavior on
   every face. Filed — needs an auth-UX ruling.
7. **Flow media 75 MB in `public/flow-media/`** (largest
   exterior-access.mp4 37,318,647 B). Already `preload="metadata"`
   in FlowMediaPlayer; re-encoding is a media-production act with
   quality rulings, not a code cure. Filed.
8. **Fonts 194,040 B / 10 files.** No preload waste found; subset
   actually used per page is browser-dependent (NOT TESTED).
   Filed as measured-clean, no action.

## 4. Journey battery grown (none weakened)

Journey **333/0** (323 + 10 new J-perf): compact-map exactness vs
registry (J-perf.1); lazy-chunk source contracts (.2); iframe lazy
(.3); remediation no-spread (.4); build-output budgets set from the
measured post-cure numbers with headroom — lesson first-load JS
≤800,000 B raw (measured 763,239, +4.8%) and max chunk ≤250,000 B
(235,227); academies ≤780,000 (742,388), Passport ≤785,000
(746,701); HTML budgets remediation ≤560,000 (523,251), Passport
≤860,000 (816,079), sample lesson ≤125,000 (104,169); CSS ≤145,000
(138,591); no `origpool:` strings in learner prerender (.9);
Dispatch posture unchanged (.10). Build-output checks measure
`.next` when a production build is present and say so when it is
not; source contracts always run.

## 5. Verification (logs in `inc19-logs/`, 16 logs)

- Build exit 0, 555 pages, boundary check BOUNDARIES HOLD (188
  accounted) — before and after logs both kept
  (`production-build-before.log`, `production-build.log`), with
  `perf-measure-before.log` / `perf-measure-after.log`.
- Canonical route check ALL CHECKS PASSED, census 152/152 ·
  journey 333/0 · practice-state 65/0 · Delivery Guard 33/0 ·
  miss-journal 46/0 · engines 48/48 · ingestion gate 18/0/0 ·
  unified gate battery 15/0 · leak probe NO LEAKS · gate posture
  AS SPECIFIED · served smoke 19/0 · tsc 0 · ESLint 0/0 on touched
  files.
- **No bank/body bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical before/after:
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`.
- Probe servers left on ports 3120–3123 by the leak/gate/smoke
  probes were stopped after the run; ports clear at close.
- **Browser NOT TESTED.** All numbers are build-output measurement;
  independent acceptance (Slappy2) still owed for Increments 12–19.

Files changed: `webapp/lib/practice-state.ts`,
`webapp/app/layout.tsx`, `webapp/components/CanonicalLessonReader.tsx`,
`webapp/app/academies/[lessonId]/page.tsx`,
`webapp/app/academies/remediation/page.tsx`,
`webapp/scripts/journey-academies-harness.mjs`,
`webapp/scripts/practice-state-harness.mjs` (compile-layout
acceptance only), this report, `inc19-logs/` (16 logs).

## 6. Holds

SME 0/152 · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark (lazy chunk, posture untouched) · ERG
quarantine fenced in every reader · FO1 recovered set untouched ·
original-pool gate closed (`rulingReference` null on both tracks,
manifest untouched; J-perf.9 proves no origpool strings in learner
prerender) · pricing DEFERRED, nothing re-priced · Inc03 R2
rejected package preserved untouched · untracked tree items
(`SLAPPY2-ACCEPTANCE/`, `inc11-logs/`,
`incoming/increment-12-inc03r2-bank/`) preserved unstaged · no
push/merge/deploy; this tree's HEAD is local-only.
