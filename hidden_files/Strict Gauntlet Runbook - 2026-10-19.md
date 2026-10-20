# THE STRICT GAUNTLET — RUN-BOOK
### The Prevention Desk · Armed Oct 19, 2026 · Executes only on the Coordinator's GO

**Eric's order (Oct 19, 2026, ~5:30 PM PDT, verbatim):** "When ready go through the motions. All teams. All steps. Bring in new people that can judge it. Its getting closer. Time to start being strict. Time to focus on details."

**Status: ARMED — NOT RUNNING.** This run-book is the complete plan: lanes, judges, grading law, sequence. Execution begins only when the Coordinator sends the GO with the **final deployment id + HEAD** of the consolidated build (Bottle + Doors-Not-Scrolls IA + build-everything wave + Gold wave I + tranche Gold, redeployed behind the gate). No lane audits the in-flight tree. Every lane audits **committed HEAD + the named live gated deployment**, nothing else.

**Object under judgment:** the consolidated build at `https://thepreventiondesk.com` (password gate up; dev Supabase backend; Lemon Squeezy TEST mode) + its source at the GO-named HEAD. Surfaces: webapp · static site · app (PWA). The gate itself is part of the build and is judged as a surface.

---

## 1 · THE GRADING LAW (STRICT MODE — printed, binding, no local amendments)

1. **No averaging.** Scores and severities are reported as spreads, whole, per lane and per persona. A lane's failure is never diluted by another lane's pass.
2. **Any S1 or S2 = NOT READY.** No exceptions, no "overall pass" language, no "pass with notes" at S1/S2 level. S3/S4 are reported with counts and owners, never silently absorbed.
3. **Evidence or it didn't happen.** Every finding and every pass carries its method and its artifact: a measurement, a count, a driven transcript, a rendered capture, or a byte-level census. A claim without driven/rendered evidence is graded **UNVERIFIED**.
4. **UNVERIFIED counts against, never for.** An unverified surface cannot contribute to a READY verdict; it is listed as a debt in the final verdict with the reason it could not be verified.
5. **Dissent preserved verbatim.** Panel and lane disagreements are printed in the reports exactly as stated, with the dissenting seat named. The Coordinator synthesizes; the Coordinator never edits a dissent away.
6. **Nobody grades their own work** — enforced by assignment (§4), recorded by name in the execution copy of the assignment table.
7. **Details over headlines.** The final verdict leads with counts (findings by severity per lane, censuses with denominators, measurements with values), not adjectives.
8. **The quarantine is absolute** (§5). Eric's reserved gates are *reported*, never fixed, never routed around.

**Severity scale (house standard):** S1 = launch-blocking defect (money, safety, trust, or a false claim a customer can act on) · S2 = serious defect a customer will hit in normal use · S3 = real defect, limited blast radius · S4 = polish/detail.

---

## 2 · ENTRY PROTOCOL (the moment the GO lands)

1. Record the GO payload in the execution record: deployment id, HEAD, date/time, who sent it.
2. **Smoke-verify the object before any lane starts:** the alias serves the named deployment · unauthenticated requests get the gate only (401 + holding page) · `/.well-known/assetlinks.json` answers 200 · a wrong password yields no cookie · one behind-gate page fetched with an authorized session renders the consolidated build (build markers: Cadet tab, Bottle in the Lab, door indexes). If the smoke fails, the gauntlet does not start; the Coordinator is told the same hour.
3. Build the **exclusion ledger**: from the commit record of the build cycle, list who built/fixed what, per surface. The assignment table (§4) is then executed with fresh agents checked against this ledger. Any conflict = reassignment before work begins, recorded.
4. Create the record tree: `hidden_files/strict-gauntlet/` — one file per lane (`Lane NN - <name> - Findings.md`), `Panel - Fresh Judges.md`, `Fix Pass.md`, `Recheck.md`, `Rejudgment.md`, `Final Verdict.md`. Raw evidence (captures, transcripts, census outputs) lives under `hidden_files/strict-gauntlet/evidence/`.
5. Battery discipline applies to every harness, without exception: pid-derived unique ports · isolated dev-store dirs · preflight/teardown · HTTP-level batteries run with `GATE_ENABLED=0` (the gate fail-closes otherwise — standing lesson, Oct 19) · batteries never share ports or stores.

