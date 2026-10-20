# Site Review Fix Passes — Results — 2026-10-18

Implements the Full-Team Site Review's correction hand-off (Passes A–J;
evidence base `Full-Team Site Review - 2026-10-18.md`, a7a51ab +
synthesis ed0af92). Method, per pipeline law: generators are the source
of truth (`~/workspace/tmp-build/`, synced to
`hidden_files/build-tooling/`), the sync rule was held (static + app +
webapp), ruled catalog prices are unchanged except where a finding is
itself a price-copy correction, and every census below was re-derived
from the BAKES (`tmp-build/views/`), not from sources. This record
states claims; it does not grade them — the finder recheck follows
separately.

## Proofs

- **Pipeline:** `python3 ~/workspace/tmp-build/build_all.py` → **BUILD
  OK — all suites green** (qa.py incl. the rewritten buy runtime
  harness, tier censuses, F3 vault guard, baked a11y guard 168 pages,
  ZIPs fresh).
- **App suite:** **130/130** (129 standing + 1 new FC-01 guard test).
- **Solo battery, hardened harness, standing counts, zero failures:**
  tei 106 · tutor 74 · voucher 22 · deletion 39 · runstate 89 ·
  tierfix 38 · profile-library 76 · rank10 60.
- **Webapp:** `npm run build` green (type-checks the F-05/FC-06/P-02
  surfaces).
- **Codie:** byte-identical and unmoved — `git diff` on the three
  Codie-bearing sources (site index, app index, webapp home) contains
  no Codie line; the review text was in none of this pass's hunks.

## Pass A — pre-sale blockers

