# Section Completion Review — Inspector Desks (FI-I · FI-II · CFI) — 2026-10-17

**Lane 3 — Section Completion Review. READ-ONLY review; this dossier is the only file written.**
**Scope:** ICC Fire Inspector I (Exam 66), ICC Fire Inspector II (Exam 67), NFPA CFI / CFI-I desk — static site (`files/site/fi1.html`, `fi2.html`, `cfi.html`, `kit-fi2.html` + home/products surfaces), PWA app (`files/app/`), Next.js webapp (`webapp/` — `lib/certs.ts`, `lib/products.ts`, `components/BookExam.tsx`, `components/Practicals.tsx`, `components/CfiPipelineNote.tsx`, `data/questions/fi1.json`, `fi2.json`, `fi2-timed.json`, `cfi.json`).
**Standard judged against:** Desk Team cycle (`files/Desk Team.md` §61–64: complete → audit → consumer tests → ideas → implement → cut → verify → merge; a section "holds at standard" after audit + consumer tests + a full re-check) and the Grand Consensus Audit Charter (`files/Grand Consensus Audit - Charter - 2026-10-17.md`, SME lanes L7 FI-I, L8 FI-II, L9 CFI).
**Method:** every claim below was checked on disk in this pass (file reads, censuses, bank computations). Where a prior report's claim was re-verified, it says so; where it rests on a builder's summary, §6 flags it.

---

## 1. Section state

The Inspector Desks are the Desk's most fact-disciplined section and its least finished one: the three banks (FI-I 50, FI-II 50, CFI-I 50, plus the FI-II timed 50) are on disk at the ruled counts with clean blueprint proportionality (FI-I 18/48/18/16 against Exam 66's 18/48/17/17; CFI-I 13/15/7/15 against 25/30/15/30), zero flagged items, zero duplicate stems, and zero FI-II↔timed stem overlap (all computed this pass); the verified exam facts print exactly and only where verified (Exam 67: $320 · 50 Q · 2 hrs · open book · scaled 75 · FI-I prerequisite on every surface; Exam 66: 60 Q · open book with **no fee and no duration anywhere** — census-clean); BookExam blocks are correct for all three certs on static + webapp; the FI-II Exam Room Kit's exact-editions list (2021 IFC 3400S21 / ISBN 978-1-60983-959-8 · 2021 IBC 3000S21 / ISBN 978-1-60983-955-0 · IFSTA item 36913) matches the IFSTA adjudication on both kit surfaces; and the CFI desk's interim two-shelf state — CFI (NFPA 1030) headline with verified successor specs (72 Q · 3 hrs · $499 · blueprint 24/5/55/16 · practicum 4/2/8/3) over plainly labeled CFI-I pipeline/retester products under a dated closure banner — is honest and, since Fix Loop C, consistent on the desk page, home, and products. What the section does **not** have is any of the cycle's closing evidence: Grand Audit lanes L7/L8/L9 have never run (Results file is blank), Panel Round 2 has never touched these desks, the judged tree is uncommitted, the FI-II timed bank fails the charter's citation and position-balance evidence as stored, two money-path copy defects survive (the pathway prerequisite-chain language on static, and the $69 upgrade attached to the wrong ownership at the FI-I exit), and the CFI (1030) re-base — the desk's actual future — has nothing staged beyond routing copy. The section is a strong draft at the audit's front door, not a section that holds at standard.

---

## 2. Completion gap list

Classes: **missing** = not built/recorded · **weak** = present but below standard · **stale** = superseded content still standing · **unproven** = claimed but not evidenced on disk. "Blocks" = blocks "holds at standard" under the Desk Team cycle / Charter §1 (a lane with an open finding has not signed).

### Verification & cycle gaps

**G1 — Grand Audit SME lanes L7 (FI-I), L8 (FI-II), L9 (CFI) have never run. — missing · BLOCKS**
Evidence: `hidden_files/Grand Consensus Audit - Results - 2026-10-17.md` — every lane section blank, no sign-off lines, Run Identity empty. Charter §4 fires the audit only on the trigger bake; no inspector verdict, citation spot-check, blueprint computation, or identity census exists as an audit artifact. Without L7–L9 signatures the section cannot hold at standard by definition.

**G2 — Consumer Panel Round 2 has never probed the Inspector Desks. — missing · BLOCKS**
Evidence: Results file L15 blank; `hidden_files/Consumer Panel Round 1 - 2026-10-17.md` is the only panel record. The Desk Team cycle requires consumer tests before a section holds; Round 1 predates the CFI re-base identity, the Kit build, the Practicals sections, and the pathway maps — the current inspector surfaces have never been cold-walked by a persona.

