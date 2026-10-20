# Finder Recheck — Taste-Cutoff Pattern + RC-W2 Rider — 2026-10-18

**Scope:** READ-ONLY verification of the Taste-Cutoff Pattern build at HEAD
`af4f4bf` against `hidden_files/Taste-Cutoff Pattern Build - Results -
2026-10-18.md`, plus the RC-W2 confirmation rider (from
`hidden_files/RC-W1 and Hunt2 Fix Sweep - Results - 2026-10-18.md`,
RC-W2 addendum). Verified from the artifacts — sources, baked views
(`~/workspace/tmp-build/views/`), shipped webapp chunks, git history —
with my own played rig (`/tmp/finder_recheck_taste.mjs`, 42 checks, own
assertions, own surface choices: EMT where the builder played FF-I).
HEAD remained `af4f4bf` throughout; the tree was not modified.

---

## (1) The invitation sentence — byte-exact, all six surfaces

The sentence **"Like it? Sign up to become a member and join the team."**
verified character-for-character in source AND shipped output:

- **Sources (my grep census):** generators `gen_certs.py` + `qotd_pool.py`
  (tmp-build and the synced `hidden_files/build-tooling/` copies) ·
  static: the 6 generated cert pages (fi1/fi2/cfi/ff1/ff2/emt) +
  site `qotd-pool.js` · app: `demo.html` (A1) · `app.js` (A2) ·
  app `qotd-pool.js` · webapp: exactly `components/QuizEngine.tsx` (W1)
  + `components/QotdWidget.tsx` (W2). Nothing else, anywhere.
- **Baked static/app views:** the sentence ships only in the 6 cert
  pages + `qotd-pool.js` in each site tier (visitor/member/plus — the
  pre-existing engine shipping contract; the render gates are the
  played-proven part, §2) and in the app bake's `demo.html` / `app.js` /
  `qotd-pool.js`.
- **Webapp shipped output:** SSR HTML of both surfaces carries it
  NOWHERE (correctly client-gated); the byte-exact sentence + the
  `taste-invite` class ship in the production client chunks.
- **Played byte-exactness:** on every played surface the rendered
  invitation's `<b>` text equals the sentence character-for-character
  (S1-family, S2, A1, A2 — §2).

## (2) Order + gating — played (static + app), SSR/chunk/structure (webapp)

My rig: **42 passed, 0 failed.**

- **R1 — static EMT sample (visitor bake), full 15-Q played run:**
  NO `.taste-invite` element at any of 30 mid-run probes (before and
  after answering, every question — the taste plays WHOLE). End screen:
  invitation present in the visitor/unsaved state, byte-exact, signup
  link = the surface's existing route (`profile.html`); the diagnostic
  report precedes it; the Run Autopsy (Q1 deliberately missed) precedes
  it; it follows the anchor tail (Exam System button). **After Save:
  invitation ABSENT.**
- **R2 — static QOTD:** visitor bake — no `.qjoin` before answering;
  after answering, the artifact (`.qn` explanation) renders first and
  the byte-exact invitation follows. **Member bake — NO invitation after
  answering**, artifact renders normally.
- **R3 — app EMT diagnostic (baked app demo.html), full 15-Q played
  run:** no `#diag-invite` at any of 30 mid-run probes; end card —
  invitation present (unsaved), byte-exact, href =
  `https://thepreventiondesk.com/signup` (the card's existing Join free
  destination), autopsy precedes it, and it is the report card's
  **final element**; **after Save: invitation REMOVED.**
- **R4 — app QOTD:** visitor tier at boot; no `.qjoin` before
  answering; after answering, artifact first, byte-exact invitation
  appended.