---

## 3 · THE LANE MAP — ALL TEAMS, ALL STEPS (17 lanes)

Each lane: a FRESH auditor (did not build or fix anything in its scope this cycle), a written scope, a named method standard, and an evidence requirement. Lane verdicts are one of **READY / NOT READY (S1 or S2 present) / UNVERIFIED (evidence could not be obtained)** — with counts.

### Lane 1 — Code Correctness
Full-estate code audit of the GO HEAD: imports, dead code, TODO/FIXME census, error paths, state machines (exam engine, run-state, TEI scoring, streak/day-key law), service-worker cache law (stamps, non-OK never cached), environment fail-safes (PLUS env, tutor mode can never select mock in Supabase mode). Method: static census + the standing battery chain re-run fresh (pipeline BUILD OK, corpus-freshness gate, app tests, tierfix, deletion, edition-tab, upgrade-access, profile-library, owner-grant, TDOC-1 harness) — results quoted with numbers, not "green."

### Lane 2 — Money Path & Webhook Security
The MoneySource lane. Re-run and extend the webhook attack battery on the live gated build's code path: forged `custom_data`, unpurchased-slug claims, amount mismatches (shelf vs PLUS-member), duplicates, replay, unpaid status, refund-revocation. Verify: grant derives SOLELY from the paid variant mapping · checkout URL construction is single-point and resolves to test carts for all 29 products · every printed price equals the variant price (census 37/37 slugs, two known stale TEST-variant prices — Systems Bundle $135 vs ruled $119, Voucher Bundle $259 vs ruled $229 — are re-confirmed as test-mode-only and carried as sitting items, not launch defects) · PLUS discount display can never promise what the checkout URL won't honor · crew calculator math · savings figures decimal-exact (DA-10). Evidence: battery transcripts + price census table.

### Lane 3 — Links & Doors (Doors, Not Scrolls census standard)
Re-run the IA census standard on the consolidated build: every page ×3 surfaces — rendered length in phone viewports (390×844), per-section door test (a section reachable by a named door or it is scroll-only = defect), door-index presence, anchor integrity (rendered-DOM duplicate ids = 0, broken in-page doors = 0), first-price position on money pages. The P10 standard is the law: >~8vp AND any doorless section ⇒ defect. External links, mailto/tel exactness, checkout links excluded (Lane 2). Evidence: census table with denominators + the worst-10 list, compared against the IA pass baseline.

### Lane 4 — Color & Contrast (measured, never eyeballed)
Computed-contrast measurement across the estate (the forensic method: rendered pairs, gradient stops, both chrome states): body system, certbar, tabs, focus rings on light AND dark chrome, locked-teaser text, tutor tags, track labels at phone widths, merch marks in situ. AA thresholds are pass/fail numbers; every pair below threshold is a finding with its measured ratio. Re-measure every pair a prior pass claimed cured — a cure is a claim, and claims need evidence.

### Lane 5 — Games (every game driven, exploit hunt per game)
**Every** playable game on every surface it ships on, driven start-to-finish by the auditor (not the builder): the six track games, Spot the Violation (+ FG-37 per-level subsets), Mini-Exam, Member Sprint, Lookup Racer, Crossword, Word Search, Exam Sim, Radio Reports, TEI games, QOTD, Daily Size-Up surfaces, THE BOTTLE, the Daily Board, Call Your Shot surfaces, the Why Round, Word Parts, Name That NFPA, and every new Gold/tranche game in the consolidated build. Per game: full playthrough · scoring verified against an independent recompute where numbers exist · **an exploit hunt** (the Radio Reports standard: select-all, tab-close, stale controls, replay, clock forgery, state tampering) · zero console errors. Kid games: census must read TRUE ZERO outside Kids Corner (placement law); any stray = S1. Evidence: per-game verdict table (played / score-checked / exploit-hunted / errors).

### Lane 6 — Flow & Funnel
The funnel law end-to-end (member → PLUS → buy more; directing, never pressuring): homepage story parity ×3 (the canonical slot order), CTA above the fold at 390×844 (rendered, not arithmetic), cert-desk product placement, /products guidance order, PLUS presentation (term prices ONLY, exactly 13 discounted products), signup → confirm → first session, the Cadet hub's door map, My Career door behavior in both auth states, Sprint waitlist records a real interest. Dark-pattern census against the Placement Doctrine reject list (decoy tiers, fictitious MSRP, data-free popularity, countdowns, confirm-shaming, pre-checked bumps) — a single hit is S1.

