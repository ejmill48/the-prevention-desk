# Cure Pass — Spot Recheck — 2026-10-19

Independent spot recheck of `Cure Pass - FC-02-03 and UO-1 Exam Sim
Copy - 2026-10-19.md` (commit 05d399b) against the refutation + §10 of
`Site Review Fix Passes - Finder Recheck - 2026-10-18.md`. Method: a
fresh isolated mirror (clone at HEAD 05d399b + path-patched copy of
the build tooling), the full pipeline re-run in that mirror
(`build_all.py` → BUILD OK), a fresh webapp production build, the solo
battery re-run, every census re-derived from the mirror's own sources
and bakes, and a full every-mention "Exam Sim" sweep judged in context.
Nothing below trusts the cure pass's numbers.

## HEADLINE — BOTH CURES CONFIRMED. THE SITE REVIEW CORRECTION CHAIN CLOSES.

**FC-02 / FC-03 — CONFIRMED.** The false ladder bullets are deleted
at the source of truth this time, verified five ways (below).
**UO-1 residual — CONFIRMED.** Every unscoped generic "Exam Sim"
PLUS-benefit claim is scoped to Fire Inspector II; the deliberate
leaves were each re-judged in context and none misleads a non-FI-II
reader. No S1/S2/S3 refutation and no new surface finding. Three S4
record-precision / polish notes are listed at the end; none carries
a surface defect.

**The Site Review correction chain — review (43 findings) → fix
passes A–J → finder recheck (one S3 refuted, one S3 filed) → cure
pass → this spot recheck — is CLOSED.** Every finding in the review
is now fixed-and-rechecked or carried on its own recorded terms
(AT-4). The manager sign-off question is not this recheck's to
answer.

## (1) FC-02 / FC-03 — CONFIRMED

- **Masters diff vs c9ff1d8 is exactly as claimed:** `git diff
  c9ff1d8 05d399b -- files/sample-pack/` = **3 files changed, 3
  deletions, 0 insertions** — Firefighter I, Firefighter II, and
  NREMT EMT DRAFT.md masters, one bullet line each. (The EMT master's
  deleted line is the fuller form of the bullet the finder quoted:
  "own one guide and the next guide on the ladder drops in price
  automatically — EMT guide owners stepping up to Firefighter I get
  that guide at a discount. The Operations Track bundle …" — the
  same false bullet, deleted whole.) The cure commit's own renders
  diff shows ff1-pack.html, ff2-pack.html, and emt-pack.html each
  changed by exactly the one deleted bullet line, and the inspector
  renders byte-identical.
- **False-bullet census = 0 everywhere, re-derived.** The five
  strings — "Operations ladder climbs the same way" · "both
  Operations guides + both systems" · "Operations Track bundle" ·
  "stepping up to Firefighter I get that guide at a discount" ·
  "Firefighter II guide drops to $39" — occur **0 times in the
  masters, 0 in the rendered *-pack.html pages, 0 anywhere in
  files/ + webapp sources, and 0 in this recheck's own baked
  views.**
- **The TRUE bullet stands exactly once per inspector master and
  render:** "Inspector I owners get the Inspector II guide for $39"
  ×1 in each inspector master (FI-I, NFPA CFI-I, and the FI-II
  master) and ×1 in each inspector render (fi1-pack.html,
  fi2-pack.html, cfi-pack.html); ×0 in all non-inspector masters and
  renders.
- **Masters otherwise untouched:** the deletions-only diff proves
  it; spot check confirms the cured masters still carry their DRAFT
  markers (FF-I 4 · FF-II 2 · EMT 4) — the contaminated-by-design
  review furniture, banners and keys, stands exactly as before.
