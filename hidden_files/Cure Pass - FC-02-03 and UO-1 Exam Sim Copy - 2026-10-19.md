# Cure Pass — FC-02/FC-03 masters + UO-1 Exam Sim copy — 2026-10-19

Cures the two open S3s left by the Site Review Fix Passes finder
recheck (a2e1844): **FC-02/FC-03 REFUTED** (false ladder bullets still
verbatim in the DRAFT.md masters — the fix commit c9ff1d8 touched zero
`files/sample-pack/` paths) and the **UO-1 residual** (new S3: generic
"Exam Sim at true pace" member-benefit copy on 8 baked pages while the
Exam Sim in code is FI-II-only). Claims below are stated from this
pass's own censuses and runs; a spot recheck follows separately.

## (1) FC-02 / FC-03 — cured in the masters this time

The cure the fix record claimed — deletion of the false ladder bullet —
is now actually applied at the source of truth, one line deleted from
each master, nothing else in them touched (the masters remain Eric's
contaminated-by-design review copies: DRAFT banners, VERIFY flags, and
keys stand exactly as they were; only the false ladder copy was cured):

- `files/sample-pack/Free Sample Pack Firefighter II v1 - DRAFT.md` —
  deleted: "own the Firefighter I guide and the Firefighter II guide
  drops to $39 — and the Full Career Track (both Operations guides +
  both systems) is $187 against a $316 list."
- `files/sample-pack/Free Sample Pack Firefighter I v1 - DRAFT.md` —
  deleted: "the Firefighter II guide drops to $39 when it launches —
  the Operations ladder climbs the same way the Prevention ladder
  does."
- `files/sample-pack/Free Sample Pack NREMT EMT v1 - DRAFT.md` —
  deleted: "EMT guide owners stepping up to Firefighter I get that
  guide at a discount. The Operations Track bundle (EMT + Firefighter
  I guides and systems) saves against buying each title alone."

Master diff, verified: **3 files changed, 3 deletions, 0 insertions.**
The rendered pages were regenerated through the normal generator path
(`build_pack.py`, pipeline step 1): `ff1-pack.html`, `ff2-pack.html`,
and `emt-pack.html` each changed by exactly the one deleted line;
`fi1-pack.html`, `fi2-pack.html`, and `cfi-pack.html` re-rendered
byte-identical (their masters carry the TRUE inspector-ladder bullet —
"Inspector I owners get the Inspector II guide for $39. The Full
Career Track (both guides + both systems) is $187 against a $316
list" — and stand untouched, census 1 in each inspector master and
each inspector render).

**Census (post-build):** the five false-bullet strings — "Operations
ladder climbs the same way" · "both Operations guides + both systems"
· "Operations Track bundle" · "stepping up to Firefighter I get that
guide at a discount" · "Firefighter II guide drops to $39" — occur
**0 times in all masters and 0 times in all rendered pack pages**, and
0 times anywhere in the baked views. **F1 guard intact:** the
pipeline's SECURITY F1 guard passed ("no DRAFT pack masters in any
baked view"); the only `*-pack.html` files in any baked view are the
legitimate `sample-pack.html` index pages (visitor/member/plus).
`build_pack.py` / the PACK_MASTERS guard were not modified.

## (2) UO-1 residual — Exam Sim copy scoped to Fire Inspector II

Cure form, per the finder's approved precedent: the webapp's scoped
label — **"50-question Exam Sim — Fire Inspector II, at real Exam 67
pace"** — applied with each sentence's grammar preserved (dash form
inside benefit sentences, "(Fire Inspector II)" in list items and
compare rows).

**Filed set (the finder's 8 baked pages), cured at source:**
- All six static cert pages via the shared template in
  `tmp-build/gen_certs.py` (synced copy in
  `hidden_files/build-tooling/`, cmp-identical): the desk PLUS card now
  reads "PLUS adds the full 50-question Exam Sim — Fire Inspector II,
  at real Exam 67 pace — the complete game suite …". On fi2.html the
  scoped form remains accurate; on the other five desks no reader can
  now take the sim as theirs.
- `files/site/products.html` — PLUS card sentence scoped; compare row
  now "⏱️ 50-question Exam Sim (Fire Inspector II) — Free member: — ·
  PLUS: ✓".
- `files/app/pricing.html` — PLUS lede scoped; compare row scoped the
  same way; the JS-rendered PLUS card line now "Full Exam Sim (Fire
  Inspector II), complete game suite, archives, …".