### Lane 7 — Content Accuracy, Fire Desks (fire SME seat)
FF-I / FF-II / Driver-Operator surfaces, banks, samples, practicals pointers: full-read accuracy against the provenance law (IFSTA/FPP keyed to NFPA 1001/1002 JPRs; WA packets keyed to their stated editions). Keys, rationales, citations — presence AND correctness (the fi1-037 lesson: a census of presence proves nothing about correctness). Every wrong key = S1. Disputed items are flagged with both positions printed, never silently re-keyed.

### Lane 8 — Content Accuracy, Inspector Desks (inspector SME seat)
FI-I / FI-II / CFI-I desks + the CFI (1030) presentation: citations verified against the cited code sections (IBC/IFC), exam facts (fees, counts, durations, blueprints) against the Currency Register, edition handling (ET-3; the Edition tab), the $320 Exam 67 strip beside the $104 EMT figure. FI-I correctness check re-run in full (50/50) + existence census estate-wide. The CFI desk's 1030 presentation is **Eric-gated: reported, never fixed** (§5).

### Lane 9 — Content Accuracy, EMT Desk (physician seat — SIMULATED, labeled)
EMT bank full read (150/150), TEI items, med-kit and vitals teaching surfaces: keys against NREMT/NHTSA + AHA 2025. EG-1 (emt-059 O₂ key vs its cited 2025 ACS guideline), emt-028 (phantom "previous scenario"), EG-3 (FG-23 completeness) are **Eric-gated: re-verified and reported with evidence, never cured**. The seat is a simulated reviewer and is labeled as such in every output; its flags go to Eric, they do not discharge his accuracy pass.

### Lane 10 — Marketing Claims & Evidence Census
Every printed claim on every surface, enumerated: numbers, superlatives, comparisons, savings, competitor statements, review placements. Each claim must carry its proof (Trust Law 2) or it is a finding. Codie Harrington's review verified byte-identical under the normalized-stream md5 control on every placement (the registered control: span → tag-strip → entity-decode → whitespace-collapse → apostrophe fold; control hash `f66da59339fce3b8f224a93332e7908c`). Data-free popularity claims = S1 (the L6A-F-01 pattern). "The only" anywhere = S1. Guardian welcome tense/date behavior verified. Evidence: the claim census table — claim, surface, proof, verdict.

### Lane 11 — Design & Composition
The Homepage Composition Checklist applied line-by-line to all three homepages (composition, not build state — the Oct 19 lesson), the Cadet hub as the Doors-Not-Scrolls template check, header geometry rendered at 360/390/480/721 (chip phrase switch, brand never truncates, zero horizontal scroll), Signal Colors palette conformance (Direction C; cream survives only as ruled artwork fills), Station Voice conformance, affordance law (no fake lift on static cards; ember reserved for real links/buttons). Method: rendered captures + measurements, filed as evidence.

### Lane 12 — Merch & Fashion
Design sense per Eric's standard ("Professional. Clean. Something someone is going to want to represent."): every design sheet and mockup re-judged fresh, marks law (our brand marks only; NO NFPA/ICC/NREMT/Blue Card logos or certification marks; no Sparky/Pedro), trademark posture (™ only until registration), the post-pass shirt's known 2.34:1 contrast defect re-measured, the crewneck two-price record ($36.99 standalone vs $57.99 Track-Set) verified as reconciled on the record — **§7 decisions (design approvals, "I PASSED." wording, sample spend, sticker/cap) are Eric's: reported, never decided here.**

### Lane 13 — Accessibility (code-level)
Semantic structure, landmarks, focus order and visibility, target sizes, labels and accessible names, keyboard paths through every game and the exam engine, reduced-motion behavior, `color-scheme` pinning (no dark-scheme hijack). Method: code census + keyboard-driven passes + automated checks quoted with counts. **This lane does NOT discharge the human NVDA/VoiceOver walk** — that is a separate human gate (§6); the lane's job is to hand the human walk a build with zero known code-level barriers.

