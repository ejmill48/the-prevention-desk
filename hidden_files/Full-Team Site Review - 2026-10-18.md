# Full-Team Site Review — 2026-10-18

## SYNTHESIS + INDEPENDENT VERIFICATION (close-out, added after the lane record)

**Tally:** 43 findings — S1 ×1 · S2 ×7 · S3 ×22 · S4 ×13 — plus 1 lane-retracted item (P-03, pipeline was green) and 1 unverified observation (UO-1, routed to Platform). Tally reconciles exactly with the findings table; every tallied ID appears in the table. **Sign-off: NOT SIGNED** (one live S1 + seven S2s open).
**S1:** FC-01 (app All-Access prints "save 45%"; true/ruled = 47%).
**S2s:** AT-1 (unverified ICC reciprocity printed as fact) · FC-04 (app PLUS cards print per-month figures vs term-prices-only law) · FC-05 (app combined cards omit the $89.10 PLUS System price) · FC-06 (unruled Sprint Challenge sold as a $149 SKU on all surfaces — **the review's only Eric fork**) · FC-07 (static buy page has no account gate; must land before any LS URL touches the static bake) · FC-08 (commerce render script ships inside the app Corner page) · P-01 (430 KB QOTD pool shipped to 8+ pages + both service workers to render one daily question).
**Per-lane verdicts (one line each, preserved in full below):** L1 Accuracy — HOLDS, one exception (AT-1) · L2 Function — CONDITIONAL PASS, F-01+F-02 before launch · L3 Design & Navigation — CONDITIONAL PASS, not clean; blocks a 100/100 claim, not launch · L4 Funnel & Commerce — NOT LAUNCH-CLEAN (FC-01 before any sale; FC-06 Eric's ruling; FC-07 before LS wiring) · L5 Mobile — CONDITIONAL PASS, parity failures with cheap CSS cures · L6 Trust & Claims — DOESN'T HOLD as a clean census, narrowly and only through already-filed classes (AT-2/AT-3) · L7 Performance — CONDITIONAL PASS (P-01 the S2).
**Routing:** correction passes A–J as sized in the hand-off section; FC-06 to Eric; NAV/HB/B-4 items stay Doctrine-owned.
**Independent spot-verification (close-out, re-derived from the current artifacts — all three CONFIRMED):** FC-01 — `files/app/data.js` carries `{id:"all-access", price:499, list:948, pct:45}`; (948−499)/948 = 47.36%, and static `buy.html` prints "Save 47%". AT-1 — `files/site/fi2.html` prints "if you have not cleared Exam 66 (or an accepted equivalent), start there" while Currency Register GAP-03 (row 92) marks reciprocity UNVERIFIED; `webapp/lib/certs.ts` states the prerequisite without the equivalent. FC-08 — `files/app/help-now.html:55-57` calls `renderQOTD("qotd")` and writes priced product cards into `#product-cards`; neither element exists on that page (0/0), so it throws and renders nothing today, exactly as filed.
**Structural notes on the review itself:** all seven lanes filed findings + verdicts; the "what's genuinely strong" section and the A–J hand-off are present; known-open items (F-D1 · V-2 · canary · Doctrine) are marked ADJACENT, not re-filed — the discipline held (AT-2/AT-3 are new instances of filed HB classes, marked †; FC-02/FC-03 exposure was corrected to S3 bake-excluded master hygiene rather than carried as shipped S1s). One presentation gap: the findings table has no dedicated Evidence column — evidence rides in the Coordinator Verification Notes (S1 + sampled S2s re-verified verbatim) and in file:line citations embedded in finding text; no lane section is absent, so nothing required completion or fabrication.

**Dispatched:** Eric, Oct 18, 2026, ~9:53 PM PDT — "the whole team living in the site," with the standing constraint that the existing to-do list does not move: this review JOINS the queue and displaces nothing (launch sequence · Eric's pass queue · sitting prep · build ranks all stand).
**Scope:** all three surfaces as they stand at HEAD `dc96dc9` — static site (`files/site/`, 58 pp) · static app/PWA (`files/app/`, 10 pp) · webapp (`webapp/`, 40 routes) — walked as ONE customer experience. Much has landed since the last full review (homepage 17-step rebuild + fix pass + finder recheck · taste-cutoff · PR-1 cycle · TDOC-2 hardening · tier/trust loops); this review walks the integrated whole.
**Method:** seven lanes, each filing findings with severity + evidence; dissent and "doesn't hold" verdicts preserved, never averaged. AUDIT ONLY — no product file was edited by any lane. Findings route to the correction pipeline (find → fix → independent recheck). Coordinator spot-verified every S1 and a sample of S2s against the artifacts before filing (see Coordinator verification notes).
**Known-open territory (walked around, not re-filed):** F-D1 grade race (fix running) · V-2 deletion counters (root-cause running) · Doctrine Audit items incl. NAV-1…11 + HB-1…6 (audit running) · TDOC-1 tutor canary (fix running with F-D1). Findings touching these are marked ADJACENT.

## TALLY

| Severity | Count | IDs |
|---|---|---|
| **S1** | **1** | FC-01 |
| **S2** | **7** | AT-1 · FC-04 · FC-05 · FC-06 · FC-07 · FC-08 · P-01 |
| **S3** | **22** | AT-2† · AT-3† · FC-02‡ · FC-03‡ · FC-09 · FC-10 · FC-11 · FC-12 · F-01 · F-02 · F-03 · F-04 · F-05 · F-06 · F-07 · DN-1 · DN-2 · DN-3 · MB-1 · MB-2 · MB-3 · P-02 |
| **S4** | **13** | AT-4 · AT-5 · FC-13 · FC-14 · FC-15 · F-08 · DN-4 · DN-5 · DN-6 · MB-4 · P-04 · P-05 · P-06 |
| Retracted by lane | 1 | P-03 (pipeline was green; see Retractions) |
| Unverified observation | 1 | UO-1 |

† New instances of already-filed classes (HB-5 / HB-3 families), filed ADJACENT per brief.
‡ Filed S1 by the Commerce lane; coordinator-verified as bake-excluded PACK_MASTERS — zero shipped exposure today; operative severity S3 with the exposure note on record (see FC-02/FC-03).

**Manager sign-off: NOT SIGNED.** One live S1 and seven S2s stand between this review and a clean sheet. Per Eric's rule, no score is reported until the sheet is clean, fully rechecked, and unanimous.

---

## FINDINGS TABLE

| ID | Sev | Lane | Surface | Finding (short) | Cure | Owner |
|---|---|---|---|---|---|---|
| FC-01 | S1 | 4 Commerce | App | All-Access prints "save 45%" (data field `pct:45`); ruled/true = 47% | `pct:45→47`; add a check asserting the printed pct field itself | Commerce / App |
| AT-1 | S2 | 1 Accuracy | Static FI-II page | Prints ICC prerequisite reciprocity "(or an accepted equivalent)" as fact — Currency Register GAP-03 marks reciprocity UNVERIFIED | Delete the parenthetical or replace with "confirm with ICC" wording | SME / Material Review |
| FC-04 | S2 | 4 Commerce | App pricing | PLUS cards print per-month figures ($13 / $10.83 / $7.42 per month) — PLUS prints TERM PRICES ONLY | Remove the `/month` element from the PLUS card template | App / Commerce |
| FC-05 | S2 | 4 Commerce | App pricing | Combined Guide/System cards print only the $53.10 PLUS price; the $89.10 PLUS System price never appears | Split combined cards or print both PLUS prices | App |
| FC-06 | S2 | 4 Commerce | All three | Sprint Challenge sold as a purchasable $149 SKU (+$49 Track-owner seat) on every surface; Sprint is nowhere in the ruled catalog, and its own copy says "waitlist" while offering a buy path | ERIC'S FORK: rule Sprint into the catalog ($149/$49 + terms) or strip to waitlist-only everywhere | Commerce (Eric ruling) |
| FC-07 | S2 | 4 Commerce | Static buy flow | Static `buy.html` renders "Continue to checkout" unconditionally; no account state, no account CTA in the static bake. Safe today only because static carries zero LS anchors — the moment LS URLs are wired at the sitting, static becomes the one surface exposing checkout to signed-out buyers | Port the webapp `buyAction()` decision to the static bake BEFORE any LS URL lands on it | Platform / Commerce |
| FC-08 | S2 | 4 Commerce | App Corner | `help-now.html` ships the app-home commerce script (renders priced product cards) inside a Mental Health Corner page. The target element doesn't exist there, so it throws and renders nothing today — but commerce render code sits on a Corner page (charter: zero) and the dead call breaks that script block | Strip the copied home scripts from help-now.html; Corner scripts only | App / QA & Trust |
| P-01 | S2 | 7 Perf | Site + App | The 430 KB QOTD pool (480 questions) ships to 8+ pages and both service workers to render ONE daily question; parsed on mobile on sample pages | Today-only payload for the widget (webapp `/api/qotd/today` is the proven pattern); full pool only on QOTD/archive pages | Platform / Build |
| AT-2 | S3† | 6 Trust | App + static + webapp | HB-5 family, 5 new instances of stale HazMat "in development / nothing exists" copy post-PR-1 (app index ×2, ff1.html, emt.html, webapp home) | HB-5's cure applied per instance: desks open; honesty label moves to packet level | Material Review / Doctrine fix pass |
| AT-3 | S3† | 6 Trust | Static About | HB-3 family, new instance: About page meta description + og:description carry the SINGULAR personal arc ("built by an NFPA and ICC Fire Inspector/Investigator… still working Operations as a Firefighter/EMT") — the strings search/social actually display; the page body is correctly plural. Secondary: products.html:105 "a fire-service instructor who taught EMT students" | Pluralize meta/og to match the body; reframe products.html:105 | Material Review |
| FC-02 | S3‡ | 4 Commerce | Static pack master | `ff2-pack.html:238` promises "the Full Career Track (both Operations guides + both systems) is $187 against a $316 list" — the Track is FI-I + FI-II only; no Operations Career Track exists | Delete the Track claim in the master (or replace with the true FI Track cross-sell, labelled) | Commerce / Content |
| FC-03 | S3‡ | 4 Commerce | Static pack master | `ff1-pack.html:227` promises "the Firefighter II guide drops to $39 when it launches" — the $39 ladder exists ONLY for FI-I → FI-II guide owners; ff2-guide already sells at $59 | Delete the FF $39 ladder claim in the master | Commerce / Content |
| FC-09 | S3 | 4 Commerce | Static products + App | PLUS10 presentation gaps: static Products grid prints PLUS prices for only 3 of the in-scope products; app bundle renderer prints no PLUS line at all — the Track's $168.30 PLUS price is missing in the app | Print the PLUS line for every in-scope product wherever its shelf price prints | Commerce / App |
| FC-10 | S3 | 4 Commerce | Static products + App | A referral card is priced as a product ("10% / $10") with terms that disagree between surfaces ("$10 in product credit" vs "$10 referral reward"); no referral discount exists in the ruled catalog (referral is roadmap, MDOC D-11 Arc E trigger) | Remove the card until a referral program is ruled; if ruled, identical terms everywhere | Commerce |
| FC-11 | S3 | 4 Commerce | App pricing | Owner ladder is not purchasable in the app: zero upgrade SKUs in app data; the "Owner upgrades" card is text-only and describes a "codes" mechanism that contradicts the catalog's account-automatic owner pricing | Add upgrade SKUs with buy controls (or link to web purchase); delete the "codes" wording | App / Commerce |
| FC-12 | S3 | 4 Commerce | Static buy page | Every buy view appends a 2–6 card priced upsell grid ("Other ways to buy") on the decision page itself — quiet-conversion cap is ONE recommendation module per view | One fit-labelled recommendation + a plain "Compare everything on Products" link | Funnel / Design |
| F-01 | S3 | 2 Function | Site cert pages + webapp | Cert-page intros promise visitors the full Desk Check report; the end screen blurs non-strongest domain scores for unsaved visitors (deliberate gating, disclosed up front in the app, NOT disclosed in cert-page intros). Sample play itself is whole everywhere | Qualify intro copy: score + strongest/weakest free; full per-domain report saves free to the library | Content |
| F-02 | S3 | 2 Function | Site cert pages | A pre-play signup banner ("Playing as a visitor — join free…") renders ABOVE the game on all 6 cert pages — the webapp deliberately removed exactly this pattern; the invitation belongs after the artifact (taste-cutoff) | Drop the `joinvisitor` line from cert pages; keep the post-artifact invite | Site / Build |
| F-03 | S3 | 2 Function | Static home | Homepage copy calls the samples "a playable taste of each 15-question sample," contradicting the whole-sample ruling every cert page states | Reword: "each full 15-question sample — playable whole, free" | Content |
| F-04 | S3 | 2 Function | Site + App QOTD archive | Archive intros omit the start-date / no-backdate line the webapp carries ("Archive begins October 16, 2026… the Desk does not backdate") | Add the webapp sentence to both archive intros (generator-side) | Content / Build |
| F-05 | S3 | 2 Function | Webapp | No glossary surface exists in the webapp (no route, no library section) though `glossary.json` exists as tutor grounding; the member-lock law can't hold on a surface that doesn't exist | Add a member-gated glossary section to the webapp library reusing `glossary.json` | Webapp |
| F-06 | S3 | 2 Function | Site source + baked visitor tier | Calculators/glossary visitor presentation is an empty card with NO door under copy that says "Free to use" — tier law and the webapp both say member-only (webapp implements it correctly with a server gate + locknote doors) | Add locknote blocks (app pattern) to source cards; lede → "Free for members" | Site / Build |
| F-07 | S3 | 2 Function | Static site | Tutor doors thin on static: "Ask the Desk" named door only on index; members/games/cert pages reach the tutor only via the post-run autopsy seed. Matches the team's already-queued item — filed as the lane verification result | Named tutor door on cert pages + games/members, per the queued fix | Site |
| DN-1 | S3 | 3 Design | App (all 10 pp) | App header nav and bottom nav disagree on the same page: order of destinations 5/6 swapped (Profile/Departments) and one destination carries two names ("Departments" / "Depts") | One ordered set, one label set, single source for both bars | Design |
| DN-2 | S3 | 3 Design | App homepage | App homepage does not follow the canonical 17-step story (Pathways at block 2 vs step 10; Practicals after the positioning block vs step 12; no How-it-works/Pricing-plainly/FAQ blocks). Part is sanctioned by Homepage Audit §6d; Pathways-at-2 and Practicals placement are not | Reorder per cure; document §6d omissions as app renderings of the one story | Design + Architect |
| DN-3 | S3 | 3 Design | Static + webapp heroes | Home Base §3.2 requires the hero lede to carry the full "what we do" triad (exam prep + hands-on training + career support) in one sentence; both money-surface heroes state exam prep only (training/career arrive at steps 8/11 or in chrome). Distinct from HB-2 | Rebuild each lede's first sentence from already-approved page language; Material Review verifies no new claim | Design (MR verifies) |
| MB-1 | S3 | 5 Mobile | Static site | No notched-phone handling on static: 0/58 pages with `viewport-fit=cover`, zero `env(safe-area-inset-*)` in site CSS — the fixed bottom nav's labels can sit in the home-indicator zone. The app surface does both correctly | Add viewport-fit=cover to the static head template; safe-area terms in bottom-nav padding/clearance | Design / Platform |
| MB-2 | S3 | 5 Mobile | Static + webapp | Primary-nav tap targets below the Desk's own floor: the `--tap:44px` token is applied only to certbar/tabs; sticky header nav links get no minimum (≈24px targets) and the 9-link static nav wraps on phones | Apply min-height:var(--tap) + centring to header nav links on all surfaces (certbar pattern exists) | Design |
| MB-3 | S3 | 5 Mobile | App | The ~10-minute fragment session has no first-class mobile door: the bottom nav spends a thumb slot on Pricing, not the daily ritual; short work requires scroll-hunting home or entering the 78.6K-char Demo stack. Time-labelled doors exist in copy but none is a named short-session door in chrome | Name the fragment door on app home's first screen (Mission card with QOTD/deck/sprint doors, as static renders it) | Design + Customer & Community |
| P-02 | S3 | 7 Perf | Webapp | No branded error/404 handling in the webapp (no error.tsx / not-found.tsx / loading.tsx) — Next.js defaults, while static has a proper branded 404 | Add branded not-found.tsx + error.tsx | Webapp |
| AT-4 | S4 | 1 Accuracy | Webapp FI-II timed bank | Timed-bank rationales are answer restatements (48/50 under 60 chars, median 29); keys correct, citations present, practice disclosed on the cert page — teaching-depth record, not a trust breach | None pre-launch; add one-line "why" rationales if the timed bank is ever marketed as teaching | SME |
| AT-5 | S4 | 1 Accuracy | Static updates page | updates.html prints CFPS exam facts (FPH 21st ed., 100 Q / 3 hrs, recert terms) that are accurate against the Catalog Roadmap verification but have NO Currency Register row (Operating Rule 1: every printed external fact needs a row) | Add register rows citing the roadmap verification | Keeper / SME |
| FC-13 | S4 | 4 Commerce | App departments | CFPS roadmap prices ($79/$119) print on exactly one surface (app departments) and nowhere else; not sold as available (that part passes) | One disclosure rule for roadmap prices: print with "in build, not orderable" everywhere, or nowhere | Commerce |
| FC-14 | S4 | 4 Commerce | All surfaces | Savings-% rounding has no rule (Guides 30% vs true 30.51 · Systems 40% vs 39.90 · Track 40% vs 40.82 — rounded down, up, down); no ruled % exists for these three, but this is the inconsistency class that produced FC-01 | Adopt one rounding rule (nearest whole %) and apply everywhere | Commerce |
| FC-15 | S4 | 4 Commerce | Static home | "Pricing, plainly" prints BYOB tiers 2–3 only; tiers 4/5/6 ($219/$269/$319) omitted (webapp prints the full range). Nothing printed is wrong; the summary understates | Print "any 2–6 packets, $119–$319" | Content |
| F-08 | S4 | 2 Function | App | `tests.html` dev harness ships in the production precache (sw.js CORE) with zero inbound links | Exclude from the deploy artifact (as `tests/` already is) or confirm intentional | App |
| DN-4 | S4 | 3 Design | Static homepage | One-off page-local fixed CTA bar (`.homecta`) exists only in index.html's inline styles, in no stylesheet, and mis-compensates its spacer vs the bottomnav clearance | Promote to a named component in styles.css or delete in favour of pd-bottomnav; one shared spacer value | Design |
| DN-5 | S4 | 3 Design | Static + app CSS | `.card` defined 3× per stylesheet with silent override (5px→6px top border); track cards get TWO accents at once (top + left border, same colour) vs Design System's one-accent rule; site/app stylesheets (supposed mirrors) have forked (675 vs 610 lines, 403 diff lines) | Collapse to one `.card` definition; one accent mechanism (top, per Design System); note the fork for rank-24 convergence | Designer |
| DN-6 | S4 | 3 Design | App homepage | Hero persona/department/help cards are `<h2>` — six H2s precede the first true section heading; static/webapp render the identical cards as `<h3>` under an H2. Screen-reader heading navigation teaches a different structure per surface | Demote to `<h3>` under a "Start where you are" H2, matching static/webapp | Design |
| MB-4 | S4 | 5 Mobile | All surfaces | `-webkit-touch-callout` in no stylesheet (iOS long-press callout on nav/card images); no `img{max-width:100%}` guard; wide data tables have no overflow wrapper rule | Callout:none on interactive chrome only; img/svg guard; `.tablewrap` pass on data-table pages | Design |
| P-04 | S4 | 7 Perf | Site + App SW | Offline fallback silently serves the homepage for ANY failed GET (no indication); site SW precaches all-or-nothing `addAll(CORE)` — one future rename breaks SW install (app SW already makes vault files tolerant) | Navigation-only fallback to a real offline page; make non-critical CORE entries tolerant | Platform |
| P-05 | S4 | 7 Perf | Static sitemap | `hazmat-practicals.html` and `hazmat-erg-drill.html` missing from sitemap.xml (48 locs, all resolving; both pages linked from practicals.html). Other omissions verified correct by design | Add both locs | Site / SEO |
| P-06 | S4 | 7 Perf | App | Dead-code candidate: `files/app/tests.html` only (see F-08). Nothing else qualifies — the six *-pack.html files are NOT dead code; they are the bake-excluded PACK_MASTERS (see FC-02 note) | Rides F-08 | App |

---

## COORDINATOR VERIFICATION NOTES

Every S1 and a sample of S2s were re-verified against the artifacts by the Coordinator before filing:

- **FC-01 CONFIRMED verbatim** — `files/app/data.js:25`: `{id:"all-access", price:499, list:948, pct:45}`; `$449 ÷ $948 = 47.36%`; static prints "Save 47%" (products.html, buy.html). The app's own test (`checks.js`) asserts saving >46% from price/list but never asserts the printed `pct` field — the exact guard gap the cure names.
- **FC-02 / FC-03 — evidence CONFIRMED verbatim, exposure CORRECTED.** The strings exist exactly as filed (`ff2-pack.html:238` — one bullet carries both the FF $39 claim and the Career Track misdescription; `ff1-pack.html:227`). BUT both files are members of the bake-exclusion set: `build_all.py` PACK_MASTERS (lines 90–137) excludes exactly the six `*-pack.html` masters from every baked view and ZIP and **fails the build** if any appears; `hidden_files/deploy-exclusions.md` (F-09 census, Oct 17) verified 0 instances in all views and ZIPs. **Zero shipped exposure today.** Operative severity S3 (master hygiene): the masters are Eric's review surfaces and their copy is false — it must be corrected in the masters before they are ever promoted, quoted, or the exclusion set changes. If the guard ever failed, both would be S1 — which is a reason to fix the copy, not to relax about the guard.
- **FC-04 CONFIRMED** — `files/app/pricing.html:127` renders `money(t.price/t.months)+"/month"` ("locked for the whole term" does not cure the per-month framing).
- **FC-06 CONFIRMED** — `"sprint": price 149` in `buy.html` ITEMS (incl. "Career Track owners can add a seat for $49 — ask at checkout") and `webapp/lib/products.ts:308`. Sprint appears nowhere in the ruled catalog on file.
- **FC-08 CONFIRMED** — `files/app/help-now.html` script block calls `renderQOTD("qotd")` and writes priced product cards into `#product-cards`; neither element exists on that page.
- **AT-1 CONFIRMED** — the "(or an accepted equivalent)" parenthetical is on `files/site/fi2.html:26`; Currency Register §8 GAP-03 = UNVERIFIED. `webapp/lib/certs.ts` states the prerequisite correctly without the equivalent — the static page is the sole offender.
- **P-01 CONFIRMED** — `qotd-pool.js` = 430,546 bytes in both surfaces; referenced by 8 static pages and precached in both service workers.
- **HB-3 (ADJACENT) independently re-confirmed** — `webapp/app/page.tsx:76`: `<b>Built by</b> an NFPA and ICC Fire Inspector/Investigator` (the phrase is split by the bold tag, which is why plain greps miss it). Already filed; not re-filed here.

## RETRACTIONS & OBSERVATIONS

- **P-03 RETRACTED by the Function/Performance lane itself.** The lane's initial read of a truncated pipeline delivery suggested one red check on emt.html; the authoritative full output reads: "buy items linked: 25 | in table: 35 · pages checked: 58 · **ALL CHECKS PASSED · EXIT:0**". The lane's independent replication of every EMT-specific guard also passed. **The QA pipeline was GREEN at audit time.** Recorded here so the retraction travels with the review, per the correction rule.
- **UO-1 · UNVERIFIED OBSERVATION (not a finding).** `webapp/lib/products.ts:253,267,281` — all three PLUS terms list "50-question Exam Sim at real Exam 67 pace" as a generic PLUS inclusion, including for EMT/FF/CFI buyers. Whether that overpromises depends on a product fact outside this review's evidence (is the Exam Sim FI-II-only or per-cert?). Routed to the Platform lane to resolve the fact; if FI-II-only, this files as a commerce finding at that point.

---

## PER-LANE VERDICTS (preserved, never averaged)

**Lane 1 — Accuracy: HOLDS, with one exception.** 14 bank items sampled across all six certs (webapp banks + sample packs): every key correct, every citation pointed at the governing authority; citation coverage 100% in all seven webapp bank files. Printed exam facts match the register (FI-II strip exact: $320 · 50 Q · 2 hrs · open book · scaled 75 · FI-I prerequisite · 2021 IFC/IBC + IFSTA FICE 9th; FI-I correctly omits the UNVERIFIED fee and duration; EMT prints $104; no CFI/CFRI retest or recert fee prints anywhere). Practicals pointers exact (HazMat Awareness = NFPA 1072 (2017) Ch. 4, form 3000-420-066, JPRs 4.2.1/4.4.1/4.3.1, NFPA 470 layer printed separately; D/O forms -113/-231/-227, NFPA 1002 (2017) packet basis, NFPA 1010 framework unblurred). The single breach is AT-1.

**Lane 2 — Function: CONDITIONAL PASS.** No S1/S2. Every money-adjacent mechanic verified in code checks out (Strong list). Six S3/S4 items: copy-vs-behavior mismatches (F-01/02/03/04/06) and cross-surface parity gaps (F-05, F-07). None blocks launch alone; F-01 + F-02 together sit on the trust surface Eric's taste-cutoff ruling cares about and should be fixed before launch.

**Lane 3 — Design & Navigation: CONDITIONAL PASS, not clean.** The load-bearing laws hold mechanically (affordance, T1/T2 placement, dictionary on the money doors, static+webapp story order). What fails is sameness at the seams: the app contradicts itself within one page's chrome (DN-1), tells a different homepage story (DN-2), both money-surface heroes understate what the Desk does against the §3.2 standard (DN-3), and every NAV/HB item from 409d8c3 is still standing in the shipped tree — none cured since the record was committed. Nothing here blocks launch; all of it blocks a 100/100 claim.

**Lane 4 — Funnel & Commerce: NOT LAUNCH-CLEAN (as filed).** 15 findings as filed: 3× S1, 5× S2, 4× S3, 3× S4. The canonical price data is sound — every S1/S2 lives in a rendering or copy layer drifting away from it (app pct field, pack-master copy, app PLUS card template, an unruled Sprint SKU, the static bake's missing account gate). Lane's position: FC-01/02/03 must be fixed before any sale; FC-06 needs Eric's ruling; FC-07 must be fixed before LS URLs touch the static site. (Coordinator note: FC-02/03's shipped exposure is corrected above; the lane's fix-before-sale position stands for FC-01 and for the masters' copy.)

**Lane 5 — Mobile: CONDITIONAL PASS.** The app is genuinely built mobile-first (bottom nav, safe areas, in-page loop, offline-capable demo), and the static site's baked bottom bar exists. The failures are parity failures: the static surface — the one search traffic lands on — lacks the app's safe-area/viewport handling (MB-1), primary chrome targets sit below the Desk's own 44px floor on both web surfaces (MB-2), and the 10-minute session the product is designed around has no named thumb-reach door in the app (MB-3). No S1; MB-1/MB-2 are cheap CSS cures.

**Lane 6 — Trust & Claims: DOESN'T HOLD as a clean census — narrowly, and only through already-filed classes.** No NEW claim type was found; the retired-claim census is otherwise zero. But HB-5's staleness class has at least five unfiled instances (AT-2) and HB-3's singular-arc class survives in the About page's meta/OG — the highest-visibility strings on that page (AT-3). Both S3, neither launch-blocking, both belong to the Doctrine Audit fix pass that already owns the parent items.

**Lane 7 — Performance & Robustness: CONDITIONAL PASS.** One S2 (P-01 pool weight — a real mobile cost on the highest-traffic pages) and three S3/S4 robustness items (P-02, P-04, P-05). Link integrity and page weight are otherwise genuinely clean, and the QA pipeline is green (see P-03 retraction).

---

## ADJACENT / KNOWN-OPEN — verified around, not re-filed

- **F-D1 (grade race):** TDOC-2 closures verified in code and untouched — `clampSimDeadline` takes the earliest of stored anchor / client claim / server bound (`now + 2h + 120s`); late submissions grade on saved answers after deadline + 120s grace; migration 0010 makes grade-mark dedupe durable across run consumption. A manipulated client clock can only shorten its own run. ADJACENT to F-D1, whose fix is running separately.
- **V-2 (deletion counters):** `/api/account/delete` route exists and is correctly gated (401/400/502, identity only from the server access seam — read in full). Counters themselves: ADJACENT to V-2 only; root-cause running.
- **NAV-2 — NEW INSTANCE, worse than filed (ADJACENT):** app bottom-nav current-tab script is mis-indexed — departments.html and help-now.html mark Home active; library/profile/tests/tutor/qotd-archive contain no active-marking script at all; no page ever marks Library/Depts/Profile. Routed to the Doctrine Audit fix pass with NAV-2.
- **NAV-1/6, NAV-3, NAV-4, NAV-8, NAV-10, HB-1, HB-4, HB-6:** re-verified still standing exactly as filed in 409d8c3 (chrome layers unchanged · breadcrumbs still zero everywhere · banned dictionary variants still live incl. members.html H1 "Members — The Desk List" · "Open this desk →" ×9 · webapp anchor-tabs at layout.tsx:80,83 · apppromo strip still above the static hero · "6 certifications" stat beside a 9-door certbar · app download strip still the app's first element). No cure has landed since the record was committed — the Doctrine fix pass owns all of them.
- **B-4 (ADJACENT-DOCTRINE):** webapp Play & Practice "Games" card's only door is "Open the Training Lab →" → /lab, identical label+target to the Lab card above it.
- **B-8 family (ADJACENT-DOCTRINE):** app demo.html places an H2 "Book the real exam" inside the demo flow before Timed Test Mode.

---

## WHAT'S GENUINELY STRONG (evidence-based)

**Accuracy & trust**
- ERG Lookup Drill key integrity: the exact trap that burned the team once is now taught correctly — placard-only Class 3 keys Guide 127 (ERG 2024 p. 7) while by-number UN1203 keys Guide 128, with notes explaining the difference.
- CFI page transition honesty: successor (1030: 72 Q / 3 hrs / $499 / 24·5·55·16) and legacy CFI-I facts printed as two labelled eras, June 30, 2026 closure up front.
- PLUS is never a subscription in customer copy on any surface ("no monthly plan, no auto-renewal" — products.ts, legal.html, products.html, app pricing, webapp home all agree on $39/$65/$89 one-time terms). The `subscription_created` webhook event name is internal plumbing, never customer-facing.
- No download promises for paid content anywhere; every "download" hit is the PWA install, an explicit negation, or NFPA's own workbook.
- Codie Harrington is the only testimonial, hash-identical across exactly 5 placements with the exact attribution and permission line; both pricing surfaces instead carry the "no reviews yet — nobody has bought anything yet" honesty card.
- Mental Health Corner purity: zero commerce in every Corner body on all three surfaces; every crisis number character-exact in text and href (988 · HOME→741741 · Veterans 988-then-1 / 838255 · 1-888-731-FIRE · (206) 459-3020 · 1-800-662-HELP), matching Currency Register MH-01…06. Webapp Corner actively stands the global commerce chrome down while mounted.
- Pass-prediction is blocked in code, not just copy (tutor guard rejects/rewrites predictions; interpretation + countdown modules forbid readiness estimates by design; sample reports print "a snapshot, not a prediction").
- "Eric Miller": zero occurrences in site HTML, app HTML, webapp app/components/lib. "Realistic"/"simulator-grade": zero. Guarantee language exists only as negation plus the FAQ's scoped "What we guarantee is accuracy" answering "Do you guarantee I will pass? — No," read in context as honest.

**Function & performance**
- Samples are exactly 15 on every surface (parsed arrays 15×6 site, DIAG 15×6 app verified via node, `sampleFor(cert, 15)` webapp) and play whole; taste-cutoff invitation sits after the artifact in the engine on both interactive surfaces; no mid-run signup gate exists in any answer flow read.
- Save/resume is real at every layer (site `pd_run_<cert>` with resume prompt · app per-cert persistence · webapp server-side run state under migration 0008, RLS on, no question text/keys in state).
- QOTD constants exact and consistent across all three implementations + the generator (N=480, STEP=89, EPOCH=20742 = 2026-10-16 UTC, verified arithmetically); archive contents are EPOCH..yesterday exactly; PLUS-gated on every surface.
- Calculators correctly gated where it matters — the webapp gate is server-side (the component is never serialized to a signed-out response).
- Broken-link census RE-RUN, not trusted: 3,061 internal href/src refs across site+app resolved against the real tree → 0 dead files, 0 dead anchors, including all Lab doors and all PR-1 links.
- Full QA pipeline GREEN end-to-end (qa.py exit 0: 58 pages, links resolve, scripts parse, pack/sample/balance/funnel/HazMat/D-O guards pass) alongside app battery 129/129 and baked a11y guard (166 pages, 147 aria-live regions vs floor 132).
- Webapp banks never leak to the client (`toPublic()` strips keys; the 564 KB tutor corpus is imported server-side only).
- Contact plumbing complete: every contact/request channel on all three surfaces resolves to HereToHelp@thepreventiondesk.com. HazMat/D-O pages honestly carry no sample, no prices, no buy path (qa-guarded) — the absence is correct behaviour, not a gap.

**Commerce**
- The two canonical catalogs agree to the dollar (products.ts vs buy.html ITEMS, 35 entries): every ruled price, list, PLUS price, BYOB tier, crew pack, kit, and bundle.
- PLUS10 scope is exactly right in the data: `plusPrice` exists on precisely 13 products in both catalogs; register-side enforcement (`priceFor()` + checkout) matches.
- Webapp account-before-buy (A1) is implemented in ONE auditable place (`buyAction()`); signed-out state exposes no checkout URL at all. Zero live checkout anchors exist on static + app pre-launch.
- Checkout honesty at decision points: single-user license + 14-day/never-accessed refund printed at the buy surface on static, webapp products, cert pages, both kits, and home FAQ; full policy mirrored in both legal pages.
- Funnel pressure census: grep-clean for countdowns, fake scarcity, "only X left," and "Most Popular" across all commerce surfaces; the Sprint card explicitly disclaims urgency; PLUS sections print "Exam in the next few weeks? Skip PLUS."

**Design & mobile**
- Affordance law holds mechanically on all three surfaces (lift/cursor restricted to real links in CSS; reduced-motion kills lift; 84/84 linkcard instances are real anchors).
- Static + webapp homepage story conformance: static H2 sequence maps 1:1 onto the canonical 17 steps; webapp matches with the tutor at step 9 and Play & Practice at 8.
- Tagline discipline: T2 in the wordmark on all three surfaces and only there as headline; T1 appears 0 times on all three homepages — the trust-close freeze holds.
- Static chrome byte-consistency: primary nav + tabs identical, link for link, across sampled pages; certbar order matches the four-tab ruling with CFI first in the Inspector group.
- App PWA shell correctness (manifest exact in both surfaces: standalone, #B3271E, #F7F4EE; viewport-fit + theme-color on all 10 app pages); bottom nav fixed with safe-area padding and body clearance on all 10 pages; the app core loop (Home → Demo → 15-Q diagnostic → in-page report → weakest-domain drill door) is one-thumb completable.
- Focus system: `:focus-visible` 3px ring global on all three surfaces, amber variant on dark/game surfaces, working skip link.

**Lane caveat (Design/Mobile):** no rendered-device testing was possible (source/CSS audit only) — pixel-level first-viewport heights for DN-3 and the mobile seams should be confirmed on a 390×844 render in the Doctrine Audit's eye-path lane before fix sign-off.

---

## CORRECTION-PIPELINE HAND-OFF (sized for fix passes)

Nothing below displaces the standing queue; passes slot behind the launch sequence per the Coordinator's ordering. Every pass closes with an independent finder recheck.

| Pass | Items | Notes |
|---|---|---|
| **A — Commerce rendering & copy** (pre-sale blockers) | FC-01 · FC-04 · FC-05 · FC-09 · FC-14 · FC-15 · FC-02‡ · FC-03‡ | FC-01 first (live false %). FC-02/03 cured in the masters. Add the pct-field assertion + a savings-% rule so the class can't recur |
| **B — Eric's fork** | FC-06 | Rule Sprint in ($149/$49 + terms) or strip to waitlist-only on all surfaces. No build until ruled |
| **C — Static account gate** (sitting-sequence) | FC-07 | MUST land before any LS URL is wired to the static bake; becomes a hard-gate proof at the sitting |
| **D — App hygiene** | FC-08 · FC-11 · FC-13 · F-08/P-06 | FC-08 is a Corner-charter item — strip the scripts, then a Corner census re-run |
| **E — Copy-vs-behavior & staleness** | F-01 · F-02 · F-03 · F-04 · F-06 · AT-1 · AT-2† · AT-3† · DN-3 | AT-1 is the accuracy item (SME wording). AT-2/AT-3 ride WITH the Doctrine fix pass (HB-5/HB-3 families). F-01+F-02 before launch per Lane 2 |
| **F — Webapp parity** | F-05 · P-02 · F-07 | F-07 is the already-queued static tutor-door item, verified still open |
| **G — Design-system seams** | DN-1 · DN-2 · DN-4 · DN-5 · DN-6 | DN-5's stylesheet fork is noted for rank-24 convergence — collapse the duplicate `.card` now, full convergence later |
| **H — Mobile parity** | MB-1 · MB-2 · MB-3 · MB-4 | MB-1/MB-2 are small CSS cures; MB-3 needs the Design + Customer & Community call on the bottom-nav slot |
| **I — Performance & robustness** | P-01 · P-04 · P-05 | P-01 is the S2: widget gets a today-only payload; full pool stays on QOTD/archive only |
| **J — Records & facts** | AT-4 · AT-5 · UO-1 | AT-5 = Currency Register rows (Keeper). UO-1 = Platform resolves the Exam Sim scope fact; files as a finding only if the fact condemns the copy |
| Doctrine-owned (already queued) | NAV-1…11 · HB-1…6 · B-4 · NAV-2 new instance | This review adds evidence + the NAV-2 instance; ownership does not move |

**Open Eric items out of this review:** FC-06 only (Sprint). Everything else is team-correctable under standing latitude.

---

*Record compiled by the review Coordinator from the seven lane reports; lane verdicts and dissent preserved verbatim in substance. No product files were edited. This record is the team's working paper — the Coordinator reports the tally + S1/S2s upward.*