**Adjacent instances of the same claim class, cured under the same
rule and flagged here for the spot recheck** (unscoped Exam Sim
presented as a general PLUS inclusion):
- `tmp-build/buy_gen.py` → `buy.html` PLUS blurb ("at true exam pace"
  → scoped dash form). Build-tooling copy synced, cmp-identical.
- `webapp/app/cert/[slug]/page.tsx` — the identical desk-pitch
  sentence, scoped identically (the finder's census covered baked
  views; the webapp cert card carried the same unscoped sentence).
- `webapp/app/page.tsx` (home PLUS list item), `webapp/app/products/
  page.tsx` (PLUS lede), `webapp/app/one-pager/page.tsx` (bare list).
- `files/site/index.html` ×3 (PLUS card list, PLUS card sentence,
  price-strip line), `files/site/members.html` ×2 (lede + the
  practice-readout line "PLUS members run the full 50-question Exam
  Sim — Fire Inspector II, at real Exam 67 pace."), the same readout
  line in `files/site/timed-test.html` and `files/app/demo.html`,
  `files/site/one-pager.html`, `files/site/profession.html`,
  `files/site/profile.html` + `files/app/profile.html` (PLUS status
  lines), `files/app/index.html` (Full Practice Layer card),
  `files/app/departments.html`, `files/app/demo.html` ×2 more (meta/
  og description + "PLUS unlocks the Exam Sim (Fire Inspector II) and
  the Lookup Racer").

**Deliberately left, with reasons:** forms already scoped by the exam
name the approved label itself uses ("at true Exam 67 pace" /
"at real Exam 67 pace" — site app.html, site + app + webapp profile
cards, app index) · FI-II-context surfaces (the timed-test page's own
sim UI, the FI-II study plan in `gen_studyplan.py`, app library's
"The full FI-II simulation") · member record labels (a member's own
recorded Exam Sim best) · the sim's own product UI and code (the
webapp sim route already 404s for cert ≠ fi2 and its error states the
scope: "The Exam Sim exists for Fire Inspector II only").

**Census (post-build):** twelve unscoped patterns — "Exam Sim at true
pace" · "at true exam pace" · "at real exam pace" (unscoped) ·
"Exam Sim — Free member" (unscoped compare row) · "opens the full
game suite and Exam Sim" · "suite — Exam Sim included" · "PLUS
unlocks the Exam Sim and" · "plus the 50-question Exam Sim, the full
game suite" · "Full Exam Sim, complete game suite" · "game suite +
Exam Sim" · "Exam Sim, and the full archives" · "50-question Exam
Sim, archives" — occur **0 times across all sources** (static + app +
webapp + generators) and **0 times in the baked views**; the webapp
production build output (`.next/server` + `.next/static`) also
censuses 0 (two hits found only in a stale `.next/dev` cache from an
earlier dev run, whose source string no longer exists anywhere; the
stale cache directory was removed). Scoped forms present where the
benefit is real: sources 24 dash-form + 12 paren-form; baked views 39
dash-form + 21 paren-form.

## Proofs

- **Pipeline:** `python3 ~/workspace/tmp-build/build_all.py` —
  **BUILD OK** on the final tree (run after every source edit):
  qa.py ALL CHECKS PASSED, F1 + F3 guards passed, baked a11y guard
  168 pages / 147 aria-live regions.
- **App suite: 130/130** (in the pipeline run — 129 standing + the
  FC-01 printed-pct guard from the fix pass).
- **Solo battery at standing counts, zero failures:** tei 106 ·
  tutor 74 · voucher 22 · deletion 39 · runstate 89 · tierfix 38 ·
  profile-library 76 · rank10 60 · missdeck ALL GREEN · trustfix ALL
  GREEN · TDOC-1 tutor-eval harness **124/124** (frozen v1 113/113 +
  X addendum 11/11). (Retention battery not run: its widget-tsc
  TS2591 failure is the documented pre-existing condition, outside
  this pass's claims — same exclusion the finder recorded.)
- **Webapp `npm run build`: green.**
- **Codie md5, reproduced by this pass's own extraction** (span:
  "An Exceptional Study Resource" → "passed her ICC Fire Inspector I
  exam"): **f07c8b8324000f1e9fa7dd8c336a8fb4** on static source, baked
  visitor + member index, app source, and baked app index;
  **6b1481d297a8e3bbd4e060c12176668b** on the webapp home source.
  Byte-identical, unmoved.
- **Diff purity:** every file in this commit changes only by the
  scoping edits or the single deleted bullet lines (numstat 1–4 lines
  per file; masters and pack renders are pure deletions). Other lanes'
  dirty paths in the tree were not touched or swept in.
