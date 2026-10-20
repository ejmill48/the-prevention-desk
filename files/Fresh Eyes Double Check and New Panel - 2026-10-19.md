# Fresh Eyes Double Check and New Panel — 2026-10-19

**Ordered by Eric, Oct 19, 2026, 12:23 PM PDT:** "Awesome now start double checking every thing. Get new panel. Get new eyes. Let make sure we have no issues ans we look good!!!"

**Nature of this pass:** AUDIT ONLY. Nothing was fixed. Eight brand-new independent lanes — none of them builders or fixers of the current build — checked the live preview and the source estate, and a brand-new nine-seat simulated consumer panel (Part B) worked the live site. Source HEAD at audit: `e059354`. Live preview: https://the-prevention-desk.vercel.app.

**Raw lane files:** `hidden_files/fresh-eyes-2/` (lane1-visual.md · lane2-function.md · lane3-money.md · lane4-content.md · lane5-language.md · lane6-trust.md · lane7-records-basics.md · panel-new.md · shots/ evidence).

---

## VERDICT — totals

48 unique items after deduplication (58 raw lane/panel items; merges in the dedup map below).

| Severity | Count | Items |
|---|---|---|
| **S1** | **2** | V-01 certbar invisible (webapp) · FE6-01 Corner served-HTML sales link in RSC payload |
| **S2** | **9** | FE7-01 stale LS prices now chargeable · FE6-02 static/app Corner chrome in served HTML · V-02 sticky chrome ~35% of phone viewport · V-03 app Profile tab clipped at 360/390 · V-04 CTA gradient sub-AA · F2-01 signup confirmation redirect open · F2-02 no help route · L4-S2-1 "50-question bank per exam" copy contradicts 150 banks · L5-F1 liters/L-min family missing from the Units register |
| **S3** | **19** | per table below |
| **S4** | **18** | per table below |

**The money path is clean.** Lane 3 is a clean-zero lane: every printed price, savings figure, and per-seat number on every surface matches the ruled prices; savings recompute decimal-exact (30.5 / 39.9 / 40.8 / 47.4%); PLUS is never worded as a subscription; PLUS10 scope is exactly 13 products in copy and source; **all 29 checkout destinations resolve** (26 verified by direct fetch to their named checkout page, 3 confirmed published via API on the identical URL pattern after a fetch-service timeout — reported as a verification gap, not a failure). The only price defects anywhere are the two known LS test-mode variants (FE7-01).

**The trust floor held.** Help Now's nine numbers are digit-exact on every surface including the offline app copy; the legal refund policy with the voucher carve-out is verified live; social proof estate-wide is exactly Codie's one labeled, permissioned review; zero fabricated proof, zero guaranteed-pass claims, zero postal addresses, "Eric Miller" zero on customer surfaces.