- **F1 guard holds in this recheck's own bake:** the pipeline's
  SECURITY F1 guard passed ("no DRAFT pack masters in any baked
  view"), the bake log excludes all six pack renders from every
  tier, and the only `*-pack.html` files in any baked view are the
  legitimate `sample-pack.html` index pages (visitor / member /
  plus — 3 files total).
- **Generator sync:** the committed `hidden_files/build-tooling/`
  copies of gen_certs.py and buy_gen.py are byte-identical to the
  working tooling copies modulo the mirror's own path patching.

## (2) UO-1 residual — CONFIRMED

- **The twelve unscoped patterns, re-derived:** eleven census at
  literal **0** across sources (static + app + webapp + both
  generator copies), this recheck's baked views, and a fresh webapp
  production build's `.next/server` + `.next/static` output.
- **Pattern 3, "at real exam pace" — adjudicated, not a defect.**
  The bare string is NOT zero: 5 source lines (games.html,
  buy.html's ITEMS, app demo.html, app data.js, webapp
  lib/products.ts), its 2 generator source lines, 8 baked lines,
  and 60 serialized copies in the webapp build output. Every single
  instance is **Exam *System* product copy** ("Full timed practice
  exams at real exam pace" / "Timed practice at real exam pace" —
  the per-cert Exam Systems, which exist for every cert) or the
  **FI-II-named Mini-Exam sampler** ("Ten Fire Inspector II
  questions at real exam pace"). **Zero** instances occur within
  200 characters of "Exam Sim" on any surface or in the build
  output. The cure's substantive claim — no unscoped Exam *Sim*
  claim uses the phrase — holds; its literal census sentence
  overclaims (see S4 note 1).
- **Scoped forms present in plausible counts (re-derived):**
  sources — 21 occurrences of the dash form "50-question Exam Sim —
  Fire Inspector II" + 12 of the paren form "Exam Sim (Fire
  Inspector II)" across static + app + webapp (generators carry
  the dash form once each in gen_certs.py and buy_gen.py);
  **baked views — 39 dash + 21 paren occurrences, exactly the
  cure record's claimed baked counts.** The filed 8 pages all carry
  the scoped form (six cert pages via the gen_certs template, plus
  products.html and app pricing.html, compare rows included), and
  the adjacent cures verify in place (buy.html PLUS item, webapp
  cert/home/products/one-pager, site index/members/one-pager/
  profession/profile, app index/profile/departments/demo).
- **Deliberate leaves — each judged in context, all stand:**
  - *Exam-67-named forms* ("…Exam Sim at true/real Exam 67 pace" —
    site app.html, app index.html, and the site/app/webapp profile
    upgrade cards): Exam 67 is named inside the sentence itself;
    the approved scoped label's own second half. No reader is told
    the sim belongs to their cert. **Not misleading.**
  - *FI-II-context surfaces* (the timed-test page's own sim UI —
    its intro states the desk carries 100 Fire Inspector II
    questions; the app demo sim card; the FI-II study plan's Week
    7/8 items; app library's "The full FI-II simulation"): scope
    is explicit on the surface. **Not misleading.**
  - *Member record labels* (a member's own "Exam Sim best: scaled
    78", the "Full Sim Finished" Desk Mark caption, Desk Check
    readout placeholders in demo.html / app.js /
    readiness.server.ts, sim-mode strings in code): these name the
    member's own activity or record, not a benefit claim. **Not
    misleading.** The profile PLUS-shelf label ("Exam Sim — 50
    questions, real pace") doors to demo.html, where the sim card
    states Exam 67 pace — acceptable as a navigation label (see
    S4 note 3).
  - *The sim's own product UI and code*: the webapp sim route and
    the /api/grade error ("The Exam Sim exists for Fire
    Inspector II only") state the scope themselves.
- **Full every-mention sweep:** every "Exam Sim" mention on all
  three surfaces was read in context (static 17 files, app 8
  files, webapp app/lib/components). No instance beyond the cured
  set and the leaves above presents the sim as a general or
  per-desk PLUS benefit.

## Invariants (re-derived in the mirror)

- **Pipeline: BUILD OK** — qa.py ALL CHECKS PASSED, F1 + F3 guards
  passed, baked a11y guard 168 pages / 147 aria-live regions, ZIPs
  fresh.
- **App suite: 130/130** — in the pipeline run and standalone.
- **Webapp `npm run build`: green** in the mirror.
- **Solo battery at standing counts, zero failures, all exits 0:**
  voucher 22 · tierfix 38 · profile-library 76 · deletion 39 ·
  runstate 89 · tutor 74 · tutor-eval harness **124/124** (frozen
  v1 113/113 + X addendum 11/11) · tei 106 · missdeck ALL GREEN ·
  trustfix ALL GREEN · rank10 60. (Retention excluded, as in both
  prior records: its widget-tsc TS2591 failure is the documented
  pre-existing condition, outside these claims.)
- **Codie md5 reproduced by this recheck's own extraction** (span:
  "An Exceptional Study Resource" → "passed her ICC Fire Inspector
  I exam"): **f07c8b8324000f1e9fa7dd8c336a8fb4** on static source,
  baked visitor + member index, app source, and baked app index;
  **6b1481d297a8e3bbd4e060c12176668b** on the webapp home source.
  Byte-identical, unmoved.

## S4 record-precision / polish notes (no surface defects)

1. **Pattern-3 census sentence overclaims.** The cure record lists
   "at real exam pace" (unscoped) among patterns occurring "0 times
   across all sources" and "0 times in the baked views". Literally,
   the string occurs in Exam System / Mini-Exam contexts (counts
   in §2). The sentence is true only under its "(unscoped)"
   qualifier read as "attached to an Exam Sim claim". Same family
   as the finder's F-02 census note in the prior round: the cure
   is real; the census wording is not exact.
2. **Source scoped-form tally differs by counting convention.**
   The cure record claims "sources 24 dash-form + 12 paren-form".
   This recheck derives 21 dash + 12 paren occurrences across
   static + app + webapp sources (generators carry 2 further dash
   instances, duplicated across the two synced tooling copies).
   The paren count matches exactly; the baked counts match
   exactly (39 + 21). Presence and plausibility are not in doubt;
   the source dash tally appears to fold in generator copies
   under a convention the record doesn't state.
3. **Scoping-insertion polish (cosmetic).** Two readout sentences
   render a trailing dash-period artifact — "…at real Exam 67
   pace —." (site members.html, app demo.html; verified in source
   and bake) — and the profile PLUS-shelf label ("Exam Sim — 50
   questions, real pace") is the least-scoped surviving label,
   mitigated by its door to the Exam-67-scoped sim page. Neither
   misleads; both are one-line polish items for any future copy
   pass, not correction-pipeline findings.

## Bottom line

The cure pass did what the finder required, at the source of truth,
and this recheck reproduces its proofs independently: FC-02/FC-03
and the UO-1 residual are CLOSED, and with them the Site Review
correction chain (review → fix → finder recheck → cure → spot
recheck) closes — zero S1/S2/S3 items open from the Full-Team Site
Review.

*Spot-recheck method note: the recheck ran in an isolated mirror
(clone at 05d399b + path-patched tooling copy + copied
node_modules); the production tree was never written to. The
mirror was scratch and has been discarded; every number above is
quoted from its outputs in this record.*