- **R5 — webapp (proof class stated plainly: SSR + shipped chunks +
  source structure, NOT a played click-through** — the Next 16
  production client runtime cannot hydrate under jsdom and this VM's
  Chromium refuses loopback; the codebase's standing substitute):
  SSR of `/practice/emt` serves the sample shell with NO invitation and
  no retired visitor copy; homepage SSR serves the QOTD widget with NO
  invitation; shipped client chunks carry the byte-exact sentence +
  `taste-invite` class; source structure — the W1 invitation sits after
  "Run it again" (the result's final element) gated
  `result.mode === "sample" && ready && !user`; the W2 invitation sits
  after the answered feedback rendering, gated `ready && !user`.

## (3) Retired W1 mid-artifact block — GONE

The "Join free / Playing as a visitor — a free Desk List account keeps
this report…" block was removed from the diag report: the commit diff
shows the exact block deleted, and my greps find "Playing as a visitor"
and "Desk List account keeps this report" at **zero** occurrences in
webapp source and in the shipped `.next` static + server chunks.

## (4) No collateral

- **Member/PLUS-only engines contain the sentence NOWHERE:** explicit
  census over games, timed-test, lab, flashcards, practicals, and ERG
  surfaces in all four bakes (visitor/member/plus/app) = 0 files.
- **Scoring/keys/prices untouched:** commit `af4f4bf` touches exactly
  the 18 named files (2 webapp components, globals.css, demo.html,
  app.js, app styles.css, 6 generated cert pages, 2 qotd-pool.js files,
  site styles.css, the 2 tooling generators, the results record). I
  read the code diffs: QuizEngine (block removal + gated append only),
  gen_certs `{S}end()` (append in the `!saved` state only), demo.html
  (invitation as the card's final element in the unsaved state + its
  removal in the save handler), app.js (the gated `.qjoin` append) —
  no scoring, key, bank, or price line appears in any diff hunk.

## (5) The build record's two adjudications — re-verified

- **Bank fixture claim: TRUE.** The webapp EMT bank on disk
  (`webapp/data/questions/emt.json`) holds exactly **150 records —
  130 plain + 8 order + 12 multi = exactly 20 TEI items** — and is
  **git-unmodified** (no bank/data file appears in `git status`;
  diff vs HEAD is empty). The 105/106 first-pass TEI reading was the
  builder's concurrent-invocation error, as adjudicated.
- **qotd_pool.py restoration: TRUE.** The module imports clean; both
  emitters (`js_source()`, `public_js_source()`) carry the new sentence
  and not the old copy; the tmp-build file is **byte-identical** to the
  synced tooling copy; and the commit's diff for the file is exactly
  **one line** — the `.qjoin` sentence swap, nothing else.

## (6) RIDER — RC-W2 (app demo.html chip rename)

Verified from the fix record's census addendum AND my own spot census
of the baked views:

- Baked app `demo.html` renders **"Source check"** at both named spots:
  the Exam Sim end-of-run review renderer (line 219) and the miss
  autopsy renderer (line 224) — the exact lines the addendum names.
- **Title/other-case variants of `code[ -]?check` = 0 across every
  baked view** (my case-insensitive census: every hit is the uppercase
  form).
- Every surviving uppercase byte sits in a named exception class, with
  per-file counts identical to the addendum's enumeration (per site
  tier A3 B3 C8; tiers A9 B9 C24; app bake A3 C5; **baked total
  A12 · B9 · C29 · rendered violations 0**). I read the bytes in
  context: calculators' chips are each followed by a literal code
  citation (2021 IFC Table 1004.5, NFPA 10 Ch. 6, NFPA 13) — class A;
  games.html's three chips are each literally gated by
  `(/§|IFC|IBC|NFPA/.test(q.n))` in the shipped bytes, its fourth hit
  is comment text — classes B/C; app demo.html's three hits are all
  inside comment text — class C. **No rendered CODE CHECK-family chip
  survives outside the named exception classes.**

**Hunt #2 is formally CLOSED.**

---

## VERDICT

**The Taste-Cutoff Pattern build is CONFIRMED.** All six surfaces carry
the byte-exact invitation; on every played surface the taste plays
whole, the visitor's own artifact renders first, the invitation is the
end screen's final element in the visitor state only, and saving (the
member act) removes it; the member QOTD renders no invitation; the
retired mid-artifact signup block is gone from source and shipped
chunks; no member/PLUS engine carries the sentence; no scoring, key,
bank, or price byte moved. **Defects found: none (no S1–S4 items).**

Notes carried forward, not defects: (a) the webapp legs rest on the
SSR + chunk + source-structure proof class, as with every webapp audit
in the battery — the played proofs live on the static + app families;
(b) the build's deposit-vs-build note stands as recorded there — the
six track games are member-tier as built, so the visitor tastes are
the 15-Q samples + QOTD; this recheck verified the pattern on the
surfaces that exist, and the wording gap remains the manager/panel's
to resolve.