**G3 — The judged inspector state is uncommitted working tree. — unproven/stale · BLOCKS (cycle)**
Evidence: `git status` on HEAD `a3772c8`: `M files/site/fi1.html`, `M files/site/fi2.html`, `M files/site/cfi.html`, `M files/site/kit-fi2.html`, `M files/site/index.html`, `M files/site/products.html`, `M webapp/components/BookExam.tsx`, `M webapp/lib/products.ts`, `?? webapp/components/Practicals.tsx` (untracked). Desk Team cycle steps "verify → merge" and the evolution loop's commit step have not landed for the material every Oct 17 evening review judged; a bake from HEAD ≠ the tree on disk.

**G4 — No sample→Desk Check run records exist for any inspector desk. — unproven · does not block alone (feeds G1)**
Evidence: `hidden_files/` holds Sample Report Run Records for FF-I and EMT only (static + webapp each); none for fi1/fi2/cfi. The inspector pages promise a Desk Check report after the 15-Q sample; that path has no verification artifact, unlike the two desks that got run records at packet integration.

**G5 — PWA app inspector-bank parity is unverifiable from the goal files. — unproven · does not block alone (L7–L9 must sample the baked artifact)**
Evidence: inspector banks ship inside the app's encrypted vault payload; `files/app/data.js` carries cert metadata only. App pricing CFI-I labeling verified (`files/app/pricing.html`: CFI-I products named, pipeline line present) and app BookExam cards exist, but bank presence/count/parity against `webapp/data/questions/` cannot be confirmed from disk in this pass.

### Accuracy & honesty gaps in shipped content

**G6 — Pathway copy still chains FI-II → CFI as a ladder sequence on static surfaces and webapp PathwayNext. — weak · BLOCKS**
Evidence: `files/site/index.html` + `files/site/products.html` Inspector Pathway: FI-I → FI-II → NFPA CFI "tops the ladder" with no eligibility correction; `files/site/fi1.html` Next block: "The ladder tops out at the NFPA Certified Fire Inspector"; `files/site/fi2.html`: "One rung remains on this ladder: the NFPA Certified Fire Inspector"; `files/site/cfi.html` Next block: "top rung of the inspector ladder… start lower on the same ladder"; `webapp/components/Practicals.tsx` PathwayNext (fi2: "Next rung: NFPA Certified Fire Inspector — the NFPA track at the top of the inspector ladder"; cfi: "top rung"). CFI (1030) eligibility is a high-school diploma (Transition Verification §2.1) — there is no FI-II → CFI prerequisite. The correction already exists in-house and proves the standard: `webapp/app/page.tsx` + `webapp/app/products/page.tsx` now read "Fire Inspector II requires Fire Inspector I certification, while the CFI (NFPA 1030) is a separate credential you can sit on a high-school diploma." This is New Material Review H11, explicitly left alone by Fix Loop C and still open on the static surface set. Disagreement with the context map noted: the map scopes H11 to the webapp ladder sentence; on disk the webapp *home/products* sentence is fixed and the residual is static + PathwayNext.

**G7 — The FI-I pathway exit attaches the $69 FI-II System upgrade to the wrong ownership, and the $236 ladder total is disclosed nowhere. — weak · BLOCKS (money-path accuracy)**
Evidence: `files/site/fi1.html` Next block and `webapp/components/Practicals.tsx` PathwayNext (fi1), identically: "owners of this desk's Guide get the FI-II Guide for $39 at the owner price — the FI-II Exam System is $69 as a guide-owner upgrade." The catalog's own law (`webapp/lib/products.ts` lines 17–19, 69–90): the $69 `*-system-upgrade` adds **that title's** Exam System to **that title's** Guide; the only FI-I-owner price is `fi2-guide-upgrade` $39. An FI-I Guide owner cannot buy the FI-II System for $69 — they must first own the FI-II Guide ($39), then its $69 upgrade ($59 + $39 + $69 + $69 = the $236 ladder the Pricing Review §5/PR3-6 asked to disclose at exactly this exit; census: "$236" appears 0 times on any surface).

**G8 — FI-II timed bank carries no citations as stored, and its rationales are an order of magnitude thinner than the desk standard. — weak/missing · BLOCKS (L8 cannot sign)**
Evidence: `webapp/data/questions/fi2-timed.json`: `citation: null` on 50/50 items; explanations embed pinpoints inconsistently and several are bare assertions ("18 inches in most arrangements." · "75 feet." · "Monthly visuals; annual maintenance."). Explanation length: median **30 chars** (min 8, max 70) vs FI-II main bank median **233 chars** (computed this pass). `files/site/timed-bank.js` ships the same thin notes. Charter L8's evidence standard is citation checks from shipped data — as stored, there is nothing to spot-verify against. The timed bank is the PLUS Exam Sim's entire content.