- **FC-01 (S1) — CURED.** `files/app/data.js` all-access `pct:45` →
  **47** (true savings 47.36%). Guard gap closed: `files/app/checks.js`
  gains "Printed bundle pct equals the rounded true savings (FC-01
  guard)" — for EVERY bundle it asserts `b.pct ===
  Math.round((1 - price/list) * 100)` against the printed field, not a
  computed floor. Baked app data.js pct census: **31 / 40 / 41 / 47**.
- **FC-14 (S4) — CURED.** Nearest-whole-% rule adopted in app data.js
  (guides-bundle 30→31, career-track 40→41; systems-bundle 40 stays,
  true 39.90). Static buy blurbs converted to the DA-10 dollar-exact
  form in `buy_gen.py`: guides "save 30%" → **save $36** · systems
  "save 40%" → **save $79** · career-track "Save 40%" → **Save $129**
  (all-access "Save 47%" stays — true). The pricing renderer's stale
  "house % label — do not recompute" comment now cites the asserted
  rule.
- **FC-04 (S2) — CURED.** App PLUS cards print term prices only: the
  `money(t.price/t.months)+"/month"` element is removed from the
  pricing renderer ("One payment — locked for the whole term.").
  Census on the bake: `t.price/t.months` = 0, `"/month</b>"` = 0 on app
  pricing.
- **FC-05 (S2) — CURED.** Combined product cards (price + altPrice)
  now print BOTH PLUS prices: "PLUS members pay $53.10 (Guide) ·
  $89.10 (System) (10% off)". Single-price cards unchanged.
- **FC-09 (S3) — CURED.** Static products.html: the six track cards'
  figure-less PLUS sentence → "PLUS members pay $53.10 (Guide) /
  $89.10 (System) — 10% off"; PLUS lines added to the three combined
  ladder cards that lacked them (FI-I Full Ladder · EMT Study System ·
  FF-I Study System). Baked census: **9 figure-form PLUS lines**. App:
  `career-track` gains `plusPrice:168.30` in data.js and the bundle
  renderer prints the PLUS line when present (Track only — PLUS never
  stacks on other bundles).
- **FC-10 (S3) — CURED.** The priced referral card ("10% / $10") is
  removed from BOTH surfaces that carried it (static products.html,
  app pricing.html). The referral program stays roadmap-only (Arc E
  trigger); nothing prints its terms. Baked census: "$10 in product
  credit" = 0, app "$10 referral reward" gone with the card.
- **FC-15 (S4) — CURED.** Static home pricing card: "any 2 packets
  $119, any 3 $169" → **"any 2–6 packets, $119–$319"**.
- **FC-02 / FC-03 (S3‡) — CURED in the masters.** The false ladder
  bullet is deleted from `ff2-pack.html` ("…the Full Career Track
  (both Operations guides + both systems) $187 against a $316 list")
  and from `ff1-pack.html` ("the Firefighter II guide drops to $39
  when it launches"). The cfi/fi1/fi2 masters carry the TRUE form of
  the same bullet (the $39 ladder is the inspector ladder) and are
  untouched. The bake's fail-closed PACK_MASTERS guard is untouched;
  shipped exposure was and remains zero. **Adjacent instance, same
  family, cured the same way:** `emt-pack.html` carried a third false
  variant ("EMT guide owners stepping up to Firefighter I get that
  guide at a discount. The Operations Track bundle…") — no such ladder
  or bundle exists; bullet deleted. Flagged here for the finder.
- **AT-1 (S2) — CURED.** `gen_certs.py` cert metadata: "(or an
  accepted equivalent)" deleted from the FI-II gate sentence — "if you
  have not cleared Exam 66, start there." Census: **"accepted
  equivalent" = 0** across site + app + webapp + all four bakes.
- **AT-2 (S3†) — VERIFIED ALREADY CURED** by the Doctrine Fix Pass
  (FIX-12) in the approved forms; re-verified in this pass's sources
  and bakes (ff1.html "(both desks open — their paid packets are in
  development)" · emt.html "(desks open — paid packets in
  development)" · app + webapp strips). No desk-level "in development"
  HazMat phrasing remains.
- **AT-3 (S3†) — CURED.** `files/site/about.html` meta description AND
  og:description now carry the approved plural lede ("exam prep built
  by fire-service professionals — NFPA and ICC certified fire
  inspectors and instructors with 18+ years in the fire service and 14
  years teaching it — who started as Firefighter/EMTs, worked up
  through Driver/Operator and Acting Captain, and still work
  Operations as Firefighter/EMTs"). Secondary instance pluralized:
  products.html EMT card "written by a fire-service instructor who
  taught EMT students for years" → "written by fire-service
  instructors who have taught EMT students for years".

## Pass B — FC-06 reconciled against the ruled catalog (no Eric fork)

The catalog record is unambiguous, so the cure proceeded: Catalog
Roadmap §4.7 (Eric-approved offer) rules the Sprint Challenge at
**$149** (Track-owner seat $49, quarterly cohorts, enrollment closes
the Friday before the cohort starts); Pricing Review R1 KEEPS Sprint
$149 unanimously; R4 defers ONLY the delivery-spec question ($49
async/group-only vs $69 if any 1:1 SME time) to the Sprint build; the
Launch Sitting Checklist rules Sprint LS variants DEFERRED with manual
fulfillment and "buttons stay in the honest pre-launch state"; the
navigation design census rules the presentation: priced WAITLIST,
"First cohort forms at 10 seats", no leaderboard promise. Cure =
priced waitlist everywhere, no purchasable SKU presentation, no
checkout path:

- `buy_gen.py`: `ITEMS['sprint']` removed entirely, and 'sprint'
  removed from all three options lists that referenced it
  (career-track, all-access, the career-track override — a dangling
  reference would have crashed `card()`). Buy table 35 → 34 items;
  qa.py's dynamic cross-check (linked ⊆ ITEMS) passes on the new
  table.
- Static products.html: the sprint card keeps its waitlist form; its
  `<a class="btn" href="buy.html?item=sprint">See Sprint purchase
  options</a>` is removed. Baked census: `item=sprint` = 0.
- App pricing.html: the sprint card was already waitlist-only (form +
  reveal note, no buy control) — verified, unchanged.
- Webapp: `lib/products.ts` keeps the ruled entry (price + waitlist
  blurb); `app/products/page.tsx` now renders kind "sprint" as a
  waitlist card — "Join the Sprint waitlist" account door (A1
  `authHref("/signup", "/products")`) + "First cohort forms at 10
  seats — the Sprint is not on sale yet, and nobody is charged today"
  — instead of a BuyButton. Build green.
- The $49/$69 delivery-spec question (R4) is untouched — it belongs to
  the Sprint build, not to presentation.

## Pass C — FC-07 + FC-12 (buy_gen.py)

- **FC-07 (S2) — CURED.** The static buy detail view no longer renders
  an unconditional "Continue to checkout" button or the hidden
  checkout-note reveal. Following the webapp's A1 pattern it renders
  an always-visible account CTA — "Create your free account — $X" →
  `https://thepreventiondesk.com/signup?next=%2Fproducts` — plus the
  account note adapted from the webapp's ("Purchases live on your free
  account — that is what attaches this to your library the moment you
  pay. Create it, or log in, and you will land on the products page
  with live buy buttons — same prices, same terms as this page.").
  The checkoutBtn/checkoutNote JS is deleted. **Bake proof (visitor
  tier):** account CTA present ×1 · "Continue to checkout" = 0 ·
  checkoutBtn = 0. qa.py's buy runtime harness now asserts the new
  contract (CTA + signup href present; no checkout strings; exactly
  one recommendation; compare link present) and passes in the
  pipeline.
