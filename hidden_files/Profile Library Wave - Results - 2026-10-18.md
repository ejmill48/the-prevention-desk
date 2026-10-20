# Profile / Library Wave — Results — 2026-10-18

**Next Cycle rank 8.** Deposits built: VDOC-1 (study time), VDOC-2 (library search/filters/favorites),
VDOC-4 (verified "last reviewed" dates), VDOC-5 + MDOC-8 (Training Calendar + member dates),
TDOC-9 (member data export, reshaped). Tree base: d93724b (Brand Rollout). The Guardian note and
brand assets were not touched.

## What shipped

### Webapp (account surface, built first)
- **Migration `0009_member_library.sql`** — `attempts.duration_seconds` (nullable);
  `member_favorites` (user_id, item_key PK); `member_dates` (id, user_id, name, kind ∈
  certification|training, date). Both new tables FK-cascade from `auth.users` delete; RLS on,
  no policies, service-role only. Added to the sitting run list in the Launch Tap-Through
  Pack §3 as step 2h (after 0008), with its pre-run behavior stated exactly (reads empty,
  saves refuse — nothing fabricates or half-writes).
- **VDOC-1** — `/api/grade` accepts the engine's dwell map; `durationFromDwell` sums graded
  ids only, caps per-question 3600s and per-run 8h, returns null when unusable (never
  estimated, never backfilled). `recordAttempt` persists the duration on Supabase + dev store.
  Profile Diagnostics prints "Practice time in graded runs: X across N timed runs" only when
  timedRuns > 0.
- **VDOC-2** — `lib/library.ts` catalog + `/library` (F-ARCH S2-5 address decision):
  search by title/cert/type and bank-domain terms (server passes domain names as search
  terms without leaking keys), cert chips, type filter, favorites-only, per-account
  favorites via `/api/member/favorites`, access badges including "Yours via <bundle>".
  `/library` added to main nav, footer, and the profile library card. `studyLinksFor` moved
  to `LibraryClient.tsx`; the profile imports it — behavior identical.
- **VDOC-4** — `lib/reviewed.ts` BANK_REVIEWS, every date sourced from a real record:
  emt/ff1 2026-10-17 (Eric's Wave 2 accuracy pass), fi2 2026-10-18 (SME citation review
  under Eric's delegation), fi1/ff2/cfi 2026-10-17 (Grand Consensus Audit SME lanes
  L7/L6/L9). Only bank-backed library items print "Question bank last reviewed <date>";
  guides/prose, Lab packs, and glossary print none.
- **VDOC-5 + MDOC-8** — `components/MemberDates.tsx` on the profile: exam countdown plus
  member-entered certification-renewal/training dates (`/api/member/dates` GET/POST/DELETE,
  owner-scoped), 🔔 flag at ≤30 days, past dates flagged, stored verbatim and labeled
  unverified, no CE claim. In-product reminders only — nothing external sends.
- **TDOC-9** — `/api/member/export` (profile, entitlements, attempts as
  scores/domains/dates/durations — the query never reads answers, so no stems/keys exist in
  the payload by construction) + `components/DataExport.tsx` assembling the file client-side
  with the device stores: QOTD streak, Miss Deck due state, autopsy summaries transformed
  to counts/fix-lines (stems/keys/rationales dropped), Desk Marks via `marksFromAttempts`;
  JSON download + attempts CSV; the boundary is printed in the file and on the card.
- Account deletion: production tables cascade from the auth-user delete; the dev store's
  `applyDevDeletion` purges favorites + member dates (additive result fields).

### Static + app parity (device-local, per their architectures)
- **Static glossary** — toolbar (search + favorites-only + count) + per-term ★,
  `pd_gloss_favs_v1`. The toolbar sits inside the member-locked region: baked visitor
  views stub it (census below), member/plus carry it whole.
- **Static profile** — "My dates" card + "Export my data" card (`pd_member_dates_v1`;
  export = diagnostics, streak, marks, glossary favorites, dates, miss-deck due state,
  autopsy summaries; no stems/keys).
- **App library** — ★ on pack cards + glossary render, injected toolbar (search + cert
  filter + favorites-only), `pd_app_favs_v1`.
- **App profile** — "My dates" + "Export my data" cards (`pd_app_member_dates_v1`; export
  = PDStore runs as score/domain rows with miss **counts**, streak, marks, miss-deck due
  state, autopsy summaries, favorites, dates). *Closing-pass note: this piece's first write
  did not survive the session compaction; it was rebuilt in full and verified in the
  closing pass (probe below) before this record was written.*

## Proofs (all played, none inspected-only)
- **profile-library-audit: 76/76** — unit + E2E: 401s on every member route, cross-account
  isolation, duration accuracy recomputed from source dwell (120.4 + 60 + capped-3600 =
  3780s), export census (zero stems/rationales/key-fields), /library serves no bank leak,
  account deletion purges favorites + dates.
- **App profile probe: 18/18** (seeded poison run) — a miss entry carrying a stem, options,
  answer index, and rationale was seeded into every store; the exported file contains the
  run, streak, marks, favorites, saved date, due state, and autopsy summary — and zero
  occurrences of the stem, the rationale, `answerIndex`, `"stem"`, `"options"`, `"why"`,
  or `qid`. Date save is verbatim; the ≤30-day 🔔 renders ("in 10 days").
- **App library probe: 13/13** — toolbar injects; pack + glossary favorites persist to
  `pd_app_favs_v1` and paint ★; favorites-only, cert filter, and search each narrow and
  restore correctly against the real page script and real GLOSSARY data.
- **App test suite: 129/129.**
- **Standing webapp audits, all green:** TEI 106/106 · Tutor 74/74 · Voucher 22/22 ·
  Account-deletion 39/39 · Runstate 52/52 · Retention ALL GREEN · Miss Deck ALL GREEN ·
  TierFix 38/38 · TrustFix ALL GREEN.
- **Webapp build + tsc + eslint: green.**
- **Pipeline `build_all.py`: BUILD OK — all suites green, views baked, ZIPs fresh.**
  (One QA catch on the way: the static profile's new submit button tripped the dead-button
  audit — fixed by giving the button a script-used id with an "Added ✓" confirmation,
  mirrored in the app.)
- **Baked-view census:** visitor glossary = 0 of 3 sampled terms, toolbar markup stubbed
  inside `data-lock="member"`; member/plus glossary carry terms + toolbar; profile dates +
  export cards present on all tiers (device-local features, no member data in the markup).

## Honest descopes
- **Practice time on static/app:** those run records carry no per-question dwell, so no
  practice-time figure prints there. The number exists only where it can be sourced
  (webapp graded runs) — VDOC-1's own rule.
- **Calendar sources:** the webapp holds no study-plan milestone or Sprint cohort date
  data, so the calendar renders the exam countdown + member dates only. VDOC-5 asked for
  "a view over data already held" — there is no held data for the other two feeds, and
  none was invented.
- **Glossary search on webapp:** the webapp has no glossary surface (glossary data feeds
  the tutor), so glossary search/favorites live on the static page and in the app.

## Records updated
- Launch Tap-Through Pack §3: migration 0009 added as run step 2h.
- evolution-backlog.md: VDOC-1, VDOC-2, VDOC-4, VDOC-5, MDOC-8, TDOC-9 → `done`, each with
  its build note and scope.