**G9 — Timed-bank stored answer positions fail the charter's balance class on the webapp; the two surfaces store different forms. — unproven/weak · BLOCKS (L8 evidence as written)**
Evidence: computed this pass — `fi2-timed.json` answerIndex distribution **14 / 27 / 8 / 1**; `files/site/timed-bank.js` distribution **13 / 13 / 12 / 12** (the static generator re-ordered options). Charter L8 expects "13/13/12/12 class" from shipped data. User harm is mitigated on the webapp by the per-run shuffle seed (`webapp/app/practice/[cert]/sim/page.tsx` mints a fresh seed; options shuffle presentation-only per `webapp/lib/quizrun.ts`), but the stored-data check fails on one of three surfaces and no report records which form was measured. The main banks are clean (fi1 12/14/12/12 · fi2 14/12/12/12 · cfi 13/13/12/12).

**G10 — Timed-bank domain taxonomy diverges from the FI-II desk's blueprint domains. — weak · does not block alone**
Evidence: `fi2-timed.json` domains = 5 × 10 (General Provisions · Occupancies · Systems · Administration · Regulated Materials); `fi2.json` = 4 domains weighted 18/11/11/10 (General Provisions for Fire Safety · Occupancies · Regulated Materials and Processes · General Inspection Administration), matching the Study Guide Outline's Exam 67 blueprint weight (18/11/11/10). Exam Sim domain scores therefore cannot be read against Exam System Desk Check domains — two incompatible scorecards for one exam on one desk.

**G11 — Shipped bank data contradicts the flag-resolution record: `reviewStatus: "pending"` on all 200 inspector questions. — stale/unproven · BLOCKS (clean SME sign-off)**
Evidence: computed this pass — fi1 50/50, fi2 50/50, fi2-timed 50/50, cfi 50/50 all `reviewStatus: "pending"`, `flagged: false` throughout. Against that: `files/Review Checklist - VERIFY Flags by Cluster.md` progress tracker records FI-II F1/F2 (18), FI-I I1/I2/I3 (23), CFI-I C1–C6 (25) all RESOLVED Oct 16, 2026, and `hidden_files/CFI-I VERIFY Flag Decision Log - 2026-10-16.md` records zero CFI-I flags remaining. Either the field was never updated when the delegated review landed, or the logs overstate. An L7–L9 auditor reading shipped data sees an unreviewed bank; there is no timed-bank VERIFY/provenance record at all.

**G12 — FI-II Kit affiliate disclosure claims commissions that cannot occur while the Associates tag is dormant. — weak · BLOCKS (L8 "Amazon tag state honest")**
Evidence: `files/site/kit-fi2.html` and `webapp/app/kit/fi2/page.tsx`: Amazon links are plain ISBN searches (`amazon.com/s?k=9781609839598` etc., no tag) — the page's own header comment states links stay untagged "until the Associates tag exists (launch sitting)" — while the printed FTC disclosure reads "The Amazon links on this page are affiliate links — if you buy through one, we earn a small commission." Both cannot be true today. The tag is a sitting item; the disclosure wording is a section gap fixable now (same defect class on the FF-I kit, cross-ref).

**G13 — CFI-I questions are served under the successor program's name in Question of the Day. — weak · does not block alone**
Evidence: `webapp/lib/certs.ts`: `qotdLabel: "NFPA CFI · NFPA 1030"` for the cfi desk whose bank is CFI-I; `files/site/qotd-pool.js`: cfi entries carry `"cn": "NFPA CFI"` while stems self-describe as "under the CFI-I job performance requirements" citing NFPA 1031 / IFSTA 8th ed. / 2021 codes. Everywhere else the desk's law is "labeled CFI-I at any point of sale"; QOTD is the one surface where CFI-I content wears the unqualified 1030 label.

**G14 — The CFI page's citation-assurance line claims the wrong edition basis for the CFI-I bank. — weak · does not block alone**
Evidence: `files/site/cfi.html` products section: "every citation was verified against the current edition before this bank shipped." The CFI-I bank's verified set is the closed program's shelf (NFPA 1031 (2014), 2021 NFPA codes, IFSTA **8th** ed. — `cfi.json` citations computed this pass: 1031 ×18, 2021 ×32, 8th ×6, 9th ×0) — correct for CFI-I, but it is not "the current edition," and on the one desk where edition identity is the whole story the generic generator line misstates it.

**G15 — Webapp All-Access names the CFI-I packets with the unqualified CFI name. — weak · does not block alone**
Evidence: `webapp/lib/products.ts` all-access `includes`: "Firefighter I & II, NREMT EMT, Fire Inspector I & II, and NFPA CFI — guides and exam systems." The packets sold are CFI-I (cf. the seed, `webapp/supabase/migrations/0002_seed_products.sql`: `cfi-guide` = "NFPA Certified Fire Inspector (CFI-I) — Study Guide + Flashcards" ✓, and the static products page, which correctly lists "CFI-I" in its All-Access line). One webapp includes-line drifts from the desk's labeling law.

**G16 — CFI page heading defects stand un-fixed. — weak · does not block alone**
Evidence: New Material Review Lane 2 D4/D5 (h1→h3 skip + duplicated h3 on `files/site/cfi.html`); `hidden_files/Fix Loop C - New Material Findings - 2026-10-17.md` §"not touched" confirms both ride along unaddressed. L12 records them; they cap a clean accessibility pass on this desk's page.