- **FC-12 (S3) — CURED.** The detail view renders ONLY options[0] as
  the one recommendation under "Recommended for this step" plus a
  plain "Compare everything on Products →" link. The 2–6-card "Other
  ways to buy — compare and save" grid is gone from detail views (the
  no-item index grid stays — it is the directory, not an upsell).

## Pass D — Corner, upgrades, roadmap prices, test page

- **FC-08 (S2) — CURED.** `files/app/help-now.html`: ALL copied home
  scripts removed — the streak script, the commerce block
  (`renderQOTD("qotd")` + the priced `PRODUCTS.slice(0,3)` cards), the
  homestats block, the home-readiness script, the Today's Mission
  script — and the now-dead includes (data.js / bank.js /
  qotd-pool.js) with them. Baked census: renderQOTD = 0 · PRODUCTS =
  0 · product-cards = 0 on the Corner page. **Precision note:**
  vault.js was restored to the page after the first pipeline run —
  the app suite's F3 wiring contract requires every app page to boot
  the vault loader (it is the security/licensing loader, not commerce
  code; the suite failed on its absence, 129/130 → restored → 130/130).
  **Adjacent instance, same class, cured the same way:**
  `files/app/departments.html` carried the identical copied script set
  against elements that do not exist on that page (all eight target
  ids absent) — stripped; it keeps vault.js + app.js and gains a
  correct bottomnav active marker (index 4, Departments; the copied
  block had been marking Home).
- **FC-11 (S3) — CURED.** App pricing "Owner upgrades" card: the
  "Codes live inside the product you already own" sentence is deleted;
  the card now states the true mechanism ("Owner pricing is automatic
  on your account — no codes, no coupons") and carries buy controls in
  the app idiom: "Buy owner upgrade — next Guide $39" / "Buy owner
  upgrade — Exam System $69" (buyItem labels; `UPGRADES` in data.js).
- **FC-13 (S4) — CURED.** App departments CFPS card no longer prints
  "$79 Guide / $119 System": "…decided and in build — pricing prints
  when it opens for order. No order button until it exists — the Desk
  List hears first." Baked census: the figures = 0. (No site/webapp
  surface printed them — re-verified.)
