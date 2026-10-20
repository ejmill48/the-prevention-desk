# Pricing Consolidation — New Items — Oct 17, 2026

**Directive:** Eric, Oct 17, 2026 (~10:49 PM PDT): "Update pricing as needed with all the new items added."
**Scope:** every catalog item, old and new — the 37-slug core, PLUS, crew/department pricing (incl. P-1…P-4), Class Pass, Bureau, Kits, Voucher Bundle, Sprint, CFPS, HazMat, Driver/Operator, the Officer Development Library, all Interactive Training Lab concepts, moonshots MN-1…MN-7, and the Profession/Success/Corner content.
**Method:** each item's disposition traced to its ruling source (0002 seed, Pricing Review, Officer Pricing dossier + Eric's rulings appendix, Lab design + review amendments, moonshot discovery report, D/O build-up design, Career & Wellbeing IA). Public-surface censuses run Oct 17, 2026 against `files/site/`, `files/app/`, `webapp/app/`, `webapp/lib/` (read-only; the D/O presence build was in flight in the same tree — no product files touched).
**Edit rights exercised:** dated annotations appended to `files/Catalog Roadmap.md` and a short addendum to `files/Officer Pricing Design - Team Consensus - 2026-10-17.md`. No price changed on any surface. DO-NOT-TOUCH list (Pricing Review §10) untouched: the $59 Guide, the $99 System, crew per-seat figures, PLUS10's 13-product scope, the voucher refund split, the architectural invariants.

**Headline result:** every item carries a disposition. **Surface faults: 0** — no internal figure leaks anywhere public (censuses below). **Record faults: 10** (all in the two editable record files; all annotated, history preserved). **Disposition gaps: 3** (LAB-I, LAB-J, MN-2 tier split — flagged with recommended placements + build-time gates). **New public prices proposed to Eric: 0** — nothing new needs a price today; every new item is free by decision, quote-only by ruling, tier-placed inside ruled tiers, or priced at build by a recorded method.

---

## §1 — Disposition table A: the 37-slug core catalog (all PRICED, as seeded in 0002 + `lib/products.ts`)

