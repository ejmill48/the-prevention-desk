# Section Completion Reviews — Roll-Up — 2026-10-17

**Mandate:** Eric's directive (Oct 17, 2026, ~10:40 PM) — "All the teams need to be working non stop" — under the expansion-and-convergence model in `files/Desk Team.md`: each team owns its section; the cycle is complete → audit → consumer tests → ideas → implement → cut → verify → merge; a section "holds at standard" only when it passes audit + consumer tests and holds through a full re-check. This round was the **completion gap review**: five read-only lanes, one per section, judging the section against the desk standard (Grand Consensus Audit Charter + Consolidated Scorecard + the section's own dossiers), verifying on disk, never editing.

**Dossiers (one per lane, all in `hidden_files/`):**
- [Section Completion Review - Firefighter Desk - 2026-10-17.md](sandbox://workspace/goals/side-business-red-tag-prep-exam-products/hidden_files/Section%20Completion%20Review%20-%20Firefighter%20Desk%20-%202026-10-17.md)
- [Section Completion Review - EMT Desk - 2026-10-17.md](sandbox://workspace/goals/side-business-red-tag-prep-exam-products/hidden_files/Section%20Completion%20Review%20-%20EMT%20Desk%20-%202026-10-17.md)
- [Section Completion Review - Inspector Desks - 2026-10-17.md](sandbox://workspace/goals/side-business-red-tag-prep-exam-products/hidden_files/Section%20Completion%20Review%20-%20Inspector%20Desks%20-%202026-10-17.md)
- [Section Completion Review - HazMat Desk - 2026-10-17.md](sandbox://workspace/goals/side-business-red-tag-prep-exam-products/hidden_files/Section%20Completion%20Review%20-%20HazMat%20Desk%20-%202026-10-17.md)
- [Section Completion Review - Platform and Cross-Cutting - 2026-10-17.md](sandbox://workspace/goals/side-business-red-tag-prep-exam-products/hidden_files/Section%20Completion%20Review%20-%20Platform%20and%20Cross-Cutting%20-%202026-10-17.md)

## Gap counts

| Section | Gaps | Character of the section today |
|---|---|---|
| Firefighter Desk (FF-I, FF-II, D/O) | **28** | Live written-exam desk; practical half is a frame; D/O not yet a surface |
| EMT Desk | **18** | Most complete bank layer; zero TEI live; fulfillment unproven |
| Inspector Desks (FI-I, FI-II, CFI) | **23** | Most fact-disciplined; least closing evidence; re-base unstaged |
| HazMat Desk | **17** | Honest placeholder that holds for launch; written-products trajectory unbuilt |
| Platform & Cross-Cutting | **19** | Strong committed core; closure + promised-but-unbuilt systems |
| **Total** | **105** | |

**56 backlog deposits** from the lanes were appended to `hidden_files/evolution-backlog.md` (tagged SECTION-FF / SECTION-EMT / SECTION-HAZ / SECTION-INS / SECTION-PLAT), skipping items already tracked.

## §1 — The five findings that outrank everything (cross-lane)

1. **The judged tree is uncommitted.** HEAD is still `a3772c8`; the entire Fix Loop A/B/C + Profession hub + HazMat + officer stack (141 changed paths) sits in the working tree. Named independently by the Platform (G1, BLOCKS), HazMat (G1, BLOCKS), Inspector (G3, BLOCKS), and Firefighter (G6) lanes. No audit can certify a working copy; every bake-level proof in the record describes an uncommitted state. This is Wave 0, item 1.
2. **The Grand Consensus Audit has never fired — on any section.** The Results file is a blank template (all four desk/platform lanes). By the Charter's own definition, *no section currently "holds at standard,"* however good its build state. The audit is not a formality at the end; it is the missing closing evidence for 105 gaps' worth of otherwise-built work.
3. **The record contradicts the disk in a cluster, not a spot.** `reviewStatus: "pending"` sits on every live question (FF + EMT 90 + Inspector 200) while gate logs record the passes as resolved; the FI-II timed bank's stored key balance is 14/27/8/1 on the webapp vs 13/13/12/12 on the static bake, with citations null on 50/50 webapp items; the Consolidated Scorecard (≈90.1) describes a superseded tree; the Learning Loop file claims instrumentation "(added to the integration build)" that does not exist; the Lab Review's §8 claimed dossier amendments (A-1…A-13) that the Firefighter lane verified absent from the Lab dossier (its LAB-R *backlog* deposits did land the same evening via the Directive Sweep's SWEEP-2 — the dossier half is still open). The fix is one reconciliation pass (Wave 0), not more reports.
4. **Driver/Operator has no artifacts on disk.** The Firefighter lane found no page, route, slug, tab entry, or app listing for D/O — only the build-up design and its deposits. Recorded as state, not scored as a half-build defect (the build was reported in flight), but factually: **DO-1 is an open build, not a landed one.** It keeps its commissioned slot immediately ahead of the Tutor-in-App build (SWEEP-3 ordering), and its completion + cross-verification is Firefighter build item 6. Copy for DO-1 must not inherit the D/O design's WA facts until DO-7's packet pulls land (the design flags its own §10 mechanics as unresolved).
5. **The Practicals stratum is the largest single absence across the Desk.** Zero skill sheets authored anywhere: FF-I 59 + FF-II 19 designed, HazMat 2 + 12 designed, EMT ~12 scoped, D/O Pumper 16 counted — every desk's Practicals section is an honest frame with nothing behind it. The written-exam offer is real today; the practical half of "built like the rest of them" is one full authoring program (Wave 3), all of it Eric-passed in batches by design.

## §2 — Completion waves (following the Tutor-in-App build)

The Tutor-in-App build keeps its commissioned slot (immediately after DO-1 completes). The waves below are everything after it, ranked across sections. Effort classes: S ≤2 hrs · M ~half–1 day · L multi-day · XL wave-scale.

### Wave 0 — Close the record (all S / S–M; nothing else verifies until this lands)
1. **Commit + integrate the A+B+C+hub stack**, then re-prove the bake on the committed tree. (Platform B1 · HazMat item 1 · Inspector B15-prep)
2. **Lab record reconciliation** — land A-1…A-13 in the Lab dossier or amend the review's §8; merge Eric's maze spec into the Anatomy Lab spec (one heart spec, not two); unify LAB-K/LAB-10/DO-6 numbering. (FF item 1 · EMT T-deposit SECTION-EMT-6)
3. **Stale-record reconciliation set** — reviewStatus semantics across banks (rides next regeneration); timed-bank provenance record; scorecard supersession note; EMT stale evidence docs (Superiority/TEI/Remap gate line); Catalog Roadmap CFPS + HazMat math corrections. (EMT T1/T2 · Inspector B10/B14 · HazMat item 9)
4. **Keeper cron repair** — retarget the tip step off the redirected `advice.html`; add the requests-triage step. (Platform B2)
5. **TWA target-URL pin, written.** A Coordinator writing task the Play path waits on. (Platform B3)

*Rationale: three lanes' blocking gaps are this wave. It is the cheapest work in the program and the precondition for the audit meaning anything.*

### Wave 1 — Audit-readiness on live surfaces (mostly S, some M) → then the audit fires
- **Inspector copy-truth set (B1–B9, all S):** $69 upgrade attachment fixed + $236 ladder total printed at the FI-I exit; H11 corrected sentence ported to static pathway blocks; Kit Amazon disclosure made honest while the tag is dormant; products roadmap line → CFI (1030); All-Access "NFPA CFI-I" naming; cfi.html citation-assurance line scoped; CFPS "in build" claim corrected; cfi.html heading repairs; QOTD CFI-I labeling.
- **Inspector evidence set:** B11 timed-bank citations + stored rebalance + domain-scheme alignment (M; any *answer* change exits to Eric); B12 sitting-checklist cross-ref lines (Exam Catalog check + AMAZON_TAG); B13 inspector sample run records incl. baked-app sampling (M, on the final bake).
- **HazMat parity set:** stale "Operations first" line fixed (S); H27 quantifier/Ch. 9 adjudication (S–M, SME); webapp Practicals card grammar + state-aware CTA (S); primary source pull — WA HMA/HMO packets, current ERG, recorded 470/IFSTA access (S); Ops 1072↔470 layering decision note (S); demand capture (S–M); **CFRI-BP blueprint pull (S)** — one pull clears a hard gate named by two lanes.
- **EMT proof set:** pediatric census (S); Patient Call E2E proof (S); app-bank census via authenticated unlock (S); Practicals placeholder wording correction (S); L5 evidence pack assembled (M).
- **Firefighter record set:** 1001↔1010 chapter-mapping adjudication + two-layer page note (S — gates all sheet authoring); DO-7 packet pulls + SFMO mechanics reconciliation (S); full FF sheet enumeration 59+19 (S–M); D/O practicals entry into the inventory + LAB-K pairing recorded (S); FF-II sample run record (S); stale-copy pass (S).
- **Platform parity set:** webapp `/officers` route + sitemap (M; ruling input already recorded as SWEEP-5); App Store dossier refresh (S); app home framing sweep (S); stylesheet divergence census (M); requests-intake ledger (S, rides Wave 0 item 4).
- **Then:** the Grand Consensus Audit fires on the trigger bake (SME lanes L4–L9 plus HazMat coverage and the D/O lane question settled by charter action — SECTION-FF2 / SECTION-HAZ-1), and Panel Round 2 runs every lane's probe set (§4). Fix loops from the audit re-enter at Wave 1's tail.

*Rationale: this wave is dominated by S-class items that stand between live, selling surfaces and the audit's ability to sign them. It converts "built" into "proven" for everything that launches.*

### Wave 2 — Eric-gated integrations + launch-window platform builds
- **FF-I Wave 2 integration** (50 drafts; team-side work done; lands on Eric's pass).
- **EMT Wave 2 integration** (50 drafts; lands on Eric's pass incl. W2-15) and the **TEI flip**: pilot conversion packet prepared in Wave 1 (EMT T7/T8), static+app rendering (T9, L), integration 90→100 with counts/QOTD/sample/tutor lockstep (T10, L) on his re-read.
- **Learning Loop instrumentation** (Platform B8, M–L): GoatCounter event hooks, Flag-this-question, per-question stats — the system the Learning Loop's activation depends on; copy already implies it exists.
- **Session-signal logging** (Platform B10, M): the license detective layer, detective-only by spec.
- **Bureau BRIDGE ops package** (Platform B11, M): seat ledger, runbook, rollup template, member disclosure letter — *before the first crew sale*, because department copy already promises all four.
- **EMT bilingual glossary layer** (CP-3, M) — the Spanish-first retester's only tracked support item.

*Rationale: everything here is either content that exists and waits only on Eric's reserved gate, or a platform promise already printed in copy. Both classes outrank new authoring.*

### Wave 3 — Authoring waves: Practicals + new banks (the ruled sequence)
PR-2 template → **PR-3** HazMat Awareness sheets + ERG Drill L1 → **PR-4** EMT core sheets (~18–24 SME hrs) → **PR-5a** FF-I mandatory 7 (~12–15 hrs) → **PR-6** HazMat Operations sheets HMO 1–12 (~18–22 hrs) → **PR-6a** FF-II 19 (~28–34 hrs) → **DO-4** D/O Pumper 16 (~28–34 hrs) → **PR-5b** FF-I remainder (~70–85 hrs). PR-1 Practicals hub + Test Day pages and PR-9 Pathway markers land as the first sheets clear. In parallel: **HAZ-W blueprint (M)** → HAZ-W Wave 1 Awareness bank (XL) → Guide/System at build-ruled prices; **DO-2** D/O Wave 1 bank drafting (L, ~55–70 SME hrs); FF-II growth wave + FI growth wave drafting (SECTION-FF1 / SECTION-INS-17).

*Rationale: follows the Practicals dossier's ruled authoring order (template-proving HazMat Awareness first) and both new-desk designs. Every batch is Eric-passed; the wave is SME-hour-bound, not code-bound, so it runs beside Waves 2 and 4 without tree conflicts.*

### Wave 4 — Differentiation + ruled product waves
- **Interactive Training Lab:** Wave L1 — the labeling engine *with* its Recall-mode and segmented-presentation ship gates (LAB-R2/R3), LAB-2 FF packs, LAB-3 Anatomy Lab incl. the Working Heart on the merged spec, LAB-4 Radio Reports; then L2 (Size-Up Studio player, Triage Sort, Construction ID) and L3 (Studio configurator, MAYDAY, Plan Review Label Lab). LAB-K re-enters only when its D/O pairing is recorded (LAB-R7).
- **EMT Class Pass + OP-2 counted-redemption gate** (L; final price is Eric's at build).
- **CFI (1030) re-base** (XL): REBASE-STAGE artifacts → 1030 Bridge page + CFI-tagged demand capture → bank wave (~45–55 SME hrs) → Practicum Portfolio Prep (price ruling first) → CFI-I step-down execution (ruling first). CFPS desk behind Eric's study timeline. Recert Desk CFI layer rides here.
- **D/O products:** DO-3 Wave 2 →100, DO-5 product build at Eric's price ruling, DO-6 pump sandbox after pairings.
- **Standing slates:** Retention RD-6…RD-11; Profession wave 2 + Support Systems fast-follow; Officer Development O-1→O-3; Bureau console (XL) on its recorded decision triggers, not before.

*Rationale: these waves spend the Desk's scarcest resource (SME hours and Eric's pass time) where Waves 1–3 evidence — panel probes, demand capture, first sales — says it will pay. Nothing in Wave 4 blocks a launch section from holding at standard; everything in Waves 0–2 does.*

## §3 — Eric-gate items, separated (the ONLY items waiting on Eric)

**Accuracy passes (his reserved gate):** FF-I Wave 2 (50; flags F2W-23/24/40 first; 13 near-misses to veto/confirm) · EMT Wave 2 (50; incl. W2-15 FBAO adjudication) · TEI converted-pilot re-read · skill-sheet batches as authored (HazMat Awareness 1 batch · HazMat Ops 2 · EMT core · FF-I mandatory then remainder · FF-II · D/O Pumper 2) · Working Heart standalone pass + Anatomy label packs · Lab content batches (per pack / 6 scenarios / archetype) · CFI (1030) bank + 17 practicum activity cards · inspector growth wave · DO-2 bank (5 batches).

**Rulings:** voucher inventory purchase (≤5 NREMT codes ≈ $104 each — spending + product call; the bundle cannot fulfill without it) · CFI-I step-down pre-commit (Jan 2027 $39/$69 + $39 bridge credit, or an alternative end-state) · Practicum Portfolio Prep price (Roadmap's $39 vs Pricing Review's $149–$249 — the record contradicts itself until he rules) · DO-5 pricing at product build · HAZ-W pricing at build (Pricing R4) · Class Pass final price at build · CFPS timing (his study timeline; price already decided).

**Public claims:** any customer-facing use of VFA's CFI-I closure silence (CW-6 reserves the use to Eric) · HazMat practicals / ERG-drill marketing claims when PR-3 exists.

**Other reserved:** Mental Health Corner final-copy approval, per page (W1 home · W2 Help Right Now, all surfaces · W6 Resource Directory) — the Charter auto-FAILs L13 until signed, so this gates the 100/100 call · the human NVDA/VoiceOver walk (L12's owed remainder; a person performs it — the team schedules, Eric's circle supplies the hands).

Everything else in the 105 gaps is team work waiting on no one.

## §4 — Consumer-test roll-up

Each dossier's §5 carries its section's probe set (Firefighter 10 · EMT 10 · Inspector 11 · HazMat 9 · Platform 10), all framed on Eric's three questions plus section tasks. The cross-section themes the panel must answer once, consistently: (1) **honesty-state comprehension** — do in-development desks/placeholders read as trustworthy or as missing product, on every desk that has one; (2) **pathway math truth** — can buyers reconstruct ladder/bundle prices from copy alone (the $69/$236 and quote-promise probes); (3) **two-audience reads** — candidate-first surfaces vs the officer front room, incl. the N5 spouse findability-only Corner task; (4) **return drivers** — what brings each persona back tomorrow, asked of the sections as they will actually ship, Practicals frames included.

## §5 — Builder-bias meta-note

The lanes converged on one pattern: the program's *builders* have been its main *verifiers* (Fix Loops A/B/C and the hub build carry builder-run proofs with no independent cross-verification files, against the house rule that nobody verifies their own work). These five reviews were deliberately fresh-eyes and disk-verified, and they still rest on lane reads — the Grand Audit must re-derive, not inherit, including from these dossiers. The standing fixes are deposited: commit-before-audit discipline (SECTION-PLAT-1), three-surface route census (SECTION-PLAT-2), store-dossier freshness (SECTION-PLAT-7).

*Coordinator synthesis, Oct 17, 2026. Waves take effect after the Tutor-in-App build; Wave 0 items 1–5 are not gated on it and can start the moment the tree frees.*