### Lane 14 — Tutor Corpus Correctness
Corpus vs bank: all 550 question chunks byte-verified against the banks (freshness gate re-run + spot full-reads), citation correctness in chunks (fi1-037 class), entity-premise gate behavior, tier behavior (visitor demo / member / owner / PLUS) against the ruled table, recorded-demo labeling, Desk Check language (pace, never prediction), the corpus's coverage honesty (desks with zero chunks are printed as such wherever the tutor is doored). Live-provider proofs are a SITTING item; this lane judges corpus + code paths in demo/dev modes and labels them so.

### Lane 15 — Legal & Trust Surfaces
Legal page set (terms, privacy, refunds) against the ruled policies: refund law verbatim behavior (14 days + never accessed; bundle-as-whole; voucher carve-out exact), single-user license law, safeguarding line present and verbatim on its ruled surfaces, continuity promise state, voucher terms, Class Pass/crew terms as printed, ZERO postal addresses on customer-facing surfaces (census; the labeled fictional example resume is the one registered exception), "Eric Miller" census = 0 customer-facing, HereToHelp@ doors resolve. Any mismatch between printed policy and ruled policy = S1.

### Lane 16 — The Corner (strip-nothing census, served bytes)
Mental Health Corner on all three surfaces under Eric's Oct 19 standard: the SERVED PAGE ITSELF (raw bytes incl. RSC payloads, strip-NOTHING) carries zero commerce — no links, no prices, no upsell strings, no chrome. Crisis numbers verified EXACT digit-for-digit on every Corner surface (988 · Crisis Text Line HOME→741741 · Veterans 988-then-1 / text 838255 · Fire/EMS Helpline 1-888-731-FIRE (3473) · Safe Call Now (206) 459-3020 · SAMHSA 1-800-662-HELP (4357) / TTY 1-800-487-4889 · UK SHOUT 85258 · Canada CONNECT 686868 · Ireland HOME 50808). App Corner parity (home + Help Now as separate doors). Eric's approved copy byte-identical; any copy delta = S1. **The 911-on-Corner-pages observation is Eric-gated: reported, never fixed** (§5).

### Lane 17 — Performance & Speed Budgets (PS criteria)
The Professional Standard budgets applied to the live gated build: page weight, render timing on phone-class throttling, largest pages named with numbers, image/font payloads, the gate page's own weight (holding page ≈3.2 KB class), service-worker behavior over a live redeploy (update path proven, stale-cache census), Lighthouse-class measurements where the VM's tooling honestly supports them — and where it does not, the gap is recorded as UNVERIFIED with the deploy-week live check named as its home. No estimated numbers printed as measured.

---

## 4 · THE FRESH JUDGES — PANEL ROSTER + LANE ASSIGNMENT TABLE

### 4a · The judging panel — NEW PEOPLE (simulated seats, labeled simulated)
Eight persona seats, none of which has ever judged this build. Each answers **Eric's three questions** — *What do you want to see? · What makes you come back? · What helps you learn?* — plus a **strict score per surface** (webapp / static / app) **with the evidence attached** (the page, the moment, the number). Scores are reported as a spread, never averaged. First-click findability tasks are run cold, timed, and reported per persona.