| Slugs | Price | Ruling source |
|---|---|---|
| 18 per-cert packets: {ff1, emt, ff2, fi1, fi2, cfi} × {-guide $59 · -system $99 · -system-upgrade $69} | $59 / $99 / $69 | Core book, Pricing Review KEEP unanimous (founding prices) |
| fi2-guide-upgrade (FI-I guide owners → FI-II guide) | $39 | Owner ladder, core book |
| guides-bundle | $82 (list $118) | Oct 15–16 cascades |
| systems-bundle | **$119** (list $198) | Eric's price-seam ruling Oct 17 (was $135; Fix Loop A; production DB updated + verified) |
| career-track | $187 (list $316) | Oct 16 cascade #2 |
| all-access (all 12 packets) | $499 | Oct 15–16; copy conditions per Pricing Review (snapshot-scope wording) |
| fi2-exam-room-kit · ff1-exam-room-kit | $169 each | Desk Packet ruling (FF-I Kit BUILD, Oct 17); FI-II Kit standing |
| emt-voucher-bundle | **$229** (list $262) | Eric's price-seam ruling Oct 17 (was $259; Fix Loop A; refund split re-derived: $104 voucher portion non-refundable once revealed, packet portion $125) |
| byob-2 / -3 / -4 / -5 / -6 | $119 / $169 / $219 / $269 / $319 | BYOB tiered extension Oct 17 (Eric's "the more you buy, the more you save"); OUT of Lemon Squeezy — manual fulfillment (deferred list of 8) |
| plus-3mo / plus-6mo / plus-1yr | $39 / $65 / $89 (term_days 90/180/365) | PLUS term-locked, sold at LS as ONE-TIME products, never subscriptions |
| crew-5 / crew-10 (Exam System seats) | $345 ($69.00/seat) / $589 ($58.90/seat) | Crew packs as ruled; per-seat figures DO-NOT-TOUCH |
| sprint (quarterly FI-II cohort seat) | $149 | Oct 16 cascade #2; LS-deferred (manual) |

**Notes:** 29 of 37 get LS variants at the sitting (28 live; EMT Voucher Bundle variant inactive until live); BYOB ×5, crew ×2, Sprint stay manual/deferred. PLUS10 = 10% off Guides/Systems/Career Track ONLY, scoped to exactly 13 products (DO-NOT-TOUCH). Sprint Track-owner add-on seat $49 = **unpriced-conditional**: stands at $49 unless the Sprint delivery spec includes 1:1 SME time, in which case $69 is proposed at that time (Pricing Review; settles on the delivery spec — backlog PRICING-9).

## §2 — Disposition table B: departments & officers

| Item | Disposition | Source |
|---|---|---|
| Exam System Crew 5 / Crew 10 | PRICED $345 / $589, per-seat always printed adjacent | Officer Pricing §2.1; officers.html census confirms only these figures print |
| Guide-only crew seats | **QUOTE-ONLY $279 (Crew 5) / $499 (Crew 10)** — adopted quotable, NEVER printed; page carries the unpriced ask-line only | **P-2 RULED** (Eric, Oct 17 ~10:31 PM) |
| 11+ seats · Department All-Titles | QUOTE-ONLY from a fixed internal formula: Quote(n) = $589 + (n−10) × $58.90; All-Titles internal anchor ≈ $297/seat; no quote below $58.90/seat without Eric's sign-off | Officer Pricing §2.3 (Coordinator-decidable, stands) |
| Printed quote promise | PRINTED CLAIM (not a price): ack 1 business day · itemized quote 2 business days (5 for All-Titles/PO) · price held 30 days · seats never worse than $58.90/seat | **P-4 RULED** |
| PO / invoice path | Roster reserved on PO; seats activate on cleared payment only | **P-3 RULED** (team default; Conversion dissent preserved) |
| **Class Pass** (EMT Guide, instructor cohorts) | **PRICED-RULED $29.00/head, minimum cohort 10** — one bulk transaction, one class code per cohort, counted redemption = hard ship-gate, students keep Guide-owner standing + $69 upgrade path, 1 complimentary instructor seat, instructor gets activation list only. Nets $27.05/head (LS). Build = post-launch roadmap; **$29 printed NOWHERE** (census clean) | **P-1 RULED** (Eric, Oct 17 ~10:31 PM; completes the earlier "~$29/head, final price at build" direction) |
| **Officer Development Library** (Tailboard Talks, Company Drills, LODD Lessons, checklists, Communication Support) | **FREE — unanimous 4/4.** No standalone SKU, not gated on crew purchase. Model: "free library, paid console" — Bureau later sells tooling OVER the library; lessons never retroactively paywalled. Verified: department page / officers.html carries NO library price (only ruled crew figures) | Officer Pricing §3 (consensus, Coordinator-decidable) |
| **Bureau Plan** (console: roster, movable seats, reporting, all-titles) | **UNPRICED-ROADMAP — priced at build by Eric.** Internal design-pass working proposal $119/seat/yr (lane range $99–$129) and All-Titles anchor ≈$297/seat are **INTERNAL ONLY**. Post-launch first institutional wave (sequencing decision Oct 17); Bridge Package (manual ledger + bounded rollups) is the launch condition. **Leak census: CLEAN** — $119/seat, $297/seat, $99–$129 appear on zero public surfaces; the only "$279" hit in the tree is the app test suite's banned-strings guard asserting its absence | Bureau sequencing decision + Officer Pricing §5; census Oct 17 |

## §3 — Disposition table C: unbuilt desks & roadmap products

| Item | Disposition |
|---|---|
| **HazMat Awareness / Operations products** | **UNPRICED-ROADMAP.** Structure decided at the HAZ-W build (Awareness first; Eric's accuracy pass gates), from the three team positions on record. Verified: hazmat-awareness.html + hazmat-operations.html carry **ZERO dollar figures**; pathway cards on other pages scope "$59/$99" to "every live rung" with HazMat badged IN DEVELOPMENT. (The old "$29 mini-guide" model in Roadmap §1 is superseded — see fault F-9.) |
| **Driver/Operator Guide / System** | **UNPRICED-ROADMAP — parity expectation, NOT a ruling:** $59 Guide / $99 System, Pumper-lead; price confirmed at the product build (DO-5) against then-current Pricing Review conventions; PLUS10 inclusion decided at build (expected: include, recorded as a decision). D/O Exam System joins crew-seat eligible titles at build; Class Pass mechanics NOT extended to D/O without its own ruling. Verified: driver-operator.html carries **ZERO dollar figures** (presence build in flight; census on the landed page). |
| **CFPS Guide / System** | **PRICED-DECIDED, UNBUILT:** Guide **$79** / System **$119**; FI-II/CFI-II guide owners → CFPS guide **$55**. DECIDED by Eric Oct 16, 2026. Roadmap-only until built (authored during Eric's own study; ships on his pass). Not in the 37 slugs — correct. |
| **CFI (NFPA 1030) re-base products** | **UNPRICED-ROADMAP:** priced at the post-launch re-base wave. Practicum Portfolio Prep range $149–$249 is an UNRULED Pricing Review candidate — decided at the re-base, not before. CFI-I step-down pre-commit likewise unruled. |
| **CFRI products** | **UNPRICED-ROADMAP:** behind the CFRI-BP blueprint-pull hard gate; no copy, no figures. |
| **Recruit Track bundle** (§1.3) | **UNPRICED-ROADMAP:** "final price set at build from live component prices" (its own text). Its printed component sum is wrong — see fault F-8. |
| **Fire Code Specialist Track** (§4, designation tracks) | **UNPRICED-ROADMAP:** formula illustration only; final number set at build from live component prices (its own text). |
| **ICC voucher bundle ($489)** | **HELD — not priced for sale:** pending ICC's written clarification (voucher "non-refundable and non-transferrable"). Not a catalog item. |

## §4 — Disposition table D: Interactive Training Lab concepts (all post-launch; tier placements from the Lab design + review amendments)

| Concept | Disposition |
|---|---|
| LAB-A Size-Up Studio | **PLUS flagship** (solo mode) + **one free demo scenario for members**; TO configurator rides the FREE Officer Library; **assigned runs exempt from the demo limit and from PLUS gating** (RUN FIRST, REVEAL FULLY, REGISTER TO SAVE — amendment A-5); assignment/rosters wait for the Bureau console (O-3) |
| LAB-B Label the Gear (engine + packs) | **Free members: one starter pack** (the ladder) · **PLUS: full library** · **packet owners: their cert's packs** |
| LAB-C EMT Anatomy Lab + Working Heart | LAB-B tier model; **the Working Heart maze's first complete run is free to members** (amendment A-2h) |
| LAB-D Triage Sort | **Learn free to members** · **Timed/MCI in PLUS** |
| LAB-E Radio Reports | **PLUS + FF packet owners**; **one scenario free to members** with full readout + reveal (amendment A-6) |
| LAB-F MAYDAY Transmitter | **PLUS + FF packet owners** |
| LAB-G Construction ID | **As LAB-B** (its design text) |
| LAB-H Plan Review Label Lab | **PLUS + inspector packet owners** |
| LAB-K Pump & Hydraulics Sandbox + D/O labeling | **D/O packet owners + PLUS** — HELD by the Pairing Rule (A-13), not a merit cut; re-enters on the DO-4/DO-7 pairing reconciliation; sequences with the D/O desk build-out |
| **LAB-I Pre-Plan Walk** | ⚠️ **MISSING — no tier stated anywhere in the design.** Recommended placement (recorded, build-time gate PRICING-3): follow LAB-A — PLUS for solo walks; the officer variant rides the FREE Officer Library (it is an OFF-3-family drill per the design) |
| **LAB-J Vitals Trends** | ⚠️ **MISSING — no tier stated anywhere in the design.** Recommended placement (PRICING-3): follow LAB-D — Learn free to members, timed/advanced sets in PLUS |

No Lab concept carries or needs a standalone price: every concept monetizes through the ruled tiers (member / PLUS / packet-owner / free officer library). No new public price proposed.

## §5 — Disposition table E: moonshots MN-1…MN-7 (none builds before its panel trial; trials run inside Grand Audit L15)

| Concept | Disposition |
|---|---|
| **MN-1 The Reimbursement Desk ("Find the Money")** | **FREE — the design states it outright: "no fee charged for the finder (it is a front door)."** Public guided finder over verified doors (VA test-fee reimbursement, WIOA/ETPL, department/state programs); the reimbursement-request template is a member-carried artifact. Finder copy passes Eric's public-claims gate at build. **Consolidation recommendation: CONFIRM free, exactly as designed — do not gate behind PLUS.** The finder's job is removing the cost fear that blocks step 1 of the funnel; paywalling it would tax the exact anxiety it exists to dissolve, and the template landing on a training officer's desk is the department door. No proposal needed — the design already rules it. |
| MN-2 Ears On (audio drills) | **Member feature** (composed from the member's due queue + weakest domain; Guide audio rides ownership). ⚠️ Light gap: the design never splits member vs PLUS explicitly — tier split assigned at build (PRICING-4). No separate price. |
| MN-3 The Home Front Packet | **Free member feature** (candidate-generated household briefing; zero commerce in its Corner section by design). No price. |
| MN-4 The Second-Attempt Protocol | **Free in-product protocol for members and owners** — and explicitly **no fail-discount**: "the price of anything recommended is the ordinary price, stated once" (price integrity at the vulnerable moment is the trust asset). **GATED on Eric un-parking the failed-candidate door** — not buildable until he does. |
| MN-5 Text the Desk (SMS drilling) | **Member feature, SPEND-GATED:** requires a messaging vendor + per-message spend — **Eric's spend ruling required before any build**, with unit economics modeled in the build brief (PRICING-5). No price to the member proposed. |
| MN-6 The Yield Sheet | **Free member feature, DATA-GATED:** forbidden to exist until real item-analysis volume does (a blueprint-only version would be fabrication-adjacent). No price. |
| MN-7 The Transfer Check | **Free public front door** (guided view) + member readouts saved to profile. No price. |

Killed on the record (K-1…K-4: live 1:1 mock boards, job board, productized LODD-grief support, employer-facing "Desk-verified" badge) — no disposition needed; kills stand.

## §6 — Disposition table F: Profession / Success / Corner + the free tier

| Item | Disposition |
|---|---|
| The Profession hub · Success section (Road In, Interviews, Resume, Watch-Outs, Inspector Careers) | **FREE and public** — IA §B1 tier note: "everything in this section is free and public at launch… the Desk List join as its only conversion. Any future paid form is a separate proposal for Eric's ruling." Verified consistent with the built hub. |
| Mental Health Corner (home, Help Now, Resource Directory, + the approved bounded "we're here" line) | **FREE, sells NOTHING inside itself, ever** (funnel-law exception; charter L13 census: banner 0, buy links 0, "PLUS" 0 on every baked Corner page). Copy approved by Eric Oct 17 (~10:44 PM + the "we're here" amendment). |
| Free member tier (Desk List) | **FREE by design:** 15-Q sample per cert saved, six track games, Spot the Violation, Mini-Exam, free 15-card decks, calculators, Member Sprint 25Q, full study plan, glossary (member-locked per Eric), starter library, retention loop; tutor = cached Explain-this + chat 5/day. Visitors: no live AI (recorded demo + one cached QOTD explanation). |
| AI Tutor "Ask the Desk" (incl. the queued in-app surface) | **No separate price** — monetizes through the ruled tiers (member 5/day · packet owners 25/day scoped · PLUS 150/day fair-use full coach). Anthropic cost ≈$0.20/active PLUS user/mo against the $50/mo budget guard (Pricing Review). |

## §7 — Public-surface censuses (run Oct 17, 2026, read-only)

- **Bureau internal figures** ($119/seat, $297/seat, $99–$129, quote formula): **0 hits** on public surfaces. Guide-crew quotables $279/$499: **0 hits** on surfaces (sole tree hit = the app test suite's banned-strings guard). Class Pass $29/head: **0 hits**. 
- **HazMat pages** (awareness + operations): **$ figures = 0**. **Driver/Operator page: $ figures = 0.** 
- **officers.html:** only the ruled crew figures print ($345 · $589 · $69 · $58.90). No library price, no Guide-crew figures, no Class Pass figure, no Bureau figure.
- **Core book spot-check:** seeded prices (0002) = printed prices = ruled prices, including both seam fixes ($119 / $229, production DB verified earlier tonight).

## §8 — Faults found + record fixes applied

**Surface faults: 0.** All 10 faults are RECORD faults in the two files this pass may edit. Fixes = dated annotations appended Oct 17, 2026 (history preserved; no ruling rewritten): a consolidation annotation block at the end of `files/Catalog Roadmap.md` (keyed F-1…F-9) and an addendum at the end of `files/Officer Pricing Design - Team Consensus - 2026-10-17.md` (F-10).

| # | Fault | Correct record |
|---|---|---|
| F-1 | Roadmap §4 ladder table prints superseded bundle figures: Guides Bundle **$119**, Systems Bundle **$199**, Career Track **$299** (and ladder math at lines 149–150 computed on them) | Current: **$82 / $119 / $187** (Oct 15–17 cascades at the file's end govern) |
| F-2 | Roadmap §4 CFPS paragraph ends "Flagged as a modeling recommendation, not an Eric-set price"; the Oct 16 cascade note calls CFPS "still Eric's open decision" | **DECIDED wins:** CFPS Guide $79 / System $119 / owner price $55 — Eric, Oct 16, 2026 (Roadmap §4 decision list + §1 row agree) |
| F-3 | Roadmap §4.5 crew per-seat column: Exam System Crew 5 **$89.80**, Crew 10 **$59.90** | **$69.00** ($345÷5) and **$58.90** ($589÷10) — totals were right, per-seat column wrong (Pricing Review §6.4 already corrected this; the Roadmap table was never updated) |
| F-4 | Roadmap §4.5 Guide crew row: Crew-10 per-seat **$39.90**; figures labeled unruled "recommendation" | **$49.90** ($499÷10); status superseded — **P-2 RULED quotable** Oct 17 |
| F-5 | Roadmap §4.7: EMT Sprint "same **$135** logic" | Sprint = **$149** (Oct 16 cascade) |
| F-6 | Roadmap §5 register: "Crew pack prices (**$336** / $589)" and "Sprint Challenge price (**$135** / $49 add-on seat)" listed as open working models | Crew 5 = **$345**; Sprint = **$149**; Guide crew extension is **ruled** (P-2), not an open model; the $49 add-on remains conditional on the delivery spec (PRICING-9) |
| F-7 | Roadmap Oct 15 update note describes PLUS as "**$13/mo or $89/yr**" subscription | Superseded: PLUS is **term-locked one-time $39/$65/$89**, never a subscription (Oct 16 cascade + 0002 seed term_days) |
| F-8 | Roadmap §1.3 Recruit Track: components stated as "**$495**" | The five listed components total **$375** at standard prices (59+99+59+99+59) — and one component (HazMat Operations Guide) is itself unpriced until HAZ-W, so no current sum exists; the bundle prices at build from live component prices |
| F-9 | Roadmap §1 HazMat row still carries the Awareness "**$29 mini-guide** or bundle-only, Eric's call" model | **Superseded:** Eric parked the $29 mini-guide; HazMat structure is decided at the HAZ-W build from the three team positions on record. No HazMat figure is current, and none prints (census §7) |
| F-10 | Officer Pricing §7 architecture table: "response promise **pending P-4**" | **P-4 RULED** Oct 17 (rulings appendix of the same file); the table line is stale paperwork only |

**Disposition gaps (not record errors):** LAB-I and LAB-J carry no tier anywhere in the Lab design; MN-2 never splits member vs PLUS. Recommended placements recorded in §4/§5; build-time gates deposited (PRICING-3, PRICING-4).

## §9 — Proposals for Eric's packet

**New public prices proposed: 0.** Everything added tonight already has a lawful disposition: free by decision (Officer Library, Profession/Success, Corner, MN-1, MN-3, MN-6, MN-7), quote-only by ruling (Guide crew P-2, 11+/All-Titles), priced-ruled (Class Pass P-1), tier-placed inside ruled tiers (all Lab concepts), priced at build by a recorded method (D/O DO-5 parity, HazMat HAZ-W, CFI re-base, Bureau — Eric rules the Bureau figure at build, as already reserved), or spend-gated (MN-5). The two tier-placement recommendations (LAB-I, LAB-J) and the MN-2 split are Coordinator-decidable design calls inside ruled tiers, not new public prices — they ride the build-time gates below instead of Eric's packet.

## §10 — Backlog deposits (appended to `hidden_files/evolution-backlog.md`, tagged PRICING)

- **PRICING-1** D/O price-confirmation gate at DO-5 (parity + PLUS10 inclusion recorded as a decision; nothing numeric prints before).
- **PRICING-2** HAZ-W pricing gate (structure from the three recorded positions; zero figures until build; census at build).
- **PRICING-3** LAB-I / LAB-J tier assignment at build (recommended placements in this dossier §4).
- **PRICING-4** MN-2 member-vs-PLUS split assigned in the build brief.
- **PRICING-5** MN-5 spend gate (no build before Eric's spend ruling + unit-economics model).
- **PRICING-6** Class Pass build gate (P-1 terms as ruled; counted redemption = hard ship-gate; no printing before build).
- **PRICING-7** Bureau price ruling at build (Eric rules the annual figure; internal $119/seat/yr proposal + $297/seat anchor stay internal; leak census at every bake).
- **PRICING-8** CFPS application at build ($79/$119 + $55 owner price, decided Oct 16) + CFI (1030) re-base pricing incl. the Practicum Portfolio Prep range decision.
- **PRICING-9** Sprint add-on seat: $49 stands unless the delivery spec includes 1:1 SME time (then $69 goes to Eric as a proposal); settles on the delivery spec.
- **PRICING-10** Roadmap figure hygiene: F-1…F-9 annotated this pass; Keeper re-census of record figures at each wave build.

*Consolidation pass complete — Oct 17, 2026. No surface price changed; no product file edited; DO-NOT-TOUCH list intact.*