**G17 — Static products roadmap line routes buyers to a closed program as "next." — stale · does not block alone**
Evidence: `files/site/products.html`: "On the roadmap — Next: NFPA CFI-I and CFPS." CFI-I is neither next nor unbuilt: it is the on-shelf, pipeline-only product, closed to new applications Jun 30, 2026; the next NFPA build is CFI (1030), then CFPS. A stale public line on a money page, contradicting the same page's own (correct) CFI track card.

**G18 — CFPS record contradictions + an "in build" claim for a desk that is not being built. — stale/weak · does not block alone (nothing is sold)**
Evidence: (a) `files/site/inspector-career.html` + `webapp/app/profession/success/inspector-career/page.tsx`: "The Desk's CFPS desk is decided and in build" — CFPS is pricing-decided ($79/$119, owners $55) and Catalog-Roadmap-only; no CFPS page, bank, or product exists (census: no CFPS sale surface). (b) `files/Catalog Roadmap.md` contradicts itself on the decision: line 155 header "DECIDED by Eric Oct 16" vs its own tail "not an Eric-set price," line 220 "DECIDED," line 258 "still Eric's open decision." (c) The $55 owner mirror is written for "FI-II/CFI-II guide owners" — CFI-II is a sunset program. (d) Practicum Portfolio Prep carries two standing figures: Roadmap §3 "$39 add-on" vs Pricing Review §4.7's unruled $149–$249 proposal. Verified clean: no CFPS price prints on any customer surface.

### Ruled-future readiness gaps (post-launch by Eric's ruling — judged for readiness, not launch)