| Seat | Persona | Judges hardest |
|---|---|---|
| P-1 | **Dana Whitfield, 24** — academy starts in January; EMT class on weekends; phone-only | Cadet hub, Start doors, "Going to the Academy?" / "EMT Class Coming Up?" rooms |
| P-2 | **Marcus Yuen, 29** — working EMT, private ambulance, 3 years; prepping for a fire-department hire | EMT desk, Word Parts, Take the Vitals surfaces, voucher math honesty |
| P-3 | **Priya Raman, 31** — career Firefighter/EMT, 6 years, studying FF-II | FF-II desk and its 50-question honesty, the Bottle, practicals doors |
| P-4 | **Tom Okafor, 38** — career-changer from construction; sits Exam 66 in December | FI-I desk, Edition tab, Exam Room Kit, tab plans, price clarity |
| P-5 | **Lt. Sarah Beaumont, 45** — department training officer; evaluates for a crew purchase | Departments, crew packs, per-seat math, the Bridge posture, officer material |
| P-6 | **Chief Robert Anselmo, 55** — battalion chief; buys nothing on hype; reads the legal page | Trust surfaces, claims census spot-checks, "who is behind this," refund law |
| P-7 | **Jayden Cole, 17** — high-school junior curious about the fire service (adult surfaces only; no account) | Cadet hub cold, safeguarding line, whether a teenager can find the door in 2 taps |
| P-8 | **Greta Lindqvist, 41** — parent, ZERO fire background, arrives cold from a search result | First viewport (Who / What / Who's behind it / Why it matters / Why join / Next click), plain-language test |

Panel rules: personas judge the LIVE gated build (behind-gate via an authorized tester session) — first impressions recorded before any briefing beyond their persona card; a persona who cannot complete a first-click task says so and it is scored as a findability failure, not a persona failure. **The panel is simulated and is labeled simulated in every report. It does not discharge PS-14** (§6).

### 4b · Lane assignment table (executed at GO; freshness enforced)
At execution the Coordinator fills the **Auditor** column with fresh agents and checks each against the §2 exclusion ledger. The rule is mechanical: **an auditor who built, fixed, or rechecked any artifact inside a lane's scope during this build cycle cannot hold that lane.** QA-lane verdicts report to the Coordinator only. The Manager signs the final verdict; QA's "not verified" blocks sign-off.

| Lane | Seat (role) | Exclusion (cannot hold this lane if they…) |
|---|---|---|
| 1 Code | Platform & Ops auditor (fresh) | touched webapp/app/static code this cycle |
| 2 Money | QA security auditor (fresh) | built the webhook, BuyButton, or checkout surfaces |
| 3 Doors | Design auditor (fresh) | built the IA pass or the Cadet hub |
| 4 Color | Design measurement auditor (fresh) | ran the forensic color lane or its fixes |
| 5 Games | QA play auditor (fresh) + SME spot seat | built or play-tested any game in scope this cycle |
| 6 Funnel | Sales & Marketing auditor (fresh) | built homepage/funnel surfaces this cycle |
| 7 Fire accuracy | Certification Manager, FF desks (fresh reader) | authored or cured any fire bank item in scope |
| 8 Inspector accuracy | Certification Manager, Inspector desks (fresh reader) | authored or cured any inspector bank item in scope |
| 9 EMT accuracy | Physician seat (simulated, labeled) | authored or cured any EMT bank item in scope |
| 10 Claims | Customer & Community auditor (fresh) | wrote marketing copy in scope |
| 11 Composition | Design lead auditor (fresh) | built homepage/header this cycle |
| 12 Merch | Merch Manager auditor (fresh) | designed any sheet in scope |
| 13 Accessibility | Accessibility Conformance Owner (auditor role) | built the surfaces' markup this cycle |
| 14 Tutor | Material Review auditor (fresh) | built the corpus or tutor code this cycle |
| 15 Legal | Finance & Admin auditor (fresh) | drafted legal copy in scope |
| 16 Corner | QA auditor (fresh) | built any Corner surface this cycle |
| 17 Performance | Platform & Ops measurement auditor (fresh) | ran prior performance passes on this build |
| Panel P-1…P-8 | Fresh persona seats (§4a) | any prior panel service on this business |

---

## 5 · THE QUARANTINE — REPORTED, NEVER FIXED

The fix pass (§6, step 2) must not touch, reword, re-key, or "improve" any of the following. Lanes verify and report them with evidence; disposition is Eric's alone:

- **EG-1** — emt-059 O₂ key vs the 2025 ACS guideline it cites
- **EG-3** — FG-23 "whole EMT drug universe" completeness claim
- **emt-028** — stem referencing a nonexistent "previous scenario"
- **8A ×4 and 8B ×2** — the forensic sweep's Eric-gate items, incl. **fi2-042 §108.2.2** (UNVERIFIED citation — never guessed, never edited)
- **The CFI desk's NFPA 1030 presentation/label** — vs Eric's after-launch re-base ruling
- **The 61 DRAFT expert/physician tips** — print-nowhere until Eric passes them
- **EX-6** — the liters flag in the Units register
- **The 911-on-Corner-pages observation** (keep-going wave, Oct 19)
- **Shirt words / §7 merch gate** — design approvals, "I PASSED." wording, sample spend, sticker/cap, CADET Academy-line admission, the crewneck price record
- **The PF micro-batch** (PF-1 rationale + PF-2 samples + PF-3 proof) — presented to Eric Oct 19; ratification is his

---

## 6 · THE SEQUENCE (after the GO)

1. **JUDGMENT.** All 17 lanes + the 8-seat panel run against the named deployment + HEAD. Lane reports and the panel report land in `hidden_files/strict-gauntlet/`. Raw findings are frozen the moment judgment closes — no silent edits afterward; corrections go in as dated addenda.
2. **FIX PASS.** Every S1/S2 (and the S3/S4 batch the Coordinator scopes) is fixed by builders who did not audit it. **Quarantine (§5) is absolute.** Each fix names the finding it cures; nothing else rides along.
3. **INDEPENDENT RECHECK.** Agents who neither built, audited, nor fixed verify each cure on the fixed tree (stored-state evidence where state is claimed — the A-5 rule: proofs read disk/DB, never response counters). Recheck verdicts: CONFIRMED / WITH-NOTES / REFUTED, per finding. A REFUTED cure returns to step 2.
4. **ONE CONSOLIDATED REDEPLOY** behind the gate (gate env untouched; `GATE_PASSWORD`/`GATE_ENABLED` never modified by this sequence; prior deployments kept READY as rollback). Full pipeline first — including reconciliation of the 5 known buy.html `#item-*` QA flags — no deploy on a red pipeline.
5. **RE-JUDGMENT.** The lanes and panel seats whose surfaces changed re-judge **on the live gated build** (not the tree): changed surfaces only, same grading law, same evidence standard. New findings at S1/S2 in re-judgment loop back to step 2 — the loop runs until re-judgment is clean or the Coordinator calls a halt and reports why.
6. **FINAL STRICT VERDICT.** Per lane + per panel seat, spreads whole, dissents verbatim, UNVERIFIED debts listed, quarantine items reported untouched. The Manager signs or refuses to sign. The verdict goes to the Coordinator **for Eric** — the gauntlet does not announce itself to Eric directly, and its verdict is an input to Eric's 100/100 rule, never a substitute for it (§7).

---

## 7 · WHAT THE GAUNTLET CANNOT DISCHARGE (printed so nobody over-claims)

- **PS-14 — the real-human findability test.** Needs 5–8 real humans with the link + Eric's gate password (his hand only). Packet is ready: `hidden_files/PS-14 Findability Test Packet - 2026-10-19.md`. The simulated panel (§4a) is a rehearsal, not a discharge.
- **The NVDA/VoiceOver human walk.** Script is ready: `hidden_files/NVDA VoiceOver Human Walk Script - 2026-10-19.md`; owner: Accessibility Conformance Owner. Needs human walkers and a date. Lane 13 hands it a clean code-level build; it does not simulate the walk.
- **The launch sitting + production hard gate.** Lemon Squeezy approval is outstanding (In Review since Oct 17, 2026); the sitting (migrations 0007→0015 in order, live-mode flip, production env, hard gate, test-order sweep, owner grant, gate-down) is a separate, Eric-attended operation. Nothing in this gauntlet touches production, live money, or the gate configuration.
- **Eric's reserved passes.** The accuracy pass queue, the §5 quarantine list, and every "Eric's gate" item remain his. The gauntlet's job is to make sure that when he looks, everything in front of him is evidence-backed and the list is complete.
- **Eric's 100/100 rule stands above this document.** Per his standing order (Oct 17–18, 2026): he hears the launch score once — at 100/100, fully audited, unanimous, on the LIVE production deployment, with Manager sign-off. A gauntlet READY on the gated preview is a milestone inside that road, not the call itself.

---

## 8 · ARMED STATE

Prepared Oct 19, 2026 by the gauntlet coordinator. Roster: 17 lanes + 8 fresh panel seats (§4). Grading law: §1. Sequence: §6. Quarantine: §5. Non-discharges: §7.

**Awaiting: the Coordinator's GO (final deployment id + HEAD).** Until then, no lane runs, no audit begins, and nothing in this document is evidence about the build — it is only the plan to judge it.

---

## 9 · EXPEDITED REDEPLOY NOTIFICATION (Oct 19, 2026, evening — NOT THE GO)

The Coordinator-authorized expedited redeploy (Desk Marks cure + hub structure + Logo C4 + Career Path + Gold waves at the freeze) completed:

- **Deployment: `dpl_DEEQFvpzDsTyoDCNKpeeKX5Xi6zH`** · **HEAD `778e3ef`** · READY, aliased to thepreventiondesk.com behind the password gate (gate env untouched; dev backend; noindex). The previous gated deployment `dpl_EKqZqvS8gatEdBTtsi8q19oSi6nq` remains READY as the rollback target.
- Post-deploy proofs on file in `hidden_files/Expedited Redeploy - Desk Marks Cure - 2026-10-19.md` (gate holds; Desk Marks mirror/CDP proof CLEAN at 360/390/430; rollback target READY).

This notice is informational only. **It is NOT the gauntlet GO** — the GO decision stays with the Coordinator, and the gauntlet still waits for the full wave landings unless the Coordinator rules otherwise.

---

## 10 · PANELS PROGRAM — REGISTERED ANNEX (Oct 19, 2026 — NOT PART OF THE GAUNTLET'S JUDGMENT)

Appended by the Panels Program Coordinator (append-only; nothing above is altered). Full design: `files/Panels Program - Design and Registration - 2026-10-19.md`. Eric's directives (~7:19–7:22 PM PDT): consumer panels "when the product is coming along," 4–5 different panels on Get Hired alone, and "2 or 3 more [panel passes] on each page of our website too… stay fresh. Clean. Organized. Appealing."

- **Program A — Get Hired consumer panels (REAL people; §7 of this runbook is untouched — these panels discharge nothing the gauntlet cannot discharge, and PS-14 remains Eric's hand only).** Five panels: CP-1 Academy Cadets · CP-2 Active Applicants · CP-3 EMT Students · CP-4 Career-Changers & First-Generation Applicants · CP-5 School-Adjacent (adults only — counselors/educators + 18+ graduates; minors are never panelists). Trigger: the game playable end-to-end behind the gate on a named deployment + Privacy's signed panel data inventory. Owner: Customer & Community + QA & Integrity. **Every panel report is annexed to this gauntlet record** (`hidden_files/strict-gauntlet/`), so the launch file carries real-consumer evidence beside the §4a simulated panel — labeled as what each is, never blended.
- **Program B — per-page freshness rounds (internal persona panels, standing cadence).** 3 rounds registered over the full page register (static 75 · webapp ~65 routes · app ~35 screens ≈ 175 units), scored against the Professional Standard (PS-1…PS-14) under Eric's five words, under this runbook's grading law (§1) and exclusion law (§4b, applied per page). **Round 1's object is the same GO-named deployment + HEAD this gauntlet judges, and it runs after gauntlet judgment closes** — its scorecard is the freshness baseline the later rounds compare against, filed in the same record tree. Rounds 2–3 ride the Monday Keeper rhythm (~5 Keeper Mondays per round; ≈60–115 judge lane-hours per round if run dedicated — planning estimate, basis in the design §5.6). Findings flow find → fix → independent recheck through the normal lanes; the cadence stands quarterly after Round 3.
- **Boundary, printed so nobody over-claims later:** Program B rounds are freshness discipline, not re-judgment — a clean Round 2 does not amend a gauntlet verdict, and the gauntlet's READY/NOT READY is never inferred from panel rounds. Program A's findings are evidence for the Coordinator and Eric, not a lane verdict.

---

## 11 · PROMPT-PACK APPLICATION — COMPLETION-VS-CERTIFICATION PRINT CENSUS (Oct 19, 2026 — Trust Brand deposit MP2-5)

Appended by the Prompt Pack Application Audit coordinator (append-only; nothing above is altered). Source: Trust Brand pack deposit **MP2-5**, traced NOWHERE in the audit — the rule (nothing printed may blur *completing* training with *being certified*) was being applied prospectively in new designs only; the one-pass census of everything already printed never ran.

- **The task:** a one-pass census of every printed surface that uses completion-shaped language, checked against the completion-vs-certification line. Scope as of this append: Desk Marks surfaces · SYS · KC-10 · ARC-4 · Get Hired completion surfaces · every surface the gauntlet's lanes touch. **Standing rule from this date: every new completion-shaped surface joins the census scope as it is built.**
- **Lane assignment:** Lane 10 (claims census) carries the census; Lane 15 (legal-trust) rules any borderline surface. Owner of record: QA + Material Review.
- **Gate effect:** the census is also a pre-launch gate item in the Get Hired build record. A surface the census flags as blurring completion into certification is a finding under this runbook's grading law, not a copy nit.

## 12 · OVERNIGHT ROTATION — CLAIMS-EXPOSURE FINDINGS FOR THE CLAIMS CENSUS (Oct 19, 2026 — NOT PART OF THE GAUNTLET'S JUDGMENT)

Appended by the Overnight Review Rotation coordinator (append-only; nothing above is altered). Source: Finder Lane 2, claims-exposure copy audit — full report in `hidden_files/Overnight Review Rotation - 2026-10-19.md`. These are build-surface copy defects reported to this record (Lane 10 claims census) for the owning build lane to cure through its pipeline BEFORE the consolidated redeploy bakes; the rotation does not edit build trees. Record-side siblings (Catalog Roadmap §1/§3, Architecture Phase 5 annotation, Officer Pricing) were corrected by the rotation the same night.

- **⚑ F-4 · S1 · "Live tutor" present tense on selling surfaces while the tutor is dark.** Shared tutor block on `files/site/index.html:115` + all cert pages, `webapp/app/cert/[slug]/page.tsx:351–354`, `webapp/components/TutorDemo.tsx`, `files/app/tutor.html` ("Ask the Desk — live"; "the live tutor is yours"). Engine exists (AnthropicProvider, caps match copy) but is fail-closed until the sitting wires `ANTHROPIC_API_KEY` + `TUTOR_ENABLED` via the secure form; today it returns the designed unavailable state. **Launch-sequence note:** the sitting wires the tutor BEFORE gate-off and the hard gate carries the TDOC-1 frozen-set-vs-live-tutor proof — if that proof passes, the copy becomes true at the wiring event and this finding closes on evidence. If the tutor proof fails or is deferred, the copy MUST be tempered before any ungate. Proposed tempered text (finder-supplied): chip "New — in your library" → "New — opens at launch"; app heading → "Ask the Desk — live at launch"; cert-block final sentence gains "The live tutor switches on at launch — until then, the recorded demo and today's explained question are open to everyone."
- **F-5 · S2 · The same tutor block sits on three desks with no bank, no packet, and no tutor scope at any launch state** — Driver/Operator + HazMat Awareness + HazMat Operations (`webapp/app/cert/{driver-operator,hazmat-awareness,hazmat-operations}/…`; static mirrors). `CertSlug` covers only the six banked desks. Proposed (finder-supplied): on these three desks replace the final sentence with "Free members get a taste on the six banked desks; packet owners get a tutor for their exam; PLUS gets the full coach. This desk has no bank yet, so it has no tutor scope yet — the tutor arrives with the bank." (Or drop the block until the banks ship.)
- **F-6 · S2 · EMT Voucher Bundle ($229) promises delivery "in your Day 0 email" — no mail sender exists in the build** (`webapp/lib/products.ts:207/211/215`; static mirror `files/site/emt.html:186`). The library half is fully backed (voucher RPCs + VoucherCard). Proposed (finder-supplied): blurb → "…it lands in your library as soon as it is ready, and NREMT voucher value never expires, so it waits until you are ready to schedule."; deliveryNote → delete the email clause, "the redemption steps are printed on the card itself." Restore the email clause only when a sender is wired and a Day 0 email demonstrably sends (Postmark lands at the sitting; the sequence send is still a build item).
- **F-7 · S2 · `files/site/buy.html:40` asserts "live buy buttons" on the products page; the webapp deliberately renders the honest "checkout opens at launch" note state** (`webapp/lib/checkout.ts:32–33`, `BuyButton.tsx`). Proposed (finder-supplied): "Create it, or log in, and you will land on the products page — same prices, same terms as this page, with checkout opening there at launch."

**Census hygiene from the same audit (no action):** CAT/adaptive, TEI, pass-guarantee, audio, count, and social-proof claim classes were censused estate-wide — customer surfaces are clean (the EMT-6 statement re-verified true); the exposure lived in internal records (corrected) and the four items above. Two briefing premises were corrected by the finder on evidence: TEI SHIPPED in Wave 2 (20 live items — not drafts), and the 550/550-cited bank figure is exact.
