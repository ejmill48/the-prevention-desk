# Site Review Fix Passes — Finder Recheck — 2026-10-18

Independent recheck of `Site Review Fix Passes - Results - 2026-10-18.md`
(commit c9ff1d8) against the findings in `Full-Team Site Review -
2026-10-18.md`. Method: a fresh isolated copy of the tree at HEAD
c9ff1d8 (local clone + a path-mirrored copy of the build tooling), the
full pipeline re-run in that copy (`build_all.py` → BUILD OK), every
census re-derived from the finder's own bakes, the app pricing page
rendered in jsdom, the webapp built and served locally for live
signed-out fetches, two mutation tests, and a QOTD day-math simulation.
Nothing below trusts the fixer's numbers.

## HEADLINE

**No S1/S2 refutation.** The one S1 (FC-01) and all seven S2 cures are
CONFIRMED with finder-derived evidence, including both mutation tests.

**One refutation, S3-class: FC-02 / FC-03 were NOT cured.** The fix
record claims the false ladder bullets were deleted from the pack
masters. They were not — all three false bullets (ff2, ff1, and the
"adjacent" emt instance) stand verbatim at HEAD in the DRAFT.md masters
and in the rendered *-pack.html pages, and the fix commit touched zero
files under `files/sample-pack/`. Exposure remains zero (the F1 guard
held in the finder's own bake — see below), so the findings stay open
at their filed operative severity S3; they do not escalate. But the
cure claim is false, and the items return to the correction pipeline
as NOT CURED.

**One new finding filed by this recheck (S3):** the uncured generic
"Exam Sim at true pace" copy (UO-1 residual) is broader than the fix
record's flag — it lives on 8 baked pages, not 2 (see §10).

Everything else claimed in Passes A–J is CONFIRMED, with three
S4 record-precision notes (F-02 census wording, DN-5 "one definition"
phrasing, DN-2 prose order) that carry no surface defect.

## Per-claim verdicts

### Pass A — pre-sale blockers

- **FC-01 (S1) — CONFIRMED, guard mutation-proven.** Source and baked
  app `data.js` pct census: exactly one each of **31 / 40 / 41 / 47**;
  all-access = `{price:499, list:948, pct:47}`, and
  `Math.round((1−499/948)×100) = 47`. The other three recompute clean
  (82/118→31 · 119/198→40 · 187/316→41). Rendered in jsdom, the app
  bundle cards print save 31% / 40% / 41% / 47% with dollar-exact
  savings. The new checks.js guard ("Printed bundle pct equals the
  rounded true savings (FC-01 guard)") asserts the PRINTED field per
  bundle. Mutation: flipping pct 47→45 in the finder's copy failed
  exactly that check — "all-access prints pct 45 but price/list rounds
  to 47" — 129/130; restoring returned 130/130.
- **FC-14 (S4) — CONFIRMED.** Baked buy.html blurbs are dollar-exact:
  "save $36" / "save $79" / "Save $129" ×1 each; "Save 47%" stays; no
  "save 30% / save 40%" forms remain.
- **FC-04 (S2) — CONFIRMED.** `t.price/t.months` = 0 and `"/month</b>"`
  = 0 in source and bake; rendered PLUS cards print "$39 / $65 / $89 —
  One payment — locked for the whole term." with no per-month figure
  anywhere in the rendered page.
- **FC-05 (S2) — CONFIRMED in the rendered DOM.** All 5 combined
  app cards print "PLUS members pay $53.10 (Guide) · $89.10 (System)
  (10% off)"; single-price cards print their single correct figure.
- **FC-09 (S3) — CONFIRMED.** Baked static products.html carries 9
  combined figure-form PLUS lines ("PLUS members pay $53.10 (Guide) /
  $89.10 (System)") — the six track cards + three ladder cards — plus
  the Track's "$168.30" line and single-figure lines. App: `career-track`
  carries `plusPrice:168.30` and the rendered bundle card prints "PLUS
  members pay $168.30 (10% off)"; All-Access correctly prints no PLUS
  line (never stacks).
- **FC-10 (S3) — CONFIRMED.** The priced referral card is gone from
  both surfaces ("in product credit" 0 · "referral reward" 0 ·
  "Inspectors help inspectors" 0/0).
- **FC-15 (S4) — CONFIRMED.** Baked home "Pricing, plainly" card reads
  "any 2–6 packets, $119–$319" ×1.
- **FC-02 / FC-03 (S3‡) — REFUTED. See the refutation section below.**
- **AT-1 (S2) — CONFIRMED.** "(or an accepted equivalent)" /
  "accepted equivalent" = 0 across files/site + files/app + webapp
  (app/lib/components), across the generators, and across all bakes.
- **AT-2 (S3†) — CONFIRMED.** The Doctrine forms verify in the bakes:
  ff1.html "(both desks open — their paid packets are in development)",
  emt.html "(desks open — paid packets in development)", and the app
  home strips ("HazMat desks — Awareness and Operations — are open,
  with their paid packets in development" · "HazMat desks are open —
  Practicals, Test Day pages, and the ERG drill are live…"). Remaining
  "in development" instances are packet-level (D/O bank, HazMat
  packets) — the approved forms.
- **AT-3 (S3†) — CONFIRMED.** about.html meta description AND
  og:description both carry the approved plural lede verbatim ("exam
  prep built by fire-service professionals — … still work Operations
  as Firefighter/EMTs"); the singular form = 0 in the bake; the
  products.html EMT card is pluralized ("written by fire-service
  instructors…").

### Pass B — FC-06

- **CONFIRMED; the no-fork reconciliation is sound.** The catalog
  record supports waitlist-only presentation, and the surfaces now
  match it. Static: `item=sprint` = 0 in the baked visitor + app
  views; the products card keeps its waitlist form ("First cohort
  forms at 10 seats" ×1, "Join the waitlist" form + wait-note present,
  "See Sprint purchase options" = 0); qa reports the buy table at
  **34 items** (35 − sprint). App pricing: waitlist-only card verified
  ("First cohort forms at 10 seats" ×2: section intro + card). Webapp:
  `lib/products.ts` keeps the ruled entry (kind "sprint"); the served
  built /products page renders "Join the Sprint waitlist" ×2 and
  "First cohort forms at 10 seats", with no buy control and no
  checkout/LS anchor anywhere in the signed-out HTML (the 5 bare
  "checkout" strings are BYOB copy in serialized data — "You name the
  certifications at checkout" — descriptive text, not a path).

### Pass C — FC-07 + FC-12

- **FC-07 (S2) — CONFIRMED, harness mutation-proven.** Baked visitor
  buy.html: account CTA "Create your free account" ×1,
  `signup?next=%2Fproducts` ×1, "Continue to checkout" = 0,
  checkoutBtn = 0. Mutation: replacing the CTA text with "Continue to
  checkout" in the generated buy.html made qa.py exit 1 ("buy.html
  runtime: account CTA missing"); regenerating via buy_gen.py restored
  qa.py to exit 0, ALL CHECKS PASSED. The rewritten harness asserts
  the new contract (CTA + href present; checkout/upsell strings
  banned) and bites.
- **FC-12 (S3) — CONFIRMED.** "Recommended for this step" ×1 in the
  baked detail view; "Other ways to buy" = 0; "Compare everything on
  Products" ×1.

### Pass D — Corner, upgrades, roadmap prices, test page

- **FC-08 (S2) — CONFIRMED, including the precision note (adjudicated
  below).** Baked app help-now.html: renderQOTD 0 · PRODUCTS 0 ·
  product-cards 0 · data.js/bank.js/qotd-pool.js includes 0 · zero
  price tokens on the page; remaining scripts are vault.js + app.js +
  analytics.js. The adjacent departments.html strip verifies the same
  way (all three censuses 0, same script set).
- **FC-11 (S3) — CONFIRMED.** "Codes live inside" = 0; the card states
  the account-automatic mechanism ("no codes, no coupons" ×1) and
  renders both buy controls ("Buy owner upgrade — next Guide $39" /
  "Buy owner upgrade — Exam System $69").
- **FC-13 (S4) — CONFIRMED.** App departments CFPS card reads "decided,
  in build" with "pricing prints when it opens" ×1; "$79 Guide" = 0;
  CFPS price figures = 0 on the static bake and the served webapp
  output as well.
- **F-08 / P-06 (S4) — CONFIRMED.** tests.html is absent from the app
  SW precache (source sw.js and baked sw.js), absent from the baked
  app, and absent from prevention-desk-app.zip. **Record-only, as the
  fixer stated:** checks.js still sits in the SW CORE precache and
  still ships in the bake — orphaned precache weight now that its
  runner page is de-shipped. Platform's call; no verdict taken.

### Pass E — copy vs behavior

- **F-01 (S3) — CONFIRMED** (spot-derived on the cert pages): the Desk
  Check intro now promises "your score plus your strongest and weakest
  domains, right on this page" in the baked cert pages.
- **F-02 (S3) — CONFIRMED in substance; census wording REFUTED at S4
  precision.** The pre-game `<p class="joinvisitor">` element is gone
  from all six baked cert pages (0/6) and from every baked HTML page.
  The record's census "joinvisitor = 0 across the visitor bake" is not
  exact: 4 selector mentions remain in baked styles.css
  (`body.tier-member .joinvisitor, body.tier-plus .joinvisitor` — the
  tier-hiding rule that suppresses visitor-only elements for signed-in
  tiers). Dead-but-harmless stylesheet residue; no rendered banner
  exists. The cure is real; the census sentence overclaims.
- **F-03 (S3) — CONFIRMED.** "each full 15-question sample —
  playable whole, free" ×1 on the baked home; "a playable taste" = 0.
- **F-04 (S3) — CONFIRMED.** "The archive begins October 16, 2026…"
  ×1 on the baked site archive and ×1 on the baked app archive.
- **F-06 (S3) — CONFIRMED.** Baked visitor pages carry the lock note +
  Join free door (glossary ×1 · calculators ×3 · study-plan ×1); the
  scrub markers (M_GLOSS / M_PLAN / M_CALC) remain absent; the
  calculators lede reads "Free for members" ("Free to use" = 0).
- **DN-3 (S3) — CONFIRMED.** Both hero ledes open with the M1 triad:
  "Exam prep, hands-on training, and career support — built by
  fire-service professionals — …" (baked static index ×1; webapp
  `app/page.tsx` ×1).

### Pass F — webapp parity

- **F-05 (S3) — CONFIRMED live.** Against the finder's own built +
  served webapp, a signed-out GET /library serialized **0 of the 14**
  glossary terms from `data/glossary.json`; the Glossary section is
  present carrying the locknote + Join free door. Terms are never
  serialized signed-out, as claimed.
- **F-07 (S3) — CONFIRMED.** The TUTORSEC-form block ("🎓 Ask the
  Desk — the Desk's tutor") is present ×1 on baked members.html and
  ×1 on baked games.html.
- **P-02 (S3) — CONFIRMED live.** not-found.tsx / error.tsx ship; a
  nonsense path on the finder's server returned 404 with the branded
  surface ("404 — not at this Desk · That page isn't here" — curly
  apostrophe — with Desk chrome and home/products doors), no framework
  default text.

### Pass G — design seams

- **DN-1 (S3) — CONFIRMED.** Baked app header and bottom nav both read
  Home · Pricing · Demo · Library · Departments · Profile, label
  "Departments" in both bars; ">Depts</a>" = 0 across the baked app.
  The stated residual (chrome still hand-copied; F-ARCH owns
  convergence) is accurate.
- **DN-2 (S3) — CONFIRMED in substance; one S4 prose note.** Baked app
  home heading order: Start where you are → (Today's Mission cluster,
  immediately after the Start cards) → The math, and the proof →
  Question of the Day → whole-Desk explainer → Ask the Desk → Two
  pathways, one desk → Practicals → Built for the prevention side →
  The product line → What members get. Pathways and Practicals sit at
  their cured late positions, and the MB-3 cure (mission cluster on
  the first screen) holds. Prose note: the record's listed order puts
  QOTD before math+proof; in the bake the QOTD *section* follows the
  math+proof section (the mission cluster's QOTD door is what sits
  early). The cure's own terms — Pathways/Practicals positions,
  mission cluster, §6d documentation — all hold; the sequence sentence
  is imprecise in one adjacent pair.
- **DN-4 (S4) — CONFIRMED.** Inline `.homecta{` = 0 on baked site
  index and app pricing; the component lives in both baked
  stylesheets (5 rule mentions each).
- **DN-5 (S4) — CONFIRMED in substance; phrasing note.** Exactly one
  `.card` rule now governs border-top (6px ember) and cursor — the
  silent-override duplicate is gone; `.card.acc-*{border-left` = 0 in
  both baked stylesheets. "Collapsed to ONE definition" is loose: a
  radius/shadow token rule and a media-query padding rule for `.card`
  remain as separate, non-conflicting property sets. The defect class
  (duplicate definitions silently overriding the same properties) is
  cured.
- **DN-6 (S4) — CONFIRMED.** The baked app home carries
  `<h2>Start where you are</h2>` ×1 and the Start cards no longer
  render as h2s.

### Pass H — mobile parity

- **MB-1 (S3) — CONFIRMED.** `viewport-fit=cover` on **53/53** baked
  visitor pages (the finder's count, matching the claim); safe-area
  terms present in the baked site CSS (3 hits incl. bottomnav
  padding/spacer).
- **MB-2 (S3) — CONFIRMED.** `--tap:44px` in the baked site CSS with
  min-height tap rules on header nav; app styles.css carries
  `min-height:var(--tap)` for header nav; webapp globals.css
  `.mainnav a` carries `min-height: var(--tap)` (line 146).
- **MB-3 (S3) — CONFIRMED** via DN-2: the Today's Mission cluster sits
  immediately after the Start cards in the baked app home, its
  segments dooring QOTD / deck / sprint; the bottom-nav non-reallocation
  reasoning is the finding's own call and is recorded in the fix
  record.
- **MB-4 (S4) — CONFIRMED.** `-webkit-touch-callout` present in both
  baked stylesheets; `.tablewrap` wraps the tables on posters.html
  (×4) and practicals.html (×1).

### Pass I — performance

- **P-01 (S2) — CONFIRMED to the sized scope; the residual is honestly
  flagged and real.** Bytes re-measured on the finder's bake: source
  pool 430,546 B (both surfaces) → baked static tiers **40,025 B**
  (public engine, window variant) → baked app **5,986 B** (today-only
  variant). Day-math simulation against the canonical 480-question
  pool: the window engine's `pdQotdFor` agrees with the canonical draw
  on **13/13** simulated days (epoch days 20740–20752), both engines'
  embedded `PD_QOTD_TODAY` (day 20745) match the canonical pick, and
  the arithmetic draw ((day−20742)×89 mod 480) verifies directly.
  Referrer sets are exactly as claimed (static: 6 cert pages + home +
  qotd.html; app: home + archive + tutor; both SWs precache the slim
  file). The static window-vs-today-only residual is an architecture
  call for Platform, correctly not invented in this pass.
- **P-04 (S4) — CONFIRMED in the shipped code.** Site SW install:
  CRITICAL set (`./`, index.html, offline.html, styles.css) via strict
  addAll + CORE added tolerantly per-file; fetch handler falls back to
  offline.html for navigations only and returns a 504 Response for
  other failed GETs; the app SW carries the same 504 behavior. The new
  offline.html is baked and precached.
- **P-05 (S4) — CONFIRMED.** Baked sitemap.xml = **50 locs**, including
  hazmat-practicals.html and hazmat-erg-drill.html.

### Pass J — records & facts

- **AT-4 (S4) — CARRIED, faithfully.** No pre-launch action was claimed
  or taken; nothing printed changed. The carry matches the finding's
  own terms.
- **AT-5 (S4) — CONFIRMED.** `files/Currency Register.md` §3 carries
  EX-NFPA-08 and EX-NFPA-09 in the register's format.
- **UO-1 — fact resolution CONFIRMED; webapp cure CONFIRMED; the
  flagged residual is REAL and broader than flagged (new S3,
  §10).** The Exam Sim is FI-II-only in code: the sim page 404s for
  every cert except fi2 (`cert !== "fi2") notFound()`) and
  `timedBank()` is the FI-II timed bank. The three webapp PLUS entries
  now read "50-question Exam Sim — Fire Inspector II, at real Exam 67
  pace" in source and in the served built output; the old unscoped
  label = 0 served.

## REFUTATION — FC-02 / FC-03 not cured (S3)

The fix record states: "The false ladder bullet is deleted from
`ff2-pack.html` … and from `ff1-pack.html` … `emt-pack.html` carried a
third false variant … bullet deleted." Finder evidence, all at HEAD
c9ff1d8:

1. The fix commit touched **zero** files under `files/sample-pack/` —
   the DRAFT.md documents are the masters of truth (build_pack.py
   renders the *-pack.html pages from them), and none was edited.
2. All three false bullets stand verbatim at HEAD in the masters:
   - FF-II DRAFT.md: "own the Firefighter I guide and the Firefighter
     II guide drops to $39 — and the Full Career Track (both
     Operations guides + both systems) is $187 against a $316 list."
   - FF-I DRAFT.md: "the Firefighter II guide drops to $39 when it
     launches — the Operations ladder climbs the same way the
     Prevention ladder does."
   - EMT DRAFT.md: "EMT guide owners stepping up to Firefighter I get
     that guide at a discount. The Operations Track bundle (EMT +
     Firefighter I guides and systems) saves against buying each
     title alone."
3. The rendered pages carry them too (census 1 each in ff2-pack.html,
   ff1-pack.html, emt-pack.html at HEAD). The fix commit's only change
   to each pack page was the MB-1 `viewport-fit=cover` meta line (the
   pages are single-line files: 1 insertion + 1 deletion each).
4. The companion claim about the inspector masters is accurate: the
   fi2/fi1/cfi DRAFTs carry the TRUE ladder bullet ("Inspector I
   owners get the Inspector II guide for $39. The Full Career Track
   (both guides + both systems) is $187 against a $316 list") and were
   untouched.
5. **Exposure check (the reason this stays S3):** the PACK_MASTERS
   guard is intact and untouched in its operative lines — the finder's
   own pipeline run excluded all six masters, the F1 guard passed, and
   the masters appear **nowhere** in any baked view or ZIP (the only
   *-pack.html files shipped are the legitimate sample-pack.html index
   pages). Zero shipped exposure, exactly as the review filed it.

Disposition: FC-02 and FC-03 (including the emt instance) return to
the correction pipeline as OPEN at S3. The cure must land in the
DRAFT.md masters; editing the rendered pages alone would be
regenerated away by build_pack.py.

## ADJUDICATION — the FC-08 vault.js precision note: CONFIRMED

The fixer restored vault.js to help-now.html after the app suite
failed 129/130 on its absence, claiming it is the F3 security/licensing
loader, not commerce code. Verified on the merits:

- **What vault.js is:** the F3 vault loader (16,430 B) — it decrypts
  the AES-256-GCM tier envelopes (member/PLUS datasets) client-side,
  obtaining keys only from the authenticated /api/app/unlock endpoint,
  and settles "locked" with no key, no cache, no endpoint. It contains
  no product catalog, no prices, no checkout path, no buy controls.
- **What it can render:** only element-gated DOM writes — archive
  cards into `#archcards`, today's QOTD into `#qotd` (only if the
  element exists AND a separately-defined `window.renderQOTD` exists),
  tier classes on `<body>`, and `[data-licensed-to]` labels. On the
  baked Corner page none of the content elements exist, the string
  "renderQOTD" occurs 0 times in the page (the function is never
  defined there), and the page carries zero price tokens. The loader
  is functionally inert on the Corner page beyond tier-class settling.
- **Why its presence is load-bearing:** the suite's named F3 contract
  — "F3: keyed features boot through PDVault (demo/library/tests/sw
  wired)" in tests/run-tests.mjs — asserts `src="vault.js"` on all
  eight app pages, help-now.html enumerated. Its absence fails the
  suite, exactly as the fixer reported. The Corner's own charter check
  ("Help Now is native, offline-cached, and sells nothing," banning
  "Buy the" / "PLUS layer" / "pitch.html" / "Investor") passes with
  vault.js present — the charter's zero is commerce, and vault.js is
  not commerce code.

The note stands as written. The FC-08 cure (copied home commerce
scripts stripped) is complete; vault.js remaining is correct.

## NEW FINDING — UO-1 residual, generic Exam Sim copy (S3)

Filed by this recheck, per the brief's item (10). The fix record
flagged the generic "Exam Sim at true pace" member-benefit copy on
"static products.html and app pricing" as uncured. The actual instance
set in the baked views is **8 pages**: all six cert pages (ff1, ff2,
emt, fi1, fi2, cfi) + static products.html + app pricing.html.

Judgment: the PLUS Exam Sim is FI-II-only in code (sim route 404s for
cert ≠ fi2; the bank behind it is the FI-II timed bank). On fi2.html
the sentence is accurate. On the other five cert pages the sentence
sits inside the desk-scoped PLUS pitch ("…and 10% off **this desk's**
Guide, Exam System, and the Career Track") where every neighboring
benefit is desk-specific — a candidate on the EMT or FF-I page reads
"the full 50-question Exam Sim at true pace" as a benefit for their
desk, and none exists. On products.html (PLUS card + compare row) and
app pricing.html (PLUS lede) the same unscoped form presents the sim
as a general PLUS inclusion — precisely the claim form this same pass
cured on the webapp under UO-1. That is a paid-tier benefit
misdescription by omission on money surfaces: **S3**. Cure form is
already approved by precedent: the webapp's scoped label ("50-question
Exam Sim — Fire Inspector II, at real Exam 67 pace") or an equivalent
FI-II scoping on each instance.

## Invariants (finder-derived)

- **Pipeline in the finder's isolated copy: BUILD OK** — qa.py ALL
  CHECKS PASSED (including the rewritten buy harness), baked a11y
  guard 168 pages / 147 aria-live regions (floor 132), F1 + F3 guards
  passed, ZIPs fresh.
- **App suite: 130/130** — in the pipeline run, standalone, and after
  the FC-01 mutation restore.
- **Webapp `npm run build`: green** in the finder's copy; the built
  app served locally for the /products, /library, and 404 checks.
- **Solo battery at standing counts**, zero failures: tei 106 ·
  tutor 74 · voucher 22 · deletion 39 · runstate 89 · tierfix 38 ·
  profile-library 76 · rank10 60 · tutor-eval harness 124/124 (frozen
  v1 113/113 + addendum) · missdeck and trustfix green. (The retention
  battery's widget-tsc step reproduces the known pre-existing TS2591
  failure over lib/auth* — a type-definitions gap documented before
  this pass and outside its claims; the fix record's battery claim
  does not include retention.)
- **Codie md5 reproduced by the finder's own extraction** (span:
  review heading "An Exceptional Study Resource" → "passed her ICC
  Fire Inspector I exam"): **f07c8b8324000f1e9fa7dd8c336a8fb4** on
  static source, baked visitor + member index, app source, and baked
  app index; **6b1481d297a8e3bbd4e060c12176668b** on the webapp home
  source. Byte-identical, unmoved.

## Bottom line

Passes A–J are confirmed with one exception and one addition:
**FC-02/FC-03 are not cured** (S3, masters still carry the false
ladder bullets verbatim; guard intact, exposure zero) and the
**UO-1 residual files as a new S3** on 8 baked pages. The pre-sale
blocker set (FC-01, FC-04, FC-05, FC-08, AT-1), the FC-06 waitlist
reconciliation, the FC-07 account gate, and the P-01 payload cure all
hold under independent re-derivation, mutation testing, rendered-DOM
checks, and live signed-out fetches. The manager sign-off question is
not this recheck's to answer; the correction pipeline owns the two
open S3s.

*Finder method note: the recheck ran in an isolated mirror
(clone at c9ff1d8 + path-patched tooling copy + copied node_modules);
the production tree was never written to. The mirror was scratch and
has been discarded; every number above is quoted from its outputs in
this record.*