**Two S1s, both visibility/charter class — neither is a wrong fact or a wrong price.** One is a contrast failure that three prior passes measured around (they checked the certbar's scrollability, never its color). One is a framework payload that falsifies a ratified record claim under the strict census Eric's own ruling prescribes.

---

## METHOD + LIMITS (stated honestly)

- **Lane 1 (visual):** no direct Chromium egress on this VM — the live alias's exact served bytes (54 routes + served CSS + /app files) were curl-fetched into a localhost mirror and rendered in headless Chromium via CDP at 360/390/430/1280, dark + light emulated (141 DOM measurements + 7 inspected captures in `shots/`). Live `/app/styles.css` verified byte-identical to source; served CSS chunk matched HEAD rules. Limits: signed-in states not rendered; app Google Fonts fell back in mirror.
- **Lanes 2/7+8 (function/basics):** fetch-level exercises against the live preview — 57–63 internal routes fetched, 0 non-200 among linked doors; grading exercised end-to-end via API (EMT sample 0/15 → 15/15 → 0/15; paid system correctly 403; tutor/unlock correctly 401). Fetch-level checks cannot prove hydration/runtime console errors, rendered layout, or signed-in flows beyond API contracts.
- **Lane 3 (money):** full price census of live home, /products, cert pages, /officers, /departments, /kit/fi2, /one-pager + source (`products.ts`, static buy.html 34-item diff, app data.js) + LS API reads (connector). PLUS10's LS scoped-variant enumeration still returns 403 (carried H4-U1) — the live-mode scope proof remains a sitting item.
- **Lane 4 (content):** claims censused against governing records; corpus verified from the standing freshness gate (550/550 cited) — the pipeline was not re-run (it regenerates baked files; tree left untouched).
- **Lane 5 (language):** estate-wide grep census with a 25-check verification table against the Units Sweep record, plus a completed background full-estate scan reconciled by addendum.
- **Lane 6 (trust):** strip-nothing census of raw served HTML on all Corner routes across all three surfaces; Help Now digits checked in text and tel/sms hrefs.
- **Part B panel:** SIMULATED personas grounded in fetched live content. **This panel does not discharge the owed real-human findability test (PS-14).**

---

## FINDINGS TABLE

### S1 — 2

| ID | Finding | Evidence |
|---|---|---|
| **V-01** | **Webapp CERTIFICATIONS bar is invisible on every page.** `.certbar a{color:var(--ink)}` (#20262D) renders inside the ink `.site-header` (ChromeNav nests the certbar there; no light override in served CSS) = **1.00:1 contrast for all 9 cert links**, all widths, both color schemes; the "CERTIFICATIONS:" label and group tabs are slate-on-ink ghost text at 2.16:1. Only the colored underlines paint. Static site + app NOT affected (certbar sits on the paper ground there). | lane1-visual.md; 141-measurement set; served CSS chunk at HEAD |
| **FE6-01** | **Webapp Corner served HTML still ships a sales link — the Sweep #2 recheck claim of "zero commerce strings in served HTML" (ratified into the charter record at HEAD `e059354`) is FALSE under a strip-nothing census.** Raw served HTML of all three Corner routes (`/profession/wellbeing`, `/help-now`, `/resources`) contains exactly one commerce hit, inside the RSC `self.__next_f` payload's serialized `notFound` slot: `{"className":"btn alt","href":"/products","children":"See products & prices"}` — sourced from `webapp/app/not-found.tsx` L25–28, which Next.js serializes into every root-layout page. The *rendered* HTML is genuinely clean (wordmark-only header, Corner-only footer, 0 commerce hrefs). Graded S1 per the charter's own language: commerce in served Corner HTML is "an automatic audit FAIL of the same class as Gate 4." The mechanism is narrow and stated in full so it can be re-graded if the framework payload is judged out of scope — under the ruling as Eric wrote it ("absent from what the server ships"), it is in scope. | lane6-trust.md FE6-01; live raw HTML, all 3 routes |

### S2 — 9

| ID | Finding | Evidence |
|---|---|---|
| **FE7-01** | **The two known stale LS test prices are now CHARGEABLE.** Systems Bundle variant 2261781 = **$135** vs ruled $119; EMT Voucher Bundle variant 2261791 = **$259** vs ruled $229. Every printed surface says $119/$229. Both buy URLs now return 302 → cart, so a test order placed in the sitting's sweep would transact at the wrong amounts — the voucher product's draft state, which accidentally protected its price, ended with today's publish. Bounded: LS remains TEST mode and In Review; no live money can move. Still the sitting's chartered LS-pass items, now without the accidental shield. | lane7-records-basics.md FE7-01; lane3-money.md K-1/K-2; LS API |
| **FE6-02** | **Static-site + app Corner pages still ship the full commerce chrome in served HTML, CSS-hidden only** — the pre-ruling state, never cured and never re-graded after Eric's Oct 19 served-page ruling. `files/site/wellbeing.html`, `help-now.html`, `mh-resources.html` and `files/app/help-now.html` all contain the complete header nav (Products/Membership — app: Pricing), 🛒 Products / 📱 Get the App tabs + certbar, and app bottomnav, suppressed only by `body.quiet … {display:none}` (site/styles.css L471–475; app/styles.css L428–432). Fix pass 54a4414 touched none of these pages except the appbar removal. Never visible in any browsing mode (hence S2, not S1); app page live-verified at /app/help-now.html. | lane6-trust.md FE6-02 |
| **V-02** | **Sticky chrome permanently covers ~35% of the phone viewport on webapp pages.** Sticky header measures 197px at 360/390/430 (280px at 1280, certbar wraps to 3 rows) with no shrink on scroll, plus the 96px fixed sticky CTA = 293 of 844px always occluded. The Corner's quiet header is 78px by comparison. | lane1-visual.md V-02 |
| **V-03** | **The /app/ bottomnav's 6th tab (Profile) is clipped off-screen at 360 and 390px** — link rect right edge = 402 > 390 viewport, not inside a scroller; flex min-content overflow in `files/app/styles.css`. Fits at 430. It breaks exactly on the owner's phone class. | lane1-visual.md V-03 |
| **V-04** | **The primary CTA's `--heat` gradient guarantees sub-AA label text.** White 16px bold over gradient stop #E4572E = 3.68:1 and #E39B2D = 2.34:1 (the ember half passes at 6.51–9.1:1). The sticky bar's second line ("sample") visibly sits on the bright-orange segment on every page. | lane1-visual.md V-04 |
| **F2-01** | **Signup confirmation redirect STILL OPEN (confirmed, not cured).** `signUp()` in `webapp/lib/auth.supabase.ts` passes no `emailRedirectTo` (0 occurrences in the webapp), so the confirmation email lands the new user on the DEV Supabase project's default Site URL, off the preview; post-signup copy ("Click it, then log in") never warns them. Records agree it is open (Fix Pass left it untouched). Two lanes sighted it independently (F2-01 = FE7-03). | lane2-function.md F2-01; lane7 FE7-03 |
| **F2-02** | **No named help route exists.** /help, /faq, /support, /contact all 404 live; the only support surface is the footer mailto. Records agree it's open. Two lanes + the panel's weakest task (0/9 clean successes) sighted it independently (F2-02 = FE7-02 = panel D-1). | lane2 F2-02; lane7 FE7-02; panel D-1 |
| **L4-S2-1** | **"The full 50-question bank per exam" contradicts the 150-question FF-I and EMT banks** — a generic games sentence (2 placements) understates the two flagship banks by 100 questions each, on selling surfaces. Every other printed bank count estate-wide matches the JSON exactly. | lane4-content.md S2-1 |
| **L5-F1** | **The Units Sweep missed the liters/L-min family; its "zero metric measures" headline is false as written.** The exception register omits live standards-stated metric volume (36 customer-scope L/min instances, all standards-stated — pump/flow content where the standard itself states L/min). No customer harm (the content is correct); the defect is the register's completeness and the sweep record's headline. Proposed register additions EX-4/EX-5/EX-6 are itemized in the lane file. | lane5-language.md F1 (§2.6) |

### S3 — 19

| ID | Finding |
|---|---|
| V-S3-1 | FIREFIGHTER track label wraps mid-word ("FIREFIGHTE/R") at 360/390/430 on the webapp (the /app/ fits it on one line). Also refutes the earlier visual recheck's "one line" claim — its scrollWidth test cannot detect a wrap. |
| V-S3-2 | Warm remnants survive in webapp game CSS: #EFE3CB / #D8CFBA (+ warm whites #F4F2EC / #CFC9BB) — not the banned cream, but off-palette warmth on the surface Eric's palette ruling governs. |
| V-S3-3 | Standalone tap targets of 17–22px exist estate-wide; 988 crisis chips measure 39px and the app Download button 38px — under the 44px standard. |
| V-S3-4 | Wordmark tagline renders at 9.6px on all surfaces (legibility floor). |
| F2-04 | "Join the Desk List" door still routes to /profile instead of /signup (Sweep #2 L3-04, persists). |
| F2-05 | Homepage "First-Due Samples" door is the same door as "Guides & Exam Systems" — both land on /products; the playable sample is not at the landing (L3-05, persists; panel D-7 corroborates with two panelist stalls). |
| F2-06 | PLUS-before-membership placements persist (Sweep #2 L3-06, both placements). |
| F2-07 | /cert/cfi still carries no in-body door to FI-I or FI-II — the only landing desk with chrome-only onward paths (L3-03, persists; connects to Eric's open FI-button call, § Panel D-2). |
| L4-S3-1 | Exam 66's verified fee ($320) and duration (2:00) appear NOWHERE estate-wide — a selling desk omits the two facts candidates ask first (resolved GAP-01/02 facts, never printed). |
| L4-S3-2 | Exam 66's blueprint split (18/48/17/17) is never printed on any FI-I surface. |
| L5-F2 | Exception-register mirror enumeration is partial — a future conversion or edit keyed to the register would miss live surfaces (EX-1 mirrors incompletely enumerated; the dev-artifact mirror .devdb-tutor.json is noted, not shipped content). |
| L5-F3 | Units Sweep location citations are stale in four places (content present in each case — citations only). |
| FE6-03 | The app surface has no Privacy/Terms page or link anywhere (0 "Privacy" hits in files/app/*.html, live-confirmed); its footer "Pricing & Refunds" reaches only pricing, whose "decided policy" Refunds section omits the voucher carve-out that canonical Legal carries. |
| FE7-04 | Records staleness (good-news direction): the Sweep #2 Fix Pass record still states voucher product 1448975 is `draft`/404ing; the API shows `published` (updated 2026-10-19T19:19:15Z) and the buy URL 302s. A record claiming pending that is actually done. |
| FE8-01 | Live sitemap.xml `<loc>` values are all relative ("/", "/products") — invalid per sitemap protocol. Harmless under preview noindex; a launch blocker for indexing if it ships as-is. |
| FE7-05 | The Sweep #2 S3/S4 batch is still open, with live spot-proof: homepage line "keyed to NFPA 1001" (L4-02) still prints. |
| PD-4 | (Panel D-4) No /plus route exists; PLUS discovery depends on reaching "What's in the House," a desk foot, or the end of a 997-line /products. PLUS's headline Exam Sim is FI-II only, undisclosed where FF/EMT buyers first meet PLUS (4/9 panelists stalled on relevance/discovery; 0 misstated the price). |
| PD-6 | (Panel D-6) Refund/seat terms sit at the bottom of /products (~lines 986–990 of 997) with no top-of-page "Terms, plainly" box on /products or /departments (procurement-seat risk). |
| PD-8 | (Panel D-8) No age/family/safeguarding signpost anywhere in fetched home/Profession/Start Here content — a parent cannot determine whether a minor should have an account. |

### S4 — 18 (cosmetic / observational; full text in lane files)

Lane 1: /buy serves the 404 page · /profile has no H1 in its logged-out gate state. Lane 2: /lab bogus-slug soft-404 (HTTP 200, streamed 404 page) · guessable-URL 404s unlinked from any door · 5 absolute parked-domain anchors remain in the *unserved* files/site tree (source-only) · auth/member routes SSR as generic-title loading shells. Lane 4: bare first name "Eric" in shipped source comments + one data file (full name zero) · stale internal comment in webapp cert data · CFI QOTD label contradicts its header comment · Edition-Tab 2024 notice substance present, literal "carried from 2021" wording absent · two borderline phrasings recorded as staying on the right side of the claims line. Lane 5: census counts not reproducible as stated (counts only). Lane 6: AnalyticsLoader has no Corner suppression (dormant — no analytics code set; a sitting decision) · "What we guarantee is accuracy" FAQ carried-awareness · static Corner footers keep general site links (parity note, no commerce). Lane 7+8: Units record detail errors ("Sport Grey ×6" is 4; @page citation line drift) · /cert/emt meta description 353 chars (SERP truncation) · preview noindex is header-only (robots.txt itself Allows /) — works on every sampled route, single-layer.

---

## CLEAN-ZERO STATEMENTS (verified, per lane)

- **Lane 1:** Cream #F7F4EE = **0** in all customer CSS including the live served chunk (live HTML hits are SVG logo fills only — the allowed survivor) · dark-scheme hijack = **0** (dark/light measurements identical on every route; headings 12.85:1) · page-level horizontal scroll = **0** across all 141 measurements · broken images = **0** (no `<img>` in live HTML at all) · Direction C ground + track palette exact everywhere measured · **Corner routes have zero contrast failures.**
- **Lane 2:** No flagship door dead on the live preview · L3-01 cure independently re-verified TRUE (0 absolute production-domain hrefs across all 11 app-shell pages; 40/40 internal app targets 200) · L3-02 visitor-door cure verified live · 63/63 internal door targets 200 · zero dead SSR fragments across 31 pages · /library's logged-out gate is honest.
- **Lane 3:** **Clean-zero across the lane** — see Verdict. PLUS subscription wording clean-zero; every "subscription" instance is a negation or a competitor contrast.
- **Lane 4:** Claims discipline clean-zero on all three banned classes (no guaranteed pass, no "the only," no fabricated proof) · name/address law clean-zero (Eric Miller 0 customer-facing; postal addresses 0; ZIP census 0; the J. Alvarez resume carries its "Fictional example" badge in both trees) · EMT break-even line verbatim everywhere it prints · corpus 550/550 cited · no stale 90/100 bank counts anywhere.
- **Lane 5:** Kilograms clean except EX-1 and its mirrors · temperatures clean-zero Celsius-first (every °C is imperial-first dual-unit) · kilometres/metres/cm clean-zero in copy · grams-as-weight clean-zero · **British spellings clean-zero in customer-facing shipped content.**
- **Lane 6:** Help Now — all 9 mandated numbers + SAMHSA TTY digit-exact in text and hrefs on every surface incl. offline app copy; estate-wide near-miss scan found 0 variants · L6-03 legal voucher carve-out verified fixed live on /legal and static legal.html (14-day + never-accessed base rule; $104/$125/$229 figures exact; no refund promise beyond policy; no approver named) · kids — zero kid games on any Play/Lab surface; no kids-directed page beyond the adult Division Start Here door · trust laws — 0 countdowns/fake urgency, 0 "Most Popular," all "Save $" figures arithmetic-true.
- **Lane 7+8:** Dead-link census clean (57 internal routes, 0 non-200; home fragments 4/4 resolve) · custom 404 with true 404 status · X-Robots-Tag: noindex on every sampled response incl. 404s and /app assets · metadata complete on home + products/ff1/fi2 (+19 more routes) · /app/manifest.webmanifest valid, all icons 200 · /app/sw.js 200 and syntax-clean.

---

## RECORDS / OPEN-ITEM TRUTH (Lane 7 truth table: 13 rows — 11 agree, 1 contradicts, 1 agreed-open pair)

**Agreeing DONE (spot-re-verified live):** Sweep #2 fixes 1–11 (live CSS/SSR) · Units end-state (5/5 claims, incl. commit diff exactly as claimed — detail-level citation errors are FE7-06/L5-F3, end-state itself clean) · Visual Fix D-1–D-4 (0 dark blocks, color-scheme:light pin, clamp track fit, certbar mask — present in source AND the live CSS chunk) · kid-games placement stamp `fef20b7` · Corner charter stamp `e059354` = HEAD.

**Agreeing OPEN:** Help route (F2-02) · signup redirect (F2-01) · S3/S4 batch (FE7-05) · both stale LS prices (FE7-01) · Eric-gated items.

**Contradictions (record vs live):**
1. **FE7-04** — Fix Pass record says voucher product is draft; it is published (good-news staleness).
2. **FE6-01** — the charter record at HEAD ratifies "zero commerce strings in served HTML on all three Corner routes"; under the strip-nothing census the ruling itself prescribes, the webapp routes carry one (RSC payload). The *rendered-view* claim is true; the *served-page* claim, as ratified, is not.
3. **V-S3-1 note** — the visual recheck's "FIREFIGHTER on one line" claim is refuted by measurement (mid-word wrap at phone widths); its scrollWidth method cannot detect a wrap.

---

## DEDUPLICATION MAP (against known / open items)

| Item | Sightings | Disposition |
|---|---|---|
| Stale LS prices $135/$259 | Lane 3 K-1/K-2 (carried-known) · Lane 2 F2-03 (S3) · Lane 7 FE7-01 (S2) | **One finding: FE7-01, S2** — graded up because today's publish made both chargeable in test mode. Sitting LS-pass items, unchanged ownership. |
| No help route | Lane 2 F2-02 · Lane 7 FE7-02 · Panel D-1 | **One finding: F2-02, S2.** |
| Signup redirect | Lane 2 F2-01 · Lane 7 FE7-03 | **One finding: F2-01, S2.** |
| PLUS10 LS scope (H4-U1) | Lane 3 | Carried, not a finding — 403 on scoped-variant enumeration persists; sitting live proof owed. |
| FI-button landing | Panel D-2 · F2-07 (CFI no in-body doors) | **Not a defect — Eric's open call** (CFI-first is his ruling, working as ruled). New evidence below; the chooser-hub / in-body-doors alternatives remain his. |
| Kids Corner doors, no live page | Panel D-3 | **Not a defect — Eric-gated by design** (Junior Firefighter surface waits on his safety-copy pass). Kowalski's "remove the doors" alternative noted for Eric (§ Rulings). |
| FF-II $99 for a 50-question bank | Panel D-5 | Known desk-depth item (Growth Map's own finding #1; FF-II growth wave 50→100 is the standing answer). Re-pricing would be Eric's money call — noted, not filed as a defect. |
| First-Due Samples twin door | Lane 2 F2-05 · Panel D-7 | One finding: F2-05 (S3). |
| Corner charter reach | Lane 6 FE6-01/FE6-02 | Eric ruled Oct 19 (served page governs). Both findings are measured against HIS ruling. |
| Panel ideas B-1…B-9 | Part B | Deposited in `hidden_files/evolution-backlog.md`, tag PANEL-FRESH-2, owners named. Defects stayed out of the backlog. |

---

## PART B — BRAND-NEW CONSUMER PANEL (SIMULATED)

**⚠️ Evidence in this section is SIMULATED.** Nine personas invented for this panel; none has appeared in any prior panel (R1, R2, Audience, Fresh-Eyes, or the Oct 19 Fresh Consumer Panel). Personas worked from fetched live-preview content (home, /cert/ff1, /cert/emt, /cert/fi1, /cert/cfi, /cert/hazmat-awareness, /products, /departments, /start-here, /app, /lab, /profession). **This panel does NOT discharge the owed real-human findability test (PS-14).** Full per-panelist record: `hidden_files/fresh-eyes-2/panel-new.md`.

### The nine seats

| # | Panelist | Seat |
|---|---|---|
| 1 | Dana Whitaker | Volunteer firefighter studying FF-I |
| 2 | Marcus Bell | Career-changer EMT student |
| 3 | Sofia Delgado | Full-time-working ICC inspector candidate |
| 4 | Chief Alan Prescott | Training officer / chief buyer |
| 5 | Jennifer Kowalski | Parent of a teen explorer |
| 6 | Tyler Brooks | College fire-science student |
| 7 | Rachel Kim | Working paramedic bridging to inspector |
| 8 | Denise Fowler | Department admin / procurement |
| 9 | Hank Sullivan | Retired firefighter, mentor |

### Task outcomes (hands-on, live routes)

- **Departments: 8/9 found it** — the strongest door on the site.
- **PLUS price: explained back accurately by every panelist who found it.** Bell, verbatim: *"$39 for three months, no auto-renew, and 10% off — but it's games and archives, not the EMT questions themselves. The questions are the $99 System."* Prescott: *"PLUS is a personal practice subscription-that-isn't — $39 a term, no renewal — and it is not the crew product. Crew is Exam System seats. Two different wallets."* Stalls were discovery (no /plus route) and relevance (the headline Exam Sim is FI-II only) — never comprehension.
- **Price explain-back (Bell, Voucher Bundle):** *"$229 gets me the Guide, the System, and the actual $104 NREMT voucher, and the voucher never expires — but once I reveal the code, that $104 can't be refunded. The other $125 still can, for 14 days if I never opened it."* — accurate, including the hard term.
- **Price explain-back (Prescott, crew):** *"$69 a seat in a five-pack, $58.90 in a ten-pack, against $99 solo — and the seat clock starts at first sign-in, not at my PO."*
- **Help/contact: 0 clean successes in 9** — the weakest task on the panel (matches finding F2-02).
- **Corner: 0/9 found a live Corner** — none exists; doors lead to "in preparation" text (Eric-gated; § D-3).

### Grades by area — per-person spreads, NEVER averaged

| Area | Spread | Low | High |
|---|---|---|---|
| Design | **6–8** | Bell 6 · Fowler 6 | Delgado, Prescott, Brooks, Sullivan 8 |
| Main Page | **5–8** | Kowalski 5 | Prescott 8 · Sullivan 8 |
| Website Flow | **4–8** | Kowalski 4 | Prescott 8 |
| Material | **5–10** | Kowalski 5 (no finished family material — not an accuracy complaint) | Sullivan 10 (the panel's only 10) |
| Games | **4–9** | Fowler 4 (*"cannot PO fun, no crew report field"*) | Brooks 9 |

**Preserved contradiction (not averaged away):** Website Flow spans 4–8 because the two journeys genuinely differ — Prescott's officer journey (doors → departments → quote promise) rates 8; Kowalski's family journey (doors → an unbuilt Corner, no safeguarding signpost, no help route) rates 4. Both are true of the same site.

### Eric's three questions — the answers

**(1) One thing that takes the site to the next level — nine seats, nine distinct summits (count 1 each; no consensus manufactured):** a dated study-plan generator keyed to the member's exam date (Whitaker) · an NREMT adaptive-stop rehearsal run (Bell) · an inspector pathway that starts at the current credential, not the closed one (Delgado) · proof a chief can hand a board — a sample cohort report (Prescott) · a real Kids Corner (Kowalski) · bank depth that matches the price (Brooks) · a clinician→inspector bridge on-ramp (Kim) · procurement-grade paperwork up front (Fowler) · a human voice a phone call away (Sullivan). Currents beneath: **proof/paperwork from both buyer seats** (Prescott + Fowler) and **pathways that start where the candidate actually stands** (Delgado + Kim).

**(2) One thing needed/wanted:** Whitaker — the sample's play button above the explanation, not below it · Bell — a shorter EMT page before the buy boxes · Delgado — her own exam's door first · Prescott — the sample report on /departments itself · Kowalski — to know whether her kid should have an account · Brooks — FF-II depth or FF-II pricing · Kim — Tab & Find practice on the real code book · Fowler — terms she can attach to a PO · Sullivan — Help Now in the header, everywhere.

**(3) One thing they don't like:** page length that "never ends" — 3/9 explicit (Whitaker, Bell, Fowler), plus desk-page length complaints beneath · the FIRE INSPECTOR button landing on the closed CFI-I programme — 2/9 (Delgado, Kim; it also caused both their track stalls) · doors to unfinished things — 2/9 (Kowalski on the Corner; Sullivan generally) · the single-review ceiling (Prescott) · $99-for-50-questions parity (Brooks) · full price for a legacy credential (Kim) — 1/9 each, recorded individually, not merged. PLUS Sim mismatch was 0/9 as a top dislike but 4/9 as a stall — flagged so it is not mistaken for a non-problem.

### Each panelist's ONE fix

| Panelist | The one fix |
|---|---|
| Whitaker | Move the FF-I free-sample play button above the Desk Check explanation on /cert/ff1 |
| Bell | Halve the EMT page above the products; move the full sample Autopsy below the buy boxes |
| Delgado | Point the home FIRE INSPECTOR button at the FI-I/inspector ladder; give NFPA CFI its own labeled door |
| Prescott | Put the sample cohort report + one-pager on /departments above the seat pricing |
| Kowalski | Ship one real Kids Corner page — or remove every Corner door/mention until it exists |
| Brooks | Re-price the FF-II Exam System to its current 50-question bank (or owner pricing for all) until the bank reaches 150 |
| Kim | Rebuild /cert/cfi current-credential-first (CFI 1030 on top; CFI-I under "Already in CFI-I?") |
| Fowler | A boxed "Terms, plainly" (refund + seat terms + one-pager) at the top of /products and /departments |
| Sullivan | Help Now + the contact email in the header on every page |

### Panel defects (D-1…D-8) — dispositions

D-1 no help/contact route → **finding F2-02**. D-2 FIRE INSPECTOR button lands on the closed CFI-I programme → **Eric's open call**, new evidence: 2/2 inspector candidates stalled on it. D-3 Kids Corner doors without a live page → **Eric-gated by design** (his copy pass); Kowalski's remove-the-doors alternative is his call. D-4 no /plus route + Sim scope undisclosed → **finding PD-4 (S3)**. D-5 FF-II/CFI-I price-vs-depth → known Growth Map item, not a defect. D-6 terms buried at the foot of /products → **finding PD-6 (S3)**. D-7 sample doors routing to the catalogue → corroborates **F2-05**. D-8 no safeguarding signpost → **finding PD-8 (S3)** + an Eric-facing policy question.

### Panel ideas deposited (genuine ideas, not defects)

B-1…B-9 deposited in `hidden_files/evolution-backlog.md` under tag **PANEL-FRESH-2** with owners: dated study-plan generator · NREMT adaptive-stop rehearsal · live timed Tab & Find drill on the real 2021 IFC · clinician→inspector bridge on-ramp · sample cohort report artifact + bound vendor packet · recruit-stack student bundle · printable large-text mentoring sheets · EMT "buy one thing" decision line · working-voice review growth (real buyers/First Readers only, per the social-proof law).

---

## RECOMMENDED FIX ORDER

1. **FE6-01 (S1)** — Corner served HTML: keep the global 404's commerce out of Corner routes' RSC payload (Corner-scoped not-found content or payload suppression). Charter-class; the ratified record's wording stands against the build until this closes.
2. **V-01 (S1)** — certbar contrast on the ink header (light token for links/label inside `.site-header`), all widths, both schemes; re-measure at 1.00:1 → AA.
3. **FE6-02 (S2)** — static + app Corner pages: render-level chrome stand-down (bake Corner pages without commerce chrome), replacing the CSS curtain — the same standard the webapp met at render for visible HTML.
4. **FE7-01 (S2)** — LS test prices corrected to $119/$229 at the sitting's LS pass (ownership unchanged); until then, no test-order sweep should treat amounts as proof.
5. **F2-01 (S2)** — `emailRedirectTo` on signUp + honest post-signup copy.
6. **Visual bundle (S2/S3)** — V-02 sticky-chrome shrink on scroll · V-03 app bottomnav containment at 360/390 · V-04 CTA gradient stops that hold AA across the whole bar · V-S3-1 FIREFIGHTER label fit (the app already proves the fit) · V-S3-2 warm-token cleanup in game CSS · V-S3-3 44px targets incl. 988 chips · V-S3-4 tagline floor.
7. **F2-02 (S2)** — build the one named help route (Customer & Community owns; the panel's 0/9 and Sullivan's header fix ride it).
8. **Copy/records cures** — L4-S2-1 games sentence corrected to the true bank sizes · L5-F1/F2/F3 exception register completed (EX-4/5/6) + sweep headline and citations corrected by dated note · FE7-04 fix record updated to the published state · FE6-03 app Privacy/Terms + carve-out parity.
9. **Panel placements (S3)** — PD-4 /plus door + Sim-scope disclosure where PLUS is first met · PD-6 "Terms, plainly" box · PD-8 safeguarding signpost (pending Eric's policy word) · F2-04/F2-05/F2-06/F2-07 door trims.
10. **S4 batch + FE8-01** (absolute sitemap locs before any production indexing) — with the standing S3/S4 sweep batch.

## NEEDS ERIC'S RULING

1. **FI button (D-2, re-evidenced):** keep CFI-first landing (his ruling, working as ruled) · chooser hub · or in-body sibling doors on /cert/cfi (F2-07). New evidence: both inspector-candidate panelists stalled on the closed-programme landing; every other track's candidates did not stall.
2. **Kids Corner doors (D-3):** the doors currently promise a room his copy pass hasn't unlocked. Kowalski's alternative — remove the doors until the page exists — conflicts with the adopted Division design. His call: keep doors as honest "in preparation" pointers (current state), or pull them until his pass.
3. **Safeguarding signpost (PD-8):** whether the Desk prints an age/account policy for minors at all, and what it says — a parent currently cannot determine whether a minor should have an account.
4. **FF-II pricing parity (D-5, noted not filed):** Brooks's re-price ask vs the standing Growth Map answer (grow the bank 50→100→150 at the ruled price). Any price move is his money call.

*Coordinator's note: no launch score is implied by this report. It is a findings list, not the 100/100 call — PS-14's real-human test and the NVDA/VoiceOver walk remain owed, and the S1s above stand open until fixed and independently rechecked.*