- **F-08 / P-06 (S4) — CURED.** tests.html leaves the shipped app two
  ways: (1) removed from the app SW CORE precache (`files/app/sw.js`);
  (2) excluded from the app bake in `build_all.py` (mirroring the
  tests/ exclusion; the F3-era "NOT excluded" comment is superseded in
  place with the F-08 citation). The suite's page list in
  `tests/run-tests.mjs` drops tests.html (renamed assertion: "All 5
  checked product pages exist"). Baked census: tests.html absent from
  the baked app AND from `prevention-desk-app.zip`. **Adjacent
  observation for Platform (not cured):** `checks.js` — the test
  assertions file — still sits in the app SW CORE precache and still
  ships in the bake; with its runner page de-shipped it is orphaned
  precache weight. Named here; removal is Platform's call.

## Pass E — copy vs behavior

- **F-01 (S3) — CURED** (`gen_certs.py`): the Desk Check intro now
  promises exactly what an unsaved visitor gets — "your score plus
  your strongest and weakest domains, right on this page" — with the
  following sentence (already present) carrying the save-to-library
  line for the full per-domain report.
- **F-02 (S3) — CURED** (`gen_certs.py`): the pre-game
  `<p class="joinvisitor">` line is deleted from the cert template.
  Baked census: joinvisitor = 0 across the visitor bake. The
  post-artifact invitation (end screen + below-game join band) is
  untouched.
- **F-03 (S3) — CURED.** Static home Visitors card: "a playable taste
  of each 15-question sample" → "each full 15-question sample —
  playable whole, free".
- **F-04 (S3) — CURED.** The archive start-date sentence ("The archive
  begins October 16, 2026 — the first day of the one-question system;
  there are no earlier entries, and the Desk does not backdate.") is
  added to BOTH archive intros: the site archive (`gen_certs.py`) and
  the app archive shell (`gen_qotd.py`). Baked census: present ×1 on
  each.
- **F-06 (S3) — CURED.** (1) calculators.html lede "Free to use" →
  "Free for members". (2) `tier_scrub._empty_member_live` now injects
  the lock note + Join free door INTO THE VISITOR BAKE at the wrapper
  level (text mirrors view.js `NOTES.member.visitor` verbatim + the
  C1 button, href profile.html). Baked census: note + door present on
  glossary.html ×1, calculators.html ×3 (three member-locked cards),
  study-plan.html ×1; the scrub census markers (M_GLOSS / M_PLAN /
  M_CALC) remain absent and the fail-closed scrub is unchanged.
  (3) `view_template.js` skips its runtime append when the wrapper
  already contains a `.locknote` — no double notes; member/plus views
  are unaffected (nothing is baked into their bytes).
- **DN-3 (S3) — CURED.** Both money-surface hero ledes now open with
  the M1 triad, assembled only from approved copy: static index lede
  and webapp `app/page.tsx` hero lede both begin "Exam prep, hands-on
  training, and career support — built by fire-service
  professionals — …" with the existing clauses following unchanged.

## Pass F — webapp parity

- **F-05 (S3) — CURED.** `webapp/app/library/page.tsx` gains a
  member-gated Glossary section mirroring `app/calculators/page.tsx`'s
  gate exactly (async server component + `await connection()` +
  `getServerAccess()`): signed-out → locknote with Join free / Log in
  and the terms are never serialized to the response; signed-in → all
  14 terms rendered server-side from `data/glossary.json`
  (term / definition / tested). Build green.
- **F-07 (S3) — CURED.** members.html and games.html each gain the
  named TUTORSEC-form block ("🎓 Ask the Desk — the Desk's tutor",
  door `../app/tutor.html`, "Continues in the Desk app") — the same
  form the Doctrine pass placed on every cert page. Baked census:
  present on both.
- **P-02 (S3) — CURED.** `webapp/app/not-found.tsx` (branded 404:
  "That page isn't here" + home/products doors) and
  `webapp/app/error.tsx` (client component; branded error surface
  with Try again + home; states plainly that account/library/work are
  untouched). No framework text reaches a candidate on either.

## Pass G — design seams

- **DN-1 (S3) — CURED.** Both app bars unified on all 10 app pages to
  Home · Pricing · Demo · Library · Departments · Profile with the
  label "Departments" in both (header Profile/Departments swap +
  bottomnav "Depts" → "Departments"; `gen_qotd.py`'s emitted chrome
  fixed at the generator too). Baked census: ">Depts</a>" = 0;
  bottomnav active indices are unaffected (Departments stays index 4).
  **Residual, stated honestly:** the app chrome remains hand-copied
  per page — order and labels are unified, but no single-source
  generator owns it; convergence belongs to the F-ARCH rank.
- **DN-2 (S3) — CURED.** App home reordered: hero (with Start) ·
  strip · **readiness/streak/Today's Mission cluster** (moved to
  immediately after the Start cards — the MB-3 cure) · QOTD ·
  math+proof (Codie byte-identical inside it, unmoved) · whole-Desk
  explainer · Ask the Desk · **Pathways** (step-10 position) ·
  **Practicals** (step-12 position) · Built for the prevention side ·
  product line · What members get. Order verified by position census
  on the source and the bake. The §6d app renderings are documented
  in an HTML comment on the page (How it works = whole-Desk explainer
  · Pricing plainly = Pricing page + product line · FAQ = Library ·
  Profession = the Profession door card inside Start).
- **DN-4 (S4) — CURED.** `.homecta` is now ONE component definition in
  each stylesheet (site styles.css + app styles.css, each surface's
  own bottom offset and z-index preserved); both page-local inline
  `<style>` blocks are removed (site index, app pricing); the markup
  divs are unchanged; one shared spacer value (`.homectasp`
  height:56px) on both surfaces. Baked census: inline `.homecta{` =
  0 on both pages; component present in both baked stylesheets.
- **DN-5 (S4) — CURED.** `.card` collapsed to ONE definition per
  stylesheet carrying the effective cascade (border-top:6px solid
  var(--ember) + cursor:default folded in); the duplicate cursor and
  border-top rules deleted; the `.card.acc-*` border-left accent
  block deleted from both stylesheets (site 6 rules, app 9 rules) —
  one accent mechanism remains: the top border, with the acc
  border-top-color rules and the status/badge accents untouched.
  Baked census: `.card.acc-*{border-left` = 0 in both. The site/app
  stylesheet fork itself is NOT converged here (rank 24, as filed).
- **DN-6 (S4) — CURED.** App home: the six Start card headings are
  demoted h2 → h3 and the cards (lines 21–27 region) are wrapped in a
  `<section>` headed `<h2>Start where you are</h2>` — matching
  static/webapp.

## Pass H — mobile parity

- **MB-1 (S3) — CURED.** `viewport-fit=cover` added to all 58 site
  source pages AND the five generator templates that emit the meta
  (buy_gen, gen_certs, gen_flashcards, gen_studyplan, build_pack).
  Baked census: **53/53 baked visitor pages carry it** (the baked set
  excludes the pack masters by the F1 guard). Site `.pd-bottomnav`
  gains safe-area terms (link padding-bottom and body spacer both
  `calc(... + env(safe-area-inset-bottom))`).
- **MB-2 (S3) — CURED.** `min-height:var(--tap)` + inline-flex
  centering applied to header nav links on all three surfaces: site
  styles.css (`header nav a, .certbar a`, with `--tap:44px` added to
  the site :root), app styles.css (`header nav a`), webapp
  globals.css (`.mainnav a`; the certbar/tabs pattern it mirrors was
  already there).
- **MB-3 (S3) — CURED** by the DN-2 reorder: the Today's Mission
  cluster now sits on the first screen (immediately after the Start
  cards); its segments already door QOTD / deck / sprint. The
  bottom-nav slot itself was NOT reallocated — the six destinations
  are the app's primary nav and the mission's own segments carry the
  session doors; reasoning recorded here per the finding's terms.
- **MB-4 (S4) — CURED.** Both stylesheets gain `-webkit-touch-callout:
  none` on interactive chrome (nav a, .btn, .gbtn, card links), the
  site stylesheet gains the `img{max-width:100%}` guard (the app
  already carried `img,svg{max-width:100%}`), and `.tablewrap{
  overflow-x:auto}` is defined in both, with the tables on the only
  two table pages wrapped: posters.html (4 tables) and
  practicals.html (1 table).

## Pass I — performance

- **P-01 (S2) — CURED to the record's sized scope, residual flagged.**
  The lane measured the SOURCE pool; the bake is where payload is
  decided, and the post-F-08 bake never shipped the pool. Measured
  on this pass's bake:

  | Surface | Before (source include) | Shipped after |
  |---|---|---|
  | files/site + files/app `qotd-pool.js` (source) | 430,546 B | 430,546 B (dev source; never hosted) |
  | Baked static tiers (visitor/member/plus) | — | **40,025 B** public engine, recent-window variant |
  | Baked app | — | **5,986 B** public engine, today-only variant |

  What changed in this pass: the last dead referrers are gone
  (help-now via FC-08; departments via its copied-script strip), so
  the widget-only referrer set is exactly the pages that render the
  QOTD widget (cert pages + home + qotd.html static; app home +
  archive + tutor), and the SW precache lists match the shipped
  files. **Honest residual:** static widget pages still parse the
  40,025 B window engine rather than a today-only file — the window
  variant exists (L3-02) because static pages compute past-day
  questions client-side (`pdQotdFor`), and re-pointing those
  consumers is new architecture, not a sized cure. It is flagged for
  Platform rather than invented here. The webapp's today-only API
  pattern remains the proven model if that work is ever sized.
- **P-04 (S4) — CURED.** Site SW: install split into CRITICAL
  (`./`, index.html, offline.html, styles.css — strict) + the CORE
  list added tolerantly per-file (the app OPTIONAL pattern), so one
  future rename can no longer brick the install. A NEW branded
  `files/site/offline.html` (full chrome, one h1, baked + precached)
  is the navigation fallback; non-navigation failures return a 504
  Response, never HTML. App SW: navigation-only fallback to
  index.html; other failed GETs return 504.
- **P-05 (S4) — CURED.** sitemap.xml gains hazmat-practicals.html +
  hazmat-erg-drill.html. Baked census: **50 locs**, both present.

## Pass J — records & facts

- **AT-4 (S4) — CARRIED, per the finding's own terms.** No pre-launch
  action: the FI-II timed bank's rationale-depth note stands as a
  teaching-depth record (keys correct, citations present), revisited
  only if the timed bank is ever marketed as teaching. Nothing to
  cure and nothing printed changes.
- **AT-5 (S4) — CURED.** `files/Currency Register.md` §3 gains
  EX-NFPA-08 (CFPS exam basis: Fire Protection Handbook 21st ed. ·
  100 Q · 3 hrs) and EX-NFPA-09 (tiered eligibility · 3-year 50-point
  recertification cycle with annual renewal) in the register's own
  format — source: NFPA CFPS program page via the Catalog Roadmap
  CFPS verification; VERIFIED; Quarterly; next due 2027-01-18; owner
  SME lane. The printed updates-page text was re-read against the
  rows in this pass and matches.
- **UO-1 — FACT RESOLVED, labeling cured (S4).** The PLUS Exam Sim IS
  FI-II-only (lib/questions.ts: the FI-II timed bank behind the PLUS
  Exam Sim; the only sim route is /practice/fi2/sim). The three PLUS
  term entries in `webapp/lib/products.ts` now read "50-question Exam
  Sim — Fire Inspector II, at real Exam 67 pace" (verified present in
  the built output). **Adjacent observation for the finder (not
  cured, per the hand-off):** static products.html and app pricing
  print a generic "Exam Sim at true pace" without FI-II scoping in
  member-benefit copy.

## Carried / residual summary

- AT-4: carried by the finding's own terms (no pre-launch action).
- P-01 residual: static window engine (40,025 B) on QOTD-referencing
  pages — Platform sizing decision, not invented here.
- DN-1 residual: app chrome unified but still hand-copied (F-ARCH).
- F-08 adjacent: checks.js still precached/shipped (Platform's call).
- UO-1 adjacent: generic "Exam Sim at true pace" on static + app
  member-benefit copy (flagged for the finder).
- Everything else in Passes A–J is cured above with bake-derived
  evidence. FC-06 needed no Eric fork: the catalog ruling supports
  waitlist-only presentation and the surfaces now match it.
