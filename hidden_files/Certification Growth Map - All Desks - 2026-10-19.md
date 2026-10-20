# Certification Growth Map — All Desks — 2026-10-19

**Mandate:** Eric's direction (Oct 19, 2026, ~2:47 AM PDT): *"Look at the aspects of every certification and find areas we can develop and grow in."* And his standing one from the same night: *"Look onto officer development training. Courses. Interactive. Challenging. Look at the aspects of every certification…"*

**Method:** every desk walked on the SAME ten-aspect grid, graded **HAVE / THIN / ABSENT** against evidence read off the disk at HEAD `072d870` + the in-flight working tree (the FI-I edition-tab build is uncommitted — its state is reported as in-flight where relevant). Three read-only evidence passes (FF cluster · Inspector cluster · EMT/HazMat/cross-cutting) counted banks, packs, sheets, chunks, and products programmatically; this map cites their files. Older analyses (Games Coverage & Segregation Audit, Section Completion Roll-Up, Skills Layer Round, Next Cycle Convergence, EX map, delta audit) were re-verified against HEAD — **where a record and HEAD disagree, HEAD wins and the disagreement prints in §1.**

**This is a MAP, not a build order.** Nothing here displaces the preview chain (edition tab → Hunt #3 fix pass → sweep → Eric's preview packet), the launch queue, or any ruled ranking. Items carry their existing rank/gate where one exists; the GM deposits in §8 are the map's new paper.

**Grades key:** HAVE = live, at the standard the aspect promises · THIN = present but shallow, partial, designed-but-unbuilt, or one layer deep · ABSENT = nothing live (recorded as designed-only where a design exists). "Designed" always names its deposit; a design is not coverage.

---

## §1 — Record-vs-HEAD corrections (HEAD wins; printed per the mandate)

1. **Games Coverage Audit (Oct 18) says both HazMat desks EMPTY.** Superseded at HEAD for **Awareness only**: PR-1 built the ERG Lookup Drill (member, live on all surfaces) + HazMat Awareness Test Day page later the same day (`webapp/lib/practicals-data.ts`; `hidden_files/PR-1 Build - Results - 2026-10-18.md`). **Operations is still EMPTY** — the audit's verdict survives there.
2. **Coverage Audit finding M-1 (FF-II Lab cross-list unlabeled) is CURED at HEAD:** `files/site/ff2.html` now prints the LAB-13 cross-list label verbatim ("these are Firefighter I gear packs, cross-listed for Firefighter II"). The underlying gap (zero `ff2`-coded Lab content) is unchanged.
3. **Section Completion Roll-Up (Oct 17) is stale in four places:** D/O "no artifacts on disk" (presence page + 4 LAB-K packs live) · "zero skill sheets authored anywhere" (HMA 1 + HMA 2 passed, PR-3) · "zero TEI live" (20 TEI inside the EMT 150) · Inspector banks "citations null ×50 / reviewStatus pending ×200" (all four inspector banks verified ×50, citations 50/50 at HEAD — Inspector evidence pass, `webapp/data/questions/*.json`).
4. **Two stale comments inside live code** (hygiene, §7): `webapp/lib/certs.ts` header claims banks "ff1 100, emt 90" (actual: 150/150, same file's own fields + JSON agree) and its `qotdLabel` doc comment claims the CFI QOTD label is "NFPA CFI · NFPA 1030" (actual value: `"NFPA CFI-I · NFPA 1031"`).
5. **Profile "Next-rung card" and the Career Ladder Map are NOT built.** The Profile exploration's P4 vote adopted the Next-rung card and GF-4 designed the Ladder Map; the disk shows neither (`webapp/app/profile/page.tsx` has no next-rung module; the Ladder Map exists only as F-6 in `files/Gaps and Firsts - Innovation Slate - 2026-10-17.md`, status OPEN). Any record implying they ship is corrected here: both are growth items (§4), not state.
6. **The FF-II PLUS boilerplate is NOT a defect.** Evidence passes flagged the line on FF pages — "PLUS adds the full 50-question Exam Sim — Fire Inspector II, at real Exam 67 pace" — as a contradiction. Adjudicated: the copy names FI-II expressly; it is the UO-1 cure's ruled scoped form (a cross-sell of the FI-II Sim), not an FF-II sim claim. The growth fact underneath it stands: **no FF desk has a timed bank or Sim of its own** (aspect rows below).
7. **D/O's teaching basis is split ON the page, by design:** the desk teaches NFPA **1010 (2024)** Ch. 11–17 + IFSTA D/O Handbook **4th ed.**, and prints that Washington's certification still cites the former NFPA **1002** + the Handbook's **3rd ed.** (`files/site/driver-operator.html`). Records that call the desk simply "NFPA 1002" are naming the WA layer. The unresolved piece is not naming — it is which basis the DO-2 bank keys to (DO-7 packet pull owed; §4 item GM-5 carries the ET-4 plan requirement).

---

## §2 — The aspect grid, desk by desk

### 2.1 Firefighter I (FF-I) — a main

| # | Aspect | Grade | Evidence |
|---|---|---|---|
| 1 | Bank depth | **HAVE** (at step 1) | 150 items, verified ×150, citations 150/150, 0 flagged (`webapp/data/questions/ff1.json`); trajectory step 300 = rank-19 drafting family, not yet drafted |
| 2 | Games/teaching | **HAVE** | Coverage audit COVERED: Size-Up Challenge (unique) + Lab ladder/SCBA/hose/PPE + Radio Reports ×3 + per-cert decks (`files/site/lab-data.js`) |
| 3 | Practicals | **ABSENT** | 0 authored of 59 designed (WA form 3000-420-076); page labels sheets "IN DEVELOPMENT" (`files/site/practicals-data.js` — HazMat-only data; `files/site/ff1.html`) |
| 4 | Pocket tools | **THIN** | EX-6 FF Skills Pocket Companion DEFERRED behind PR-5a by design; generic calculators only |
| 5 | Scenarios/sims | **THIN** | The Bottle (FG-1) + Kitchen Fire ED-6 test packet drafted, awaits Eric's pass (`95b4f8b`); The Call gated behind that test; no FF-I timed bank/Sim (FI-II-only by ruling) |
| 6 | Tutor corpus | **HAVE** | 150 question chunks = full bank (`webapp/data/tutor/manifest.json`) |
| 7 | Test-day support | **HAVE** | `kit-ff1.html` Exam Room Kit (materials list, authority walkthrough, JPR study map, skills-day checklist) + BookExam section; no national booking exists to link — stated honestly |
| 8 | Edition/currency | **THIN** | Bank maps NFPA 1010 (2024) Ch. 6; WA still tests to NFPA 1001-lineage packets — the split is the register's standing watch row (EX-W 1); page names its basis |
| 9 | Post-pass pathway | **THIN** | $69 owner ladder + "Next on your pathway" copy (FF-II · HazMat · EMT); no FF-I-specific post-pass artifact; Ladder Map unbuilt (§1.5) |
| 10 | Instructor/dept angle | **THIN** | Crew packs sell the System; EX-14 Classroom Pack deferred behind Class Pass's ship-gate (Class Pass itself is EMT-Guide-only at P-1) |

**Desk read:** the deepest live desk everywhere except the two aspects that were always a separate program — practicals (0/59) and scenario depth (designed, gated on Eric's Kitchen Fire pass).

### 2.2 Firefighter II (FF-II)

| # | Aspect | Grade | Evidence |
|---|---|---|---|
| 1 | Bank depth | **THIN** ⚠ | 50 items verified/cited (`webapp/data/questions/ff2.json`) = **one-third of FF-I's 150, and the growth wave is UNDRAFTED** — the only live selling desk with no drafted next wave. QA's preserved dissent, verbatim in spirit: FF-II's real problem is its bank, and games do not fix it |
| 2 | Games/teaching | **THIN** | 1 unique track game (The Senior Firefighter); **zero `ff2`-coded Lab content** — Lab layer is FF-I packs, cross-listed and now labeled (§1.2) (`files/site/lab-data.js`) |
| 3 | Practicals | **ABSENT** | 0 authored of 19 designed (form 3000-420-077); PR-6a sits behind PR-4/PR-5a/PR-6 in the ruled authoring order |
| 4 | Pocket tools | **ABSENT** | No FF-II-specific job aid; EX-6 covers FF-I/II jointly and is deferred behind PR-5a/PR-6a |
| 5 | Scenarios/sims | **ABSENT** (designed) | FG-33 The Report · FG-34 Check the Voids (ff2 deck) · FG-35 Pre-Plan, Drawn · FG-36 Support the System — all `digested-proposed`, none built; GEN2-7 Command Post is its deep form (T4 tail) |
| 6 | Tutor corpus | **THIN** | 50 chunks = the whole thin bank (`webapp/data/tutor/manifest.json`) — the tutor cannot out-teach the bank |
| 7 | Test-day support | **THIN** | BookExam section exists; **no FF-II Exam Room Kit** — the only FF main-track desk without one (kits exist for FF-I + FI-II only) (`files/site/` listing; `webapp/lib/products.ts`) |
| 8 | Edition/currency | **THIN** | NFPA 1010 Ch. 7 basis named in `certs.ts`; **the FF-II AccuracyProof names NO edition on either surface** (Proactive Hunt #3, H3-04 — fix pass queued) |
| 9 | Post-pass pathway | **THIN** | Pathway copy points forward to Driver/Operator — a desk with no bank and nothing to buy; the ladder leads to an empty room |
| 10 | Instructor/dept angle | **THIN** | Crew packs generic; FG-33/35 are officer-adjacent production skills with no department surface yet |

**Desk read:** the thinnest *selling* desk in the catalog. Every other thin desk is either pre-product (D/O, HazMat) or honestly labeled transitional (CFI); FF-II sells at full price on a 50-question base. This is the map's #1 structural finding.

### 2.3 Driver/Operator (D/O)

| # | Aspect | Grade | Evidence |
|---|---|---|---|
| 1 | Bank depth | **ABSENT** | No `do` bank exists (`webapp/data/questions/` — 6 banks + fi2-timed only); page prints "The written bank is in drafting" + Desk List join (`files/site/driver-operator.html`); DO-2 drafting (~55–70 SME hrs) not started on disk |
| 2 | Games/teaching | **THIN** | COVERED — Lab only (coverage audit): 4 LAB-K packs (pump panel · aerial · MWS · shuttle sequencer), **all PLUS tier, no member-tier pack**; no track game, deck, sample, or diagnostic (`files/site/lab-data.js`) |
| 3 | Practicals | **ABSENT** | 0 authored of 16 designed (Pumper matrix); DO-4 is last in the ruled authoring order |
| 4 | Pocket tools | **THIN** (designed) | EX-2 Pump-Ops Pocket Cards ADOPTED (the desk's first physical artifact), unbuilt; rides FG-45's demand gate |
| 5 | Scenarios/sims | **ABSENT** (designed) | FG-45 Say the Number · FG-46 Hold the Line · FG-47 Relay or Shuttle? · FG-48 Read the Chart · FG-49 Pre-Trip Verdict — all digested, none built; FG-45's ED-6 paper test is runnable at zero build cost and doubles as the DO-2 demand gate |
| 6 | Tutor corpus | **ABSENT** | 0 D/O chunks; manifest `perCert` has no `do` entry (`webapp/data/tutor/manifest.json`) — Ask the Desk cannot answer a pump question from D/O material |
| 7 | Test-day support | **THIN** | "How certification works" explainer (state/IFSAC route, WA FTA Pumper example, 70% WA written pass) — honest, but no kit, no checklist product, no test-day page |
| 8 | Edition/currency | **THIN** ⚠ | Naming is honest (§1.7) but the **bank basis is an open decision**: Desk basis 1010 (2024)/Handbook 4th vs WA's tested basis 1002 (2017)/Handbook 3rd; DO-7 packet pull owed; ET-4 requires the delta plan attach to DO-2 before authoring |
| 9 | Post-pass pathway | **ABSENT** | Pathway copy only ("the officer area is this desk's next room"); no product, no ladder rung, nothing to buy — by design until DO-5 prices at build |
| 10 | Instructor/dept angle | **THIN** | LAB-K packs key to the WA SFMO packets they name — department-legible content with no department offer attached |

**Desk read:** a Lab with a lobby. The desk proves demand-side seriousness (four packet-keyed packs) and has no base to sell. DO-2 is the desk; everything else is furniture.

### 2.4 ICC Fire Inspector I (FI-I / Exam 66)

| # | Aspect | Grade | Evidence |
|---|---|---|---|
| 1 | Bank depth | **THIN** | 50 items verified/cited, 2021-keyed (token census: `2021` ×43, `2024` ×0) (`webapp/data/questions/fi1.json`); growth wave (SECTION-INS-17) undrafted; the **2024 variant is audited + sized** (48 carry · 2 citation-only · 12 new items · ≈13–15 SME hrs) but unbuilt (`hidden_files/Exam 66 2024 Delta Audit - 2026-10-19.md`) |
| 2 | Games/teaching | **THIN** | 1 unique game (Code Basics Sprint) + shared inspector-family layer with **no per-level subsets** (coverage audit S-2; FG-37 is the cure, designed) |
| 3 | Practicals | **HAVE** (honest N/A) | Written-only credential; the surface says so verbatim and offers Spot as unlinked job-skills practice, "ICC does not test it" (`webapp/components/Practicals.tsx`) — the growth form is job-skills depth (FG-42/44), not sheets |
| 4 | Pocket tools | **THIN** (designed) | BX-7 code-book **Tab Kits = slate PURSUE #1** (first step is Eric's pass on the Tab & Find map); EX-1 Inspector's Field Pocket Guide ADAPTED; neither built |
| 5 | Scenarios/sims | **THIN** (designed) | FG-38 Classify It · FG-39 Egress Math · FG-20 Day's Route designed; GF-8 The Walkthrough (Field Bench) designed; no FI-I Sim (FI-II-only by ruling) |
| 6 | Tutor corpus | **THIN** | 50 chunks = the thin bank (`manifest.json`) |
| 7 | Test-day support | **THIN** | BookExam walkthrough HAVE (myICC → Pearson VUE/PRONTO, two-code-year note in the in-flight build); **no FI-I Exam Room Kit** (kits: FI-II + FF-I only); Exam 66 fee + duration honestly unprinted — both UNVERIFIED in the register |
| 8 | Edition/currency | **THIN → closing** ⚠ | The catalog's most-managed exposure: two code years live, Desk teaches 2021; **edition tab + naming fixes N-1/N-2/N-3 in flight**; Delta Brief renders in the tab; 2024 blueprint % split UNVERIFIED (ET-1 owns); variant trigger armed (≥15% declared-2024 in a month, or 60 days of ET-1 pulls) |
| 9 | Post-pass pathway | **HAVE** | The catalog's only $39 rung (FI-I guide owners → FI-II guide) + Systems Bundle/Career Track math; pathway copy names the 2024 choice honestly in the new build |
| 10 | Instructor/dept angle | **THIN** | Crew packs sell FI-II Systems; EX-8 Inspection Day Kit designed; Class Pass is EMT-only |

**Desk read:** a 50-question desk carrying the catalog's heaviest edition story — and the only desk whose cure is already fully sized and trigger-armed. What it lacks is depth (bank growth) and hands (Lab = zero, §2.5 note applies to all three inspector desks).

### 2.5 ICC Fire Inspector II (FI-II / Exam 67)

| # | Aspect | Grade | Evidence |
|---|---|---|---|
| 1 | Bank depth | **HAVE** (with a soft spot) | 50 regular + 50 timed = **100 unique items**, zero stem overlap (Inspector evidence pass); soft spot: the timed bank's explanations run a median **29 chars vs 234** in the regular bank, and its domain taxonomy (5 generic) ≠ the blueprint taxonomy (4) (`webapp/data/questions/fi2-timed.json`) |
| 2 | Games/teaching | **HAVE** | Coverage audit COVERED: unique Exam 67 Sprint + the catalog's only cert-scoped timed layer (Mini-Exam · Member Sprint · Exam Sim) + shared layer |
| 3 | Practicals | **HAVE** (honest N/A) | Written-only, stated verbatim (`Practicals.tsx`) |
| 4 | Pocket tools | **THIN** (designed) | Shares FI-I's unbuilt BX-7/EX-1/EX-8 set |
| 5 | Scenarios/sims | **THIN** (designed) | FG-15 Panel & Paper (its flagship form) + GF-9 Exam-Day Simulator designed; the Sim itself is the built scenario form |
| 6 | Tutor corpus | **HAVE** | 100 unique questions → 150 chunk records incl. timed (`manifest.json`) — deepest inspector coverage; inherits the timed bank's thin explanations |
| 7 | Test-day support | **HAVE** | The catalog's best: full Exam Room Kit $169 (exact-edition materials list, Tab & Find plan, scheduling walkthrough, exam-day checklist) + $320 strip + BookExam with retake honesty (`webapp/app/kit/fi2/page.tsx`) |
| 8 | Edition/currency | **THIN** ⚠ | 2021 named on every surface (bank tokens `2021` ×49/`2024` ×0); **Exam 67's 2024 edition is UNVERIFIED** — the desk is expressly denied an edition tab until ET-1/the sitting Catalog check resolves it; that single open question is the desk's whole exposure |
| 9 | Post-pass pathway | **THIN** | Points at the CFI desk (whose prep is legacy-labeled) + Sprint waitlist + officer door; no FI-II→CFI (1030) bridge artifact (GF-5 unbuilt, §2.6) |
| 10 | Instructor/dept angle | **HAVE** | Crew packs + Sprint cohort (waitlist form) + Bridge package exists as ops docs (`files/Bureau Bridge/`) |

**Desk read:** the most complete inspector desk and the Exam Sim's home. Its growth is quality-completion (timed-bank depth) and one verification (Exam 67's 2024 listing), not construction.

**Cross-inspector note (FI-I · FI-II · CFI):** all three desks have **ZERO Lab content** while their webapp cert pages render Lab cards — the static pages concede "inspector packs build on the same engines" (`files/site/fi2.html`, `files/site/cfi.html`). LAB-9 Plan Review Label Lab + LAB-11 Construction ID are the designed cures (IM-5/IM-7: gates changed, engines proven).

### 2.6 NFPA CFI (legacy CFI-I pipeline → CFI, NFPA 1030)

| # | Aspect | Grade | Evidence |
|---|---|---|---|
| 1 | Bank depth | **THIN** ⚠ | 50 items, **100% legacy CFI-I keyed** (NFPA 1031 (2014) §§, NFPA 1/101 (2021), IFSTA **8th** ed.; token census `1030` ×0, `2024` ×0); domains (Admin 13 · Systems 15 · HazMat 7 · Occupancy 15) **do not map the 1030 blueprint** (Admin 24 · Legal 5 · Field 55 · Plans 16 — no Legal, no Plans domain) (`webapp/data/questions/cfi.json`) |
| 2 | Games/teaching | **THIN** | 1 unique game (Which Standard?) teaching the legacy shelf under the successor's name (coverage audit S-1 sense caveat); Racer can fire for CFI with IFC/IBC content outside its reference shelf (M-2) |
| 3 | Practicals | **ABSENT** | The 17-activity practicum exists as printed split only (1030: 4 admin · 2 legal · 8 field · 3 plans) with an "in development" badge; **no activity cards authored**; Practicum Portfolio price still self-contradictory in the records ($39 vs $149–$249 — PRICING-8, Eric's ruling owed at the wave) (`webapp/components/Practicals.tsx`) |
| 4 | Pocket tools | **ABSENT** | EX-1 is ICC-keyed, not NFPA; INS-3 CFI merch held for the re-base; no NFPA field aid exists |
| 5 | Scenarios/sims | **ABSENT** (designed) | FG-17 Build the File (Admin is 24% of the 1030 blueprint, zero play today) + FG-15 CFI subset — both ride the re-base by design |
| 6 | Tutor corpus | **THIN** | 50 chunks, all legacy content; CFI-scoped retrieval discipline is proven (zero ICC chunk leakage, TDOC-1 case) — the tutor faithfully teaches the pipeline program because that is what exists |
| 7 | Test-day support | **THIN** | Dual-route BookExam (1030 application vs CFI-I pipeline route) is honest and complete as copy; two exam-fact sets print on one desk intentionally (1030: 72 Q/$499 · CFI-I: 100 Q/retest $249) |
| 8 | Edition/currency | **THIN** ⚠ | The catalog's largest transition, honestly labeled: desk headline = successor CFI (1030); products named CFI-I at point of sale; pipeline note dated "Verified Oct 17, 2026" (`webapp/components/CfiPipelineNote.tsx`); **the re-base itself is rank 23, gated on first revenue**; VFA sells a live 1030 course at $495 today (Next Cycle §3.1 — the #1 competitive gap) |
| 9 | Post-pass pathway | **THIN** (designed) | Recertification is the natural post-pass life (60 pts/3 yrs) — the Recert test-first slice was ADOPTED in the Opportunity Round and MDOC-8's renewal layer rides the re-base; neither built. **Never CE credit** (§6) |
| 10 | Instructor/dept angle | **THIN** | The desk's buyers ARE prevention officers/departments; the offer to them is crew packs on a legacy-labeled product until the re-base |

**Desk read:** an honestly labeled bridge to a desk that doesn't exist yet. The cheapest missing piece is not the re-base (XL, revenue-gated) — it is **GF-5, the 1030 Bridge page**: the trust artifact + demand capture that Next Cycle ranked inside the re-base wave and that still isn't built.

### 2.7 CFRI (NFPA 1030 Ch. 6) — future, rank 23B

| # | Aspect | Grade | Evidence |
|---|---|---|---|
| 1–7, 10 | All build aspects | **ABSENT** | Nothing built: no bank, slug, product, page, pack, sheet, or game (`webapp/lib/types.ts` — 6 cert slugs; `files/Catalog Roadmap.md` line 50 is the desk's fullest trace) |
| 8 | Edition/currency | **THIN** (homework done) | Blueprint pulled + verified (Admin 38 · Legal 2 · Field 60 · 10-activity practicum 3/1/6); fee $499 verified; **question count CONFLICTED — 73 (Program Overview V1 2026) vs 75 (nfpa.org/cfri) — prints nowhere until the Candidate Handbook resolves it** |
| 9 | Post-pass pathway | **THIN** (one live thread) | Its eligibility runs through NFPA 470 §5.2 HazMat Awareness — and the HazMat Awareness page already prints that cross-link (`webapp/app/cert/hazmat-awareness/page.tsx`) — the only place the future desk touches a live surface |

**Desk read:** correctly unbuilt (inside the re-base wave, first-revenue gate), with its homework done and its one factual conflict honestly parked. Growth = none until 23B's gate; watch = Keeper §5d on VFA shipping CFRI first.

### 2.8 NREMT EMT — a main

| # | Aspect | Grade | Evidence |
|---|---|---|---|
| 1 | Bank depth | **HAVE** (at step 1) | 150 items incl. **20 TEI** (12 multi + 8 order), TEI audit 106/106 (`webapp/data/questions/emt.json`); 300-step drafting is rank-19 family |
| 2 | Games/teaching | **THIN** ⚠ | Coverage audit says COVERED (Patient Call + Oxygen Path + Anatomy ×2) — but the *teaching* layer Eric found missing is still missing: **FG-21…FG-28 are all unbuilt** ("Docs only — nothing built," EMT Teaching Games digestion), and Patient Call itself is 6 disconnected MCQs wearing a scenario's name (F-GAME S3-1; NC-7 rebuild designed) |
| 3 | Practicals | **ABSENT** | **0 authored of ~12 designed** core stations (`files/Practicals - Process Dossiers…` §1.3); PR-4 is FIRST in the ruled authoring order now that PR-3 has passed — the slot is open and unfilled (`gen_practicals.py` emits HMA only) |
| 4 | Pocket tools | **THIN** (designed) | EX-3 EMT Assessment Pocket Guide ADAPTED (binding condition: no drug doses in pocket form), unbuilt |
| 5 | Scenarios/sims | **ABSENT** (designed) | NC-7 One Call rebuild · GEN2-4 Chart It · FG-12 The Encounter (absorbed into The Call's EMT form) — designed, none built; the desk's scenario layer is its most-designed, least-built aspect |
| 6 | Tutor corpus | **HAVE** | 150 chunks = full bank (`manifest.json`) |
| 7 | Test-day support | **THIN** | Voucher Bundle $229 + reveal plumbing + $104 honesty everywhere it matters (`webapp/lib/products.ts`; `BookExam.tsx`) — but **no dedicated EMT test-day page** (HazMat Awareness has one; EMT, a main, does not) |
| 8 | Edition/currency | **THIN** (managed) | **AHA Guidelines 2025 published Oct 22, 2025**; 30 bank items already cite AHA 2025 explicitly (`emt.json` citation census); the full **bank key-check flag is open** in EX-W (2) — partial keying without a completed check is precisely the state ET-3 exists to close |
| 9 | Post-pass pathway | **THIN** (designed) | Recert desk = test-first slice inside GF-10 (Opportunity Round ADOPT) — unbuilt; the Desk is not CAPCE-accredited and never sells CE (§6) |
| 10 | Instructor/dept angle | **THIN** (gated) | Class Pass RULED (P-1: $29/head, min 10, EMT Guide only) but **unbuilt** — hard ship-gate = counted redemption in the seat ledger (rank 22); EX-14 Classroom Pack deferred behind that same gate |

**Desk read:** the strongest bank on the Desk under the thinnest teaching layer — exactly the hole Eric spotted by eye on Oct 18. The bank is not EMT's problem; everything that teaches *around* the bank is.

### 2.9 HazMat Awareness

| # | Aspect | Grade | Evidence |
|---|---|---|---|
| 1 | Bank depth | **ABSENT** ⚠ | No bank exists; desks are pages-only ("paid packets in development," Desk List join) (`webapp/app/cert/hazmat-awareness/page.tsx`); **the HAZ-W blueprint decision (SECTION-HAZ-2/3) is the first domino** and is still owed |
| 2 | Games/teaching | **THIN** | ERG Lookup Drill LIVE (member; rounds A/B/C) — the desk's one game, built by PR-1 after the coverage audit's EMPTY verdict (§1.1); FG-13 Read the Tank designed to fill both HazMat desks |
| 3 | Practicals | **HAVE** (small) | **HMA 1 (member) + HMA 2 (plus) authored + PR-3 PASSED** — the only authored practicals in the entire catalog (`webapp/lib/practicals-data.ts`) |
| 4 | Pocket tools | **THIN** | EX-4 ERG Quick-Flip REJECTED 6–0 (official ERG is free); the surviving form — the lookup-path trainer — already lives as the ERG Drill + FG-51's designed extension |
| 5 | Scenarios/sims | **ABSENT** (designed) | FG-50 Is It HazMat? · FG-51 Place the Distances · FG-52 Make the Call — digested, none built; GEN2-6 Three Zones queued behind HAZ-W content (pairing law) |
| 6 | Tutor corpus | **ABSENT** | 0 HazMat chunks (`manifest.json`) |
| 7 | Test-day support | **HAVE** | Dedicated Test Day page built (PR-1) — **the only dedicated test-day page in the catalog** (`webapp/app/cert/hazmat-awareness/test-day/page.tsx`) |
| 8 | Edition/currency | **THIN** | ERG 2024 current (ERG 2028 in development — watch row); WA packet keys NFPA 1072 (2017) Ch. 4 while NFPA 470 is the consolidated standard — the 1072↔470 layering decision note is still owed (Roll-Up Wave 1) |
| 9 | Post-pass pathway | **THIN** | Pathway copy → Operations; the CFRI-eligibility cross-link prints here (§2.7) — the desk already feeds a future desk it can't yet sell |
| 10 | Instructor/dept angle | **ABSENT** | No product = no crew/Class Pass surface; pricing not set and **no price prints anywhere** (verified: zero `$` on HazMat surfaces, generator-enforced) |

**Desk read:** the proof-of-template desk — practicals + test-day + one drill, all built, wrapped around a missing bank. HAZ-W is the whole story.

### 2.10 HazMat Operations

| # | Aspect | Grade | Evidence |
|---|---|---|---|
| 1 | Bank depth | **ABSENT** | No bank; page-only desk (`webapp/app/cert/hazmat-operations/page.tsx`) |
| 2 | Games/teaching | **ABSENT** | **0 desk-specific games at HEAD** — the coverage audit's EMPTY verdict still stands for Ops (§1.1); FG-13 (cross-list) + FG-19 The Level Call designed |
| 3 | Practicals | **ABSENT** | 0 authored of 12 designed sheets (3 stations); PR-6 sits behind PR-4 + PR-5a in the ruled order |
| 4 | Pocket tools | **ABSENT** | ERG trainer is Awareness-keyed; nothing Ops-specific designed beyond FG-51's cross-list |
| 5 | Scenarios/sims | **ABSENT** (designed) | FG-53 Defensive Only · FG-54 Weigh the Sources · FG-55 Say It's Not Working — digested, gated behind PR-6 by their own placement |
| 6 | Tutor corpus | **ABSENT** | 0 chunks |
| 7 | Test-day support | **ABSENT** | No test-day page (Awareness has the catalog's only one) |
| 8 | Edition/currency | **THIN** | Same ERG/470 watch rows as Awareness; nothing desk-specific to expose yet |
| 9 | Post-pass pathway | **THIN** | The Awareness→Operations doorway exists as copy; Operations→(Officer/CFRI eligibility) threads are copy only |
| 10 | Instructor/dept angle | **ABSENT** | No product, no price, no crew surface |

**Desk read:** the emptiest desk in the catalog — honestly empty, which the segregation law prefers, but empty. Its growth is entirely downstream of HAZ-W + PR-6; nothing on this desk should be built out of order.

### 2.11 Fire Instructor I (future — Ops wave 2, lead item)

| # | Aspect | Grade | Evidence |
|---|---|---|---|
| 1–7, 10 | All build aspects | **ABSENT** | No page, product, bank, or slug at HEAD (`webapp/lib/types.ts` — 6 cert slugs) |
| 8 | Edition/currency | **THIN** (the gate itself) | The desk's blocker is one document: the **Ops-2 edition dossier** — WA SFMO tests Instructor I NOW on the IFSAC list (NFPA **1041** basis) while the standard has consolidated into NFPA **1020 (2025) Ch. 4**; the dossier establishes WA's 2027-cycle basis, with a pre-written fallback (bank keyed to 1020 Ch. 4 + printed 1041 crosswalk) (`hidden_files/Opportunity Round - New Programs and Incorporations - 2026-10-18.md` §1.3) |
| 9 | Post-pass pathway | **THIN** (structural) | Instructor I is the **gateway credential for the entire WA test-day workforce** (SFMO Evaluators/Senior Evaluators/Test Control Officers must hold it) and a prerequisite inside WA's officer chains — the desk sells into a system, not just a test |

**Desk read:** adopted, unblocked by exactly one research document, and the desk where Eric's own SME depth is deepest (14 years teaching). The dossier is S-cost; the bank waits on Eric's ruling on the dossier's result.

### 2.12 Fire Officer I (future — Ops wave 2)

| # | Aspect | Grade | Evidence |
|---|---|---|---|
| 1–7, 10 | All build aspects | **ABSENT** | No cert desk at HEAD. **Do not conflate:** the Officer Area / officer door EXISTS (free Officer Development Library front room, crew packs, `files/site/officers.html`) — that is officer *development content*, not a Fire Officer I *certification desk*; the cert desk has no bank, product, or page |
| 8 | Edition/currency | **THIN** (the gate itself) | Lineage **NFPA 1021 → NFPA 1020 (2025)**; the transition is live and uneven by state (Ohio already on 1020; Alabama converting, ~Jan 1, 2027; WA's pages still key 1021) — the same Ops-2 dossier serves both programs (Opportunity Round §1.4) |
| 9 | Post-pass pathway | **THIN** (dependency) | Its prerequisite chain (FF-II + HazMat Operations lineage + Instructor I) runs through **two thin desks and one empty desk at HEAD** — Officer I's audience is real, but the Desk's own ladder to it is unfinished; GEN2-7 Command Post + FG-33/35 are its proto-content |

**Desk read:** correctly sequenced behind the dossier and Instructor I. Its map value is the dependency print: Officer I cannot be a near-term desk while FF-II is at 50 and HazMat Operations is empty — growing the base IS growing Officer I's runway.

---

## §3 — Cross-desk patterns (what the grid says when read sideways)

1. **The base is two desks deep.** Only FF-I and EMT sit at the trajectory's first step (150). Everything else that sells is at 50, and FF-II's 50 has no drafted successor. The parity trajectory is currently a two-desk fact and a ten-desk promise.
2. **Practicals are a HazMat program wearing a catalog-wide design.** 104 sheets + 17 activity cards designed; **2 sheets authored** (both HazMat Awareness). The authoring pipeline (template → batch → Eric's pass) is proven and idle; the ruled order (PR-4 EMT → PR-5a FF-I → PR-6 HazMat Ops → PR-6a FF-II → DO-4 D/O) is a queue of SME hours, not a research problem.
3. **The Lab serves three pathways and points at itself from six.** FF/EMT/D-O have packs; all three inspector desks have zero — while rendering Lab cards. The gap is content packs on proven engines (LAB-9/LAB-11), not engineering.
4. **The tutor's depth is exactly the banks' depth** — 550 question chunks mirror the 550-item corpus desk-for-desk. Every bank item in §4 is simultaneously a tutor item; D/O and HazMat's zero-chunk state means Ask the Desk is mute on two desks the site presents as full citizens.
5. **Test-day support is inverted.** The catalog's only dedicated test-day page belongs to HazMat Awareness (a desk with nothing to sell), its best kit to FI-II, a kit to FF-I — and EMT, a main with a voucher product, has no test-day page, while FF-II and FI-I have no kits. The pattern exists three times in three partial forms; completing the set is cheap because every component is already designed once.
6. **Every future desk is gated by exactly one document or one decision, not by appetite:** Instructor I + Officer I → the Ops-2 edition dossier · CFRI → the re-base trigger + the 73-vs-75 handbook resolution · HazMat ×2 → the HAZ-W blueprint · D/O → DO-7 + the ET-4 basis plan · CFI 1030 → first revenue. The map's cheapest growth is paperwork that already has a named owner and a pre-written fallback.
7. **Post-pass is the catalog's thinnest aspect overall.** One $39 rung (FI-I→FI-II), one $69 ladder (everywhere, generic), pathway copy, and two designed-but-unbuilt artifacts (Ladder Map GF-4 · profile Next-rung card). Members who pass — the Desk's happiest users — land on copy. The renewal/recert layer (EMT Recert · CFI recert · MDOC-8) is designed for two desks and built for none.

---

## §4 — Cross-desk growth list, ranked

Scored by (member value × authority-cleanness × build cost), queue-respecting: an item's existing rank/gate is printed and governs; this list orders *growth attention*, it does not re-sequence the build queue.

| # | Item | Desks | Gate / trigger | Cost |
|---|---|---|---|---|
| 1 | **FF-II bank growth wave — DRAFTING** (50→100 first step): the only selling desk with no drafted wave; closes QA's standing dissent; Base-First's own first claim after the mains | FF-II | Eric's pass at integration (drafting needs no gate); rank-19 family | L (SME drafting) |
| 2 | **PR-4 EMT core practicals authoring** (~12 sheets in ~10-sheet Eric-passed batches): first open slot in the ruled authoring order; template + pipeline proven by PR-3 | EMT | Eric's pass per batch (standing law) | M (SME) |
| 3 | **HAZ-W blueprint decision + HazMat Awareness bank wave 1** (50): one decision unlocks two desks' products, GEN2-6's pairing, FG-50/51/52's substrate, and the CFRI eligibility story the Awareness page already prints | HMA → HMO | Blueprint = Coordinator/SME decision doc; bank = Eric's pass per batch; pricing ruled at build (PRICING-2) — nothing prints before | M (decision) + L (bank) |
| 4 | **GF-5 CFI (1030) Bridge page**: the interim trust artifact for the catalog's #1 competitive gap — successor facts, pipeline honesty, Desk List demand capture for the re-base | CFI (+ FI-II post-pass) | Public claims pass (Eric); rides rank 23's front, does NOT need the revenue trigger — it is how the trigger gets measured | S |
| 5 | **DO-2 D/O Pumper bank drafting, with the ET-4 basis plan attached** (1010-teaching vs WA-1002-tested, resolved from DO-7's packet pull before item one is authored); FG-45's paper ED-6 test runs first as the demand gate at zero build cost | D/O | Eric's ruling on the basis plan + his pass per batch; DO-5 prices at build | L (SME) |
| 6 | **Inspector Lab packs — LAB-11 Construction ID first, LAB-9 Plan Review Label Lab second**: ends the three-desk Lab zero on proven engines; LAB-11 is the cheapest L2 content per unit of candidate value (IM-7) | FI-I · FI-II · CFI(forms ride 23) | Eric's pass per pack; LAB-9's CFI Plans deck is a rank-23 deliverable by definition | M each |
| 7 | **FI-II timed-bank depth pass**: explanation depth (median 29 → house standard) + domain taxonomy aligned to the blueprint 4; completes a HAVE instead of building anything new; lifts 50 tutor chunks with it | FI-II | SME pass; any *answer* change exits to Eric per flag discipline | S–M |
| 8 | **FG-37 per-level Spot/Racer subsets**: re-slice already-passed content per cert level (FI-I fundamentals vs FI-II systems/admin); removes CFI from the IFC/IBC Racer set entirely (outside its shelf) | FI-I · FI-II · CFI | Eric's pass on level assignments + the CFI-I pipeline label wording | S |
| 9 | **EMT teaching batch, first slice**: FG-21 Word Parts + FG-23 The Med Kit (panel #1/#3 of the batch), with FG-22 Take the Vitals' paper ED-6 test run in the same motion (it gates FG-24/25) | EMT | Eric's pass: term list (FG-21) + the full five-drug table (FG-23, the batch's heaviest pass) | S–M each |
| 10 | **FI-I 2024 variant bank** (38 carried + 12 new, per the delta audit): fully sized, ET-4 delta plan already attached (the audit itself) | FI-I | **Trigger-armed, do not build early (ET-3):** ≥15% declared-2024 share in any month OR 60 days of ET-1 pulls with no contrary signal; Eric's pass ≈35 min across two sittings | ≈13–15 SME hrs |
| 11 | **Post-pass completion set**: GF-4 Career Ladder Map (content-only; every input already verified) + the profile Next-rung card (P4/QC-4 design exists) — makes every pass land somewhere named | All | Ladder Map: claims pass on cost/prerequisite lines; Next-rung: rides Profile P1 wave | M / S |
| 12 | **FF-II Exam Room Kit**: the kit pattern, proven twice (FI-II, FF-I), for the FF main track's second rung — state-testing concierge form | FF-II | Eric's claims pass on the materials list (standing kit gate) | S–M |
| 13 | **EMT test-day page**: parity with the HMA page; NREMT specifics already verified ($104/attempt · ATT 90 days · course-completion 2 years) | EMT | Copy through the normal claims pass | S |
| 14 | **Ops-2 edition dossier** (Instructor I + Fire Officer I, one document): WA's 2027-cycle testing basis for both programs, from SFMO/FTA published pages; pre-written fallback in the Opportunity Round record | INS-I · OFF-I | Eric rules on the dossier's result; Desk List capture rides the Officer Area door | S |
| 15 | **NC-7 One Call rebuild + GEN2-4 Chart It** (the EMT scenario pair): converts the desk's flagship "scenario" from 6 disconnected MCQs into one played call + its chart | EMT | Eric's pass per scenario batch | M each |
| 16 | **HazMat Operations first content**: FG-13 Read the Tank (fills both HazMat desks; labeled cross-list is rule-consistent for ERG-pattern content) ahead of PR-6's sheets in their ruled slot | HMO (+ HMA) | Eric's pass: container set + keys; PR-6 keeps its queue position | M |

**Sequencing note:** items 1–3 and 5 are drafting/authoring work that runs in parallel lanes without tree conflicts and consumes the Desk's actual scarce resource (SME hours + Eric's batched passes). Items 4, 7, 8, 13, 14 are S-cost completions/documents. Item 10 is deliberately *not* ranked by its readiness — its trigger is the ranking.

---

## §5 — Top-5 develop-next (panel-voted) + the ballots

Three seats voted independently on the candidate set (A–H, +I for the QA seat) under the same scoring rule as §4 — **Candidate/Student · Instructor/Training Officer · QA/SME-Integrity**. The result was the strongest convergence any round in this program has produced: **all three seats ranked the same item #1, all three placed the same three items in their top 5, and all three independently filed the same dissent** (below).

### The five

1. **FG-37 — Per-level Spot/Racer subsets** *(§4 item 8 — promoted by unanimous vote).* One-line reasoning: the only item on the table that is simultaneously S-cost, zero-new-accuracy-debt (a re-slice of already-passed, already-cited content), and three-desk in reach — FI-I and FI-II stop sharing one undifferentiated set, and CFI leaves the IFC/IBC Racer set it never belonged in.
2. **FF-II bank growth wave — drafting** *(§4 item 1).* One-line reasoning: Base-First where it hurts most — a full-price selling desk at 50 questions beside its sibling's 150, with no drafted wave; every seat named it, the Instructor seat in the words "I won't assign a 50-question bank twice."
3. **GF-5 — CFI (1030) Bridge page** *(§4 item 4).* One-line reasoning: S-cost honesty that protects buyers from mistaking legacy CFI-I prep for the current credential, and converts the re-base's first-revenue trigger from a guess into captured demand.
4. **PR-4 — EMT core practicals authoring** *(§4 item 2).* One-line reasoning: the ruled authoring order's open slot on a main desk — "written questions don't fail EMT students, practicals do" (Candidate seat) — on a pipeline PR-3 already proved.
5. **HAZ-W blueprint decision + HazMat Awareness bank wave 1** *(§4 item 3).* One-line reasoning: the first domino for two desks — the QA seat's condition is the item's shape: "decision first, bank second; the owed 470-vs-1072 layering note is the gate."

**Just outside, one ballot each (recorded, not rounded away):** **F — Inspector Lab packs** (Instructor seat, #3: "plan review / construction ID are exactly where classroom recall dies in the field") · **I — FI-II timed-bank depth pass** (QA seat, #2, swapped in over the printed candidate list: "fixes shipped debt before new build") · **H — EMT teaching-games first slice** (Candidate seat, #5: "pure memorization pain turned into games makes me stay").

**Why §4 and §5 order differently:** §4 ranks growth *attention* across the whole portfolio (SME-authoring waves weigh heaviest there); §5 ranks *develop-next* — and on that question the panel was unanimous that the cheapest, cleanest, already-passed content move goes first. Both orders stand in this record; §5 governs the next five starts, §4 governs the portfolio's center of gravity.

### Ballots (as cast)

- **Candidate/Student:** G · D · A · B · H — #1: G
- **Instructor/Training Officer:** G · A · F · D · B — #1: G
- **QA/SME-Integrity:** G · I · D · A · C — #1: G

### ⚠ Preserved dissent — the DO-2 condition (all three seats, independently)

The panel's one unanimous act besides the #1 pick was refusing item E (DO-2) its place until a precondition lands. Each seat's words, preserved:

- **QA/SME-Integrity:** "Do not draft E — the D/O Pumper bank — until the DO-7 packet pull resolves NFPA 1002 (2017) / Handbook 3rd ed. vs. NFPA 1010 (2024) / Handbook 4th ed.: a bank built on an unresolved edition basis is accuracy debt on day one, whatever delta plan is attached under ET-4."
- **Instructor/Training Officer:** "Demote E (DO-2 D/O Pumper) until the NFPA 1010 vs. WA 1002 edition basis is written and Eric-signed — drafting a Pumper bank on a split basis will teach my students answers that are right in one book and wrong on their actual test."
- **Candidate/Student:** "Demote E (DO-2 D/O Pumper bank) until the edition basis — NFPA 1010 vs WA's 1002 packets — is settled in writing first; as a student I cannot afford to pay for and study a bank keyed to the wrong standard."

**Coordinator's ruling on the dissent: ADOPTED as a binding condition on §4 item 5.** DO-2's next action is not drafting — it is the basis paper itself (DO-7 packet pull + the ET-4 delta plan, written and Eric-signed). This is ET-3 applied to the Desk's own roadmap: teach to the exam the candidate will actually sit, decided before item one exists. FG-45's zero-cost paper test may still run — it measures demand, not content, and commits no basis.

---

## §6 — Explicit KILLS (aspects that should NOT be developed)

1. **CE credit, in any form, on any desk — permanent.** The Desk holds no accrediting authority (not CAPCE; NREMT recert is CE-based but the Desk cannot sell the credit). Selling or implying CE is the MP2-5 violation in uniform (EX-K1, rejected 6–0). The lawful forms are the Recert *prep* desks (test-first slices) — prep, never credit.
2. **Anything that reads as the Desk issuing a certification** — Desk-issued extinguisher/CERT/CPR/Stop-The-Bleed credentials were each rejected 6–0 (BCJ round); certificates of completion that print their own limits are the ceiling (MP2-5's print audit governs every completion-shaped surface this map grows).
3. **Reproduced code tables as game/pocket content.** FG-39/FG-40's adopted build condition is the law: factors and MAQ values are **given in the stem**, tables are never reproduced (the Density Call kill is the precedent — sprinkler design math is the designer's work product, not the credential's).
4. **A CFI "edition tab."** Legacy CFI-I and CFI (1030) are two credentials, not two editions of one exam (KC-9). The tab pattern (KC-8) applies to live edition *choices* (ICC code years, guideline years), never to program succession; CFI's discipline is naming + the Bridge page.
5. **A second D/O (or any) bank keyed to the other edition as a separate product.** One bank, one named basis, a printed crosswalk where the lineage allows (the Ops-2 fallback pattern). Two-basis product lines double the pass burden and print an edition muddle ET-3 exists to prevent.
6. **New desks beyond the adopted set** — HazMat Technician, ARFF, Paramedic, and AEMT stay at their dispositions (Eric closed AEMT + Paramedic entirely; Technician/ARFF deferred in the Opportunity Round). A paid Wildland desk stays killed (selling free material back to recruits). This map grows the adopted portfolio; it does not re-open closed doors.
7. **Interim content spend on the legacy CFI-I shelf beyond the S-1 heading qualifier.** Which Standard?'s re-point rides the rank-23 re-base; growing legacy-keyed games/bank content now spends against a closed program (coverage audit §6.8 concurs).
8. **Backfilling an empty desk with another cert's content** to make it look covered — the segregation law's core case (coverage audit §6.5: an honest empty desk is rule-compliant; a filled-wrong one is not). HazMat Operations stays empty until its own content passes.
9. **ERG Quick-Flip as a product** (EX-4, rejected 6–0): PHMSA's ERG is free in print and app; a Desk look-alike is either reproduction or staleness on a rig. The trainer form (have: ERG Drill; designed: FG-51) is the whole lawful surface.
10. **White-label licensing of the banks** (EX-K1, rejected 5–1, Sales' dissent preserved in the EX record) and **live tutoring by Eric as a service** (EX-K1, 6–0) — both re-stated here because growth maps attract them; Class Pass is the lawful cohort form, the tutor is the lawful scale form.

---

## §7 — Hygiene flags surfaced by the evidence passes (not growth items — routed to the standing correction pipeline)

1. `webapp/lib/certs.ts` header comment states bank sizes "ff1 100, emt 90" — false against its own file's fields and the bank JSONs (150/150). Same file's `qotdLabel` doc comment misstates the CFI label value. Comment-only; fix in the next touch of the file.
2. `webapp/lib/products.ts` comment claims the EMT voucher bundle's LS variant is gated to the EMT line, and `types.ts` carries a `gated?: "emt-line"` field — but the bundle record carries no `gated` field, so `productsForCert()` returns it ungated. Either the gate or the comment is wrong; the record should say which (EMT/cross-cutting evidence pass).
3. **D/O page's generic practice card:** `files/site/driver-operator.html` carries the "Ten minutes or less" card (Mini-Exam + Miss Deck) although D/O has no bank — the shared Mini-Exam is 10 FI-II questions. Same generic-card pattern prints on both HazMat pages (cross-cutting pass). Whether this is a lawful generic door or a segregation adjacency is a QA call for the correction pipeline, filed here as a question with evidence, not adjudicated by this map.
4. **Webapp inspector Lab cards** render on `fi1/fi2/cfi` cert pages while Lab data contains zero inspector packs (static pages concede the packs are future builds). The Doctrine chain's honesty standard for doors applies; routed with §4 item 6 as its content cure.

*Map prepared Oct 19, 2026. Evidence: three read-only HEAD passes (FF cluster · Inspector cluster · EMT/HazMat/cross-cutting) + the records cited per row. Nothing was built, edited, or re-sequenced by this pass.*

---

## §8 — Deposits from this map (GM-1…GM-12, appended to `hidden_files/evolution-backlog.md`)

- **GM-1** — FG-37 promoted: panel's unanimous develop-next #1 (cross-ref FG-37).
- **GM-2** — FF-II growth wave DRAFTING as a named work item (cross-ref SECTION-FF1 / rank 19).
- **GM-3** — GF-5 Bridge page: build-ready note — needs Eric's claims pass only, NOT the re-base's revenue trigger (cross-ref GF-5).
- **GM-4** — PR-4 EMT core practicals: authoring slot confirmed open (PR-3 passed) (cross-ref PR-4).
- **GM-5** — DO-2 basis paper as the D/O desk's next action + the panel's binding condition (cross-ref DO-2/DO-7, ET-4).
- **GM-6** — HAZ-W blueprint decision document (cross-ref SECTION-HAZ-2/3).
- **GM-7** — FI-II timed-bank depth pass (explanation depth + taxonomy alignment) — new named item, from the QA seat's ballot.
- **GM-8** — Inspector Lab pack order: LAB-11 before LAB-9 (cross-ref IM-7/IM-5).
- **GM-9** — State correction: GF-4 Ladder Map + profile Next-rung card are DESIGNED, NOT BUILT (status hygiene, cf. NC-6).
- **GM-10** — Hygiene flags bundle (§7) routed to the correction pipeline.
- **GM-11** — This map's kills (§6) restated as backlog law so they are not re-proposed.
- **GM-12** — Kit/test-day completion set: FF-II Exam Room Kit + EMT test-day page (cross-ref §4 items 12–13).

*End of map. Eric hears the top-5 (§5) as the gold; the full grid is the working record.*