**G19 — CFI (1030) re-base: nothing is staged. — missing · does not block launch holds; BLOCKS the re-base wave from starting clean**
Evidence: no 1030 bank draft, blueprint-mapped authoring queue, or source-set pull exists anywhere on disk (find for `*1030*` returns no build artifact). What exists: the verified spec (Transition Verification §2.1/§4.3: 50 Q at ~12 Admin / ~2–3 Legal / ~27–28 Field / ~8 Plans; ~30–35 new + ~15–20 adapted/re-cited items; ≈45–55 SME hrs + Eric's review), the desk routing copy (verified in §1), and backlog lines GF-5 (1030 Bridge, `proposed`), GF-7 (Practicum Portfolio, `proposed`), PR-7 (practicum process layer ~14–18 SME hrs, `proposed`). What the wave still needs and nobody has staged: (i) the new-edition source set in hand (NFPA 1 (2024), 13 (2022), 25 (2023), 72 (2022), 101 (2024), IFSTA 9th ed.) with pinpoint access; (ii) Legal (5%) and Plans Review (16%) domain authoring from near-zero — the CFI-I bank has no Legal domain and only §4.2.3-level plan-review recognition; (iii) the practicum portfolio product spec (17 activity cards at 4/2/8/3 + 12-month planner) beyond backlog prose; (iv) Desk List demand segmentation — CFI (1030) joins land in the generic signup/profile flow with no cert-interest tag, so re-base demand is unmeasurable today; (v) the CFI-I step-down + sunset mechanics for the desk itself (see G21). Interim-state verdict: today's desk is honest and complete *as an interim* — the gap is that the successor build behind it is unscoped on disk beyond one verification memo's estimate.

**G20 — CFRI is correctly gated but the gate has no executed owner action. — missing · does not block today**
Evidence: CFRI-BP exists only as a backlog line (`hidden_files/evolution-backlog.md`: "Pull the NFPA CFRI (1030 Ch. 6) exam blueprint… Hard gate: no CFRI desk, copy, or product scoping before this lands. Owner: SME lane via Keeper. Status: proposed") and prose in `files/Catalog Roadmap.md` §5 + Transition Verification ("pull at build"). Fee/format/eligibility are verified ($499 · 75 Q · 3 hrs · 10-activity practicum · HS + NFPA 470 §5.2); the blueprint has never been pulled. Verified clean: no CFRI desk, price, or product copy exists anywhere (the Explainer's factual CFRI paragraph uses verified facts only). HazMat §5.2 eligibility line cross-ref only, per mandate.

**G21 — CFI-I step-down and desk sunset mechanics are unruled and unstaged. — missing (Eric item, §4) · does not block launch**
Evidence: Pricing Review §4.6 proposes the pre-commit (Jan 2027 → $39/$69 + $39 bridge credit toward the CFI (1030) System); no ruling is recorded and no copy, product variant, or date-trigger exists. The pipeline tail ends ~Jun 30, 2027 (Transition Verification §1.1); without a ruling the desk sells at full price into a shrinking, deadline-pressed audience with no planned end-state (step-down, bridge, or pull).

**G22 — No inspector bank-growth wave is drafted. — missing · does not block launch**
Evidence: `hidden_files/` holds EMT Wave 2 and FF-I Wave 1/2 reports; no FI-I/FI-II/CFI growth draft exists. FI-I's System is 50 Q against a 60-Q exam and FI-II's is 50 Q (parity) — the Pricing Review Value lane flagged both 50-Q Systems as the thin desks whose fix is bank growth, not price; there is no drafted wave for Eric's reserved pass to approve.

### Sitting cross-references (owned by the sitting, recorded here so they are not lost)

**G23 — Two owed sitting items for this section have no line in the Launch Sitting Checklist. — missing · BLOCKS a complete sitting for this section**
Evidence: `grep "Exam Catalog" / "AMAZON" files/Launch Sitting Checklist.md` = 0 hits. (a) The 1-minute live ICC Exam Catalog check (IFSTA Adjudication §5: confirm Exam 66/67 reference lines + Exam 66 fee/duration register) is owed at the sitting per the adjudication, but lives only in that memo's prose. (b) The AMAZON_TAG capture-and-swap for the kit pages (G12) is described in code comments as a sitting task with no checklist line. Both are cross-refs, not section builds — but as recorded, nobody at the sitting is holding either.

**Verified clean in this pass (for the record):** $320 cost-of-failing strip present — home ×2 (`files/site/index.html`), FI-II desk (BookExam note), both Kit surfaces, webapp `components/BookExam.tsx` + `webapp/app/kit/fi2/page.tsx` (Eric ruled KEEP; state verified, not re-litigated). Exam 66 fee/duration absence census = 0 across static + webapp (the one "2 hours" hit on fi1.html is a question stem's "12 hours"). FI-II "flagship/crown" census = 0; "senior ICC inspector credential" framing consistent. Static embedded samples = 15 stems per desk; static FI-I sample stems match the webapp bank (13/14 exact-prefix, 15th extraction-limited). Systems Bundle $119 / Guides Bundle $82 / Career Track $187 arithmetic consistent in `lib/products.ts`. Kit-owner entitlement slugs seeded (`0002_seed_products.sql`). The ICC vs NFPA Explainer routes new candidates to CFI/CFRI correctly with Exam 66 fee/duration marked [UNVERIFIED]. CFI-I VERIFY Q25 electric-pump prose observation was dispositioned in the decision log; no silent content change found.

---

## 3. Build list

Effort: **S** ≤2 hrs · **M** ~half–1 day · **L** multi-day · **XL** wave-scale. Ordered by dependency.

### Team-buildable (no Eric input needed)

1. **B1 (S)** — Fix the FI-I pathway price sentence (G7): rewrite to the true ladder sequence ("FI-II Guide $39 at the owner price; its Exam System $69 once you own that Guide") on `files/site/fi1.html` + `webapp/components/Practicals.tsx`, and add the $236 ladder-total disclosure at the FI-I Guide exit (PR3-6). Deps: none.
2. **B2 (S)** — Close H11's residual (G6): port the webapp home/products corrected eligibility sentence to the static pathway cards (index/products), the fi1/fi2/cfi Next blocks, and webapp PathwayNext (fi2/cfi). Deps: none.
3. **B3 (S)** — Kit disclosure honesty (G12): reword the Amazon disclosure to conditional form ("links become affiliate links when our Associates tag is applied at launch; until then they are plain searches") on `files/site/kit-fi2.html` + `webapp/app/kit/fi2/page.tsx` (+ FF-I kit, same pass). Deps: none. (Tag swap itself is B11/sitting.)
4. **B4 (S)** — Products roadmap line (G17): "Next: NFPA CFI (1030) and CFPS." Deps: none.
5. **B5 (S)** — All-Access includes line → "NFPA CFI-I" (`webapp/lib/products.ts`) (G15). Deps: none.
6. **B6 (S)** — CFI citation-assurance line scoped to the CFI-I reference set in the cert generator (G14). Deps: none.
7. **B7 (S)** — CFI career-page CFPS wording: "decided; builds after launch" (static + webapp) (G18a). Deps: none.
8. **B8 (S)** — cfi.html heading skip + duplicated h3 repair (G16). Deps: none.
9. **B9 (S)** — QOTD CFI label (G13): label cfi pool entries by their actual program (CFI-I) or split the label per entry in `webapp/lib/certs.ts` + the static pool generator. Deps: Coordinator/SME labeling call under existing law (not an Eric gate).
10. **B10 (S–M)** — Reconcile bank provenance (G11): flip/annotate `reviewStatus` from the Oct 16 decision logs for fi1/fi2/cfi, and write the timed bank's provenance + review record (who verified it, against what). Deps: SME confirms log→data mapping; no content changes.
11. **B11 (M)** — Timed-bank citation + balance pass (G8/G9/G10): populate `citation` for all 50 from the explanations' pinpoints, SME-verify the bare-note items against the 2021 IFC, re-balance stored positions to the 13/13/12/12 class at source (matching the static bake), and either align timed domains to the desk's four blueprint domains or print the sim's domain model as its own labeled scheme. Deps: B10; SME hours. Any item whose *answer* changes leaves this item and becomes an Eric accuracy item (§4).
12. **B12 (S)** — Sitting checklist lines (G23): add (a) the 1-minute live Exam Catalog check (66/67 references; Exam 66 fee/duration register disposition) and (b) AMAZON_TAG capture/swap + disclosure re-check, as named sitting lines. Deps: none. Execution is at the sitting.
13. **B13 (M)** — Inspector sample-report run records (G4): run fi1/fi2/cfi samples end-to-end on static + webapp on the final bake and record them, mirroring the FF-I/EMT records; include one baked-app inspector-bank sampling (G5). Deps: final bake.
14. **B14 (S)** — Catalog Roadmap CFPS cleanup (G18b–d): resolve the DECIDED contradiction to one statement, correct the owner-mirror class (FI-II/CFI owners), and mark the §3 $39 Practicum Prep figure superseded-pending-ruling pointing at Pricing Review §4.7. Deps: none (docs only; the price itself is §4).
15. **B15 (M)** — Commit + snapshot the judged tree, then fire L7/L8/L9 on the trigger bake (G1/G3): blueprint computations, citation spot-checks, fee/duration absence census, CFI identity census, Kit fact-set diff — signed in the Results file. Deps: B1–B14 landed; trigger-bake conditions per Charter §4.1.
16. **B16 (M)** — Panel Round 2 inspector tasks (G2) per §5 below, on the same bake. Deps: B15 bake.

### Eric-gated

See §4 — nothing else in this list waits on Eric.

### Ruled post-launch (Eric ruled the re-base AFTER launch; readiness work only until then)

17. **P1 (S)** — CFRI-BP pull (G20): SME via Keeper pulls the CFRI blueprint from NFPA's official overview; hard gate before any CFRI scoping. Deps: none; can run any time.
18. **P2 (S–M)** — The 1030 Bridge page (backlog GF-5, first-wave): dated, sourced transition guide + two-door routing; doubles as the re-base demand capture with a CFI (1030)-tagged Desk List join (closes G19-iv). Deps: none beyond existing verified facts.
19. **P3 (XL)** — CFI (1030) bank authoring wave (G19): ~30–35 new + ~15–20 adapted/re-cited items to the 24/5/55/16 blueprint (≈45–55 SME hrs), new Legal + Plans Review domains, sample-15 + QOTD + flashcards regenerated, CFI-I bank re-scoped to its labeled corner. Deps: Eric's accuracy pass (§4); source set in hand; P2 demand signal.
20. **P4 (L)** — Practicum Portfolio Prep product (G19-iii; backlog GF-7 + PR-7 ~14–18 SME hrs): 17 activity cards (4/2/8/3), evidence/documentation guidance, proctor-first sequencing, 12-month backward planner. Deps: P3; price ruling (§4).
21. **P5 (S)** — CFI-I step-down execution (G21): price change + bridge-credit mechanics at the ruled date. Deps: Eric's pre-commit ruling (§4).
22. **P6 (L)** — CFPS desk build (Wave 2 pattern: authored during Eric's CFPS study, ships on his pass). Deps: Eric's study/pass timeline; B14 doc cleanup.
23. **P7 (M–L)** — Inspector bank-growth wave drafting (G22): FI-I toward exam-length depth, FI-II second 50; drafted for Eric's reserved pass. Deps: SME drafting time.
24. **P8 (M)** — Inspector-pathway depth riders: Recert Desk CFI (1030) layer (GF-10/IBS-6), Plan Review Label Lab (LAB-9). Deps: P3/P4.

---

## 4. Needs from Eric — reserved gates only

1. **Accuracy pass — CFI (1030) bank + practicum activity cards** (P3/P4), when the post-launch wave is drafted. His credential, his reserved gate; nothing CFI-(1030)-branded sells before it.
2. **Accuracy pass — inspector bank-growth wave** (P7) and **any timed-bank item whose answer (not just citation) changes** during B11.
3. **Ruling — CFI-I step-down pre-commit** (G21): Jan 2027 → $39 Guide / $69 System + $39 bridge credit toward the CFI (1030) System, or an alternative end-state for the desk. A pricing/public-claim decision; cheaper to pre-commit than to improvise in the tail.
4. **Ruling — Practicum Portfolio Prep price** (G18d): Roadmap's standing $39 vs Pricing Review's $149–$249 premium-layer proposal. Needed before P4 is scoped for sale.
5. **Public claim — competitor contrast copy:** any customer-facing use of Virtual Fire Academy's closure silence (still selling CFI-I at $649 with no sunset notice) — backlog CW-6 reserves this to Eric's approval; the factual record is verified, the *use* is his call.
6. **CFPS timing** (P6): the desk ships on his pass by the standing pattern — the only input needed is his study timeline when Wave 2 opens. (Price $79/$119 + $55 owner mirror is already decided; B14 only cleans the record.)

*Nothing else in this review needs Eric: every §3 team item, the audit lanes, and the sitting cross-refs proceed under standing latitude.*

---

## 5. Consumer-test probes (Panel Round 2 / expanded user studies)

1. **Two-shelf comprehension (incumbent inspector, 52):** land cold on `cfi.html`; in his own words — which credential can a new applicant actually get, what is for sale on this page, and who is it for? Success = names CFI (1030) as the live credential and CFI-I prep as pipeline-only without prompting.
2. **Wrong-buyer trap (new NFPA candidate, no application on file):** give him $99 and the CFI page. Does anything stop him buying CFI-I prep he cannot use — and does he find the Desk List door for CFI (1030) instead? Record the exact moment of confusion, if any.
3. **Pipeline candidate under deadline (CFI-I accepted, window closing):** find the retest price ($249), the 12-month window framing, and the practicum split (4+13) — and report whether the page treats a deadline-pressed retester with respect or panic.
4. **Ladder math from copy alone (FI-I Guide owner):** using only the FI-I page's pathway block, price the full climb to owning both inspector Systems. Success = arrives at $236 staged (or finds the Track's $187 contrast) without inventing a $69 FI-II System price for FI-I owners. (Directly probes G7.)
5. **Prerequisite truth test (FI-II holder eyeing CFI):** "What do you need before you can sit the CFI?" — after reading the pathway blocks on fi2/cfi/index. Success = "a diploma — it's a separate credential," not "FI-II first." (Probes G6.)
6. **Exam 66 fee hunt (first-time candidate):** ask him to find Exam 66's fee and time limit on the Desk. Success = concludes "not stated here — check the ICC Exam Catalog" (the BookExam note's route), never a hallucinated figure. Any number he "finds" is a finding.
7. **Kit vs Track decision (FI-II candidate, exam booked in 5 weeks):** Kit $169 vs Career Track $187 / PLUS $168.30 — can he state what the extra Kit money buys (exact-edition list, Tab & Find, walkthrough, checklist), and does the Amazon link behavior match what the disclosure led him to expect? (Probes G12.)
8. **Exam Sim scorecard sense-making (PLUS FI-II user):** after a timed run, show the sim's five domain scores beside the Exam System's four-domain Desk Check — can he reconcile them into one study plan? (Probes G10.)
9. **QOTD identity probe (any persona):** after a CFI QOTD day, ask which exam that question was preparing him for. Success = CFI-I/pipeline recognition, or honest uncertainty — not "the new CFI (1030) exam." (Probes G13.)
10. **Heading/landmark walk (low-vision persona, headings list only)** on `cfi.html`: does the outline read coherently despite G16?
11. **Eric's three questions, inspector-specific form,** asked verbatim of the inspector personas about these desks: "What do you want to see?" · "What makes you want to come back?" · "What helps you learn?" — with follow-ups on the practicum story (CFI) and the tab-and-find story (ICC), the two things rivals don't sell to the candidate.

---

## 6. Builder-bias flags

Claims in prior reports that rest on the builder's own summary rather than independent verification. (This pass re-verified what it could; the flags below are what remains summary-grade, plus two claims this pass *did* verify, recorded so the parent doesn't double-discount them.)

1. **"VERIFY flags RESOLVED" (all three inspector banks)** — the resolution record is the delegated reviewer's own logs (`files/Review Checklist - VERIFY Flags by Cluster.md`, `hidden_files/CFI-I VERIFY Flag Decision Log - 2026-10-16.md`); no different-lane re-check artifact exists for the inspector banks (contrast EMT/FF-I, which got remap reports, run records, and cross-verifications), and the shipped data still says `reviewStatus: "pending"` on all 200 items (G11). The claim may be true; its evidence is single-source.
2. **"Timed bank balanced 13/13/12/12"** — true only of the static bake (`files/site/timed-bank.js`, verified this pass). Any summary quoting the balance without naming the surface overstates it: the webapp's stored bank is 14/27/8/1 (G9). No report this pass found records which artifact was measured.
3. **IFSTA F9 "adjudicated"** — the ruling is soundly reasoned but its own §2.1 states the controlling artifact (the live Exam Catalog reference lines) could not be rendered and rests on an ICC VP's AMA statement + store publications lists. Reports downstream print "9th ed. adjudicated (F9 closed)" without the caveat; the 1-minute catalog check (G23) is the only closer, and it is not on the sitting checklist.
4. **Fix Loop C's H11 disposition** — the loop records H11 "left alone… the sentence stands," but the webapp home/products sentence on disk today is the *corrected* one. Some later hand fixed two surfaces without a record, and the static residual (G6) appears in no fix doc. The fix-loop paper trail and the tree disagree in both directions.
5. **Packet Integration's kit-entitlement fix + corpus claims** — counts re-verified this pass (banks 50/50/50 + timed 50 = 440 with FF-I/EMT; zero stem overlap FI-II↔timed confirmed by computation) — those stand. The entitlement fix itself ("kit owners now get Exam System access") rests on the builder's report; its proof is a sitting test-order item that has not happened. Treat as unproven until the sweep.
6. **New Material Review W2 ("accuracy core holds")** — a lane-summary verdict issued the same day the same review's H1/H2/H3 found three HIGH accuracy defects in adjacent copy; its inspector-adjacent assurances (CFI splits, ICC no-practical copy) re-verified true this pass, but the summary's confidence exceeded its method.
7. **"CFI desk re-based" as a completed identity** — page-level identity re-verified true this pass (headline, banner ×2, product labels, home/products cards). The exception nobody censused: the QOTD label (G13) and the webapp All-Access includes line (G15) still spend the unqualified name. "Re-based" is a desk-page fact, not yet a whole-surface fact.

---

## 7. Proposed backlog deposits (tagged SECTION — Coordinator appends centrally; not edited here)

- **[SECTION] INSPECTOR-AUDIT — Run Grand Audit lanes L7/L8/L9 on the trigger bake and sign the Results file** — the section's closing audit has never fired; all other holds-at-standard evidence waits on it.
- **[SECTION] TIMED-CITE — Populate citations + rebalance stored positions in the FI-II timed bank** — citation null ×50, explanations median 30 chars, stored balance 14/27/8/1; the Exam Sim cannot pass L8 as stored.
- **[SECTION] TIMED-TAXONOMY — Align Exam Sim domain scoring with the FI-II blueprint domains (or label its scheme)** — 5×10 timed domains vs the desk's 18/11/11/10 four-domain Desk Check.
- **[SECTION] LADDER-PRICE-TRUTH — Fix the $69 upgrade attachment at the FI-I exit + print the $236 ladder total** — money-path copy on static fi1 + webapp PathwayNext misstates which ownership the $69 requires (carries PR3-6).
- **[SECTION] PATHWAY-CHAIN-STATIC — Port the corrected CFI-eligibility sentence to static pathway blocks** — H11 residual: index/products/fi1/fi2/cfi + PathwayNext still chain FI-II → CFI without the diploma correction.
- **[SECTION] KIT-DISCLOSURE — Make the Kit Amazon disclosure truthful while the tag is dormant** — disclosure claims affiliate commissions on untagged links (kit-fi2 both surfaces + FF-I kit class).
- **[SECTION] SITTING-XREF — Add the Exam Catalog 1-minute check + AMAZON_TAG swap to the Launch Sitting Checklist** — both are owed at the sitting and currently live only in memo/code-comment prose.
- **[SECTION] BANK-STATUS — Reconcile reviewStatus in shipped bank JSONs with the Oct 16 flag-resolution logs** — 200 inspector items read "pending" against logs that say resolved; write the timed bank's missing provenance record in the same pass.
- **[SECTION] QOTD-CFI-LABEL — Label CFI-I QOTD entries by their actual program** — pool serves CFI-I items under "NFPA CFI · NFPA 1030," the one unlabeled surface on the desk.
- **[SECTION] CFI-CLAIM-LINE — Scope the cert-page citation-assurance line per desk's real reference set** — "verified against the current edition" is false for the CFI-I bank's closed-program shelf.
- **[SECTION] ALLACCESS-CFI-NAME — Name CFI-I in the webapp All-Access includes line** — one line still sells "NFPA CFI" packets that are CFI-I.
- **[SECTION] PRODUCTS-ROADMAP-LINE — Correct "Next: NFPA CFI-I and CFPS" on products.html** — stale line routes buyers toward a closed program as the next build.
- **[SECTION] CFI-HEADINGS — Repair cfi.html heading skip + duplicated h3** — Lane 2 D4/D5, un-fixed through Fix Loop C.
- **[SECTION] CFPS-RECORD — Clean the Catalog Roadmap CFPS contradictions + career-page "in build" claim** — DECIDED vs open-decision self-contradiction, CFI-II mirror class, $39 vs $149–$249 Practicum Prep figures.
- **[SECTION] REBASE-STAGE — Stage the CFI (1030) re-base: source set, authoring queue, practicum spec, tagged demand capture** — the wave is ruled post-launch but has zero staged artifacts beyond the Transition Verification estimate.
- **[SECTION] CFRI-BP-OWNER — Execute the CFRI blueprint pull with a named owner/date** — hard gate exists as a prose backlog line only; no CFRI work can scope until it lands.
- **[SECTION] FI-GROWTH-WAVE — Draft the FI-I/FI-II bank-growth wave for Eric's reserved pass** — EMT/FF-I have drafted waves; the two 50-Q inspector Systems flagged thin have none.
- **[SECTION] INSPECTOR-RUN-RECORDS — Create sample-report run records for fi1/fi2/cfi (static + webapp + baked-app sampling)** — the inspector sample→Desk Check path is the only one without a verification artifact.
