# FORENSIC SWEEP — LANE 8A: EXPERT CONTENT VERIFICATION, FIRE-SIDE DESKS
**Desks:** Firefighter I · Firefighter II · Driver/Operator · HazMat Awareness · HazMat Operations
**Date:** Oct 19, 2026 · **Repo examined:** `~/workspace/goals/side-business-red-tag-prep-exam-products`
**HEAD note:** Task stated HEAD 95a486d; actual HEAD at examination was **6c98924** (one commit past it — the gated soft-launch commit). All content verification below is from source at that HEAD.
**Live note:** `https://the-prevention-desk.vercel.app` returned **401 (password gate)** on fetch — live printed pages could NOT be independently re-read this lane. Verification is from LIVE-equivalent printed copy in source: `files/site/*.html`, `files/app/*`, `webapp/app/cert/**`, `webapp/lib/certs.ts`, `webapp/data/questions/{ff1,ff2}.json`, `webapp/data/glossary.json`, `files/app/data.js` (PRACM skill sheets). Pack MASTER files were NOT opened (fence honored). No fixes, no commits, no deploys.
**Evidence label:** Expert review against the cited standards, working from printed content + the standards facts in the Desk's own records (Currency Register, Practicals Dossiers, D/O Build-Up Design, Catalog Roadmap, PR-3/ERG drill record). Where a fact needs the standard's own text and I do not have it, it is marked **UNVERIFIED** rather than guessed.

---

## COUNTS

| Severity | Count |
|---|---|
| S1 (printed wrong fact / wrong key / wrong citation a candidate could learn from) | **0** |
| S2 (stale or misplaced content) | **2** |
| S3 (imprecision) | **5** |
| S4 (nit) | **3** |
| **Total findings** | **10** |

**Sample-key spot-check totals (all keys CORRECT on expert review):** FF-I on-page sample 15/15 · FF-II on-page sample 15/15 · FF-I game (Size-Up Challenge) 6/6 · FF-II game (Senior Firefighter) 6/6 · ERG Lookup Drill key 9/9 guide routes + 2/2 Table 1 cards (against PR-3 record) · FF-I bank random 10/10 · FF-II bank full skim 50/50 keys plausible/correct. D/O and HazMat have no bank/sample by design (in development) — not re-reported as errors; everything that *prints* on those desks was judged.

---

## FINDINGS

### S2-1 — FF-I desk: competitor "2018 codes" line is STALE — refuted by the Desk's own newest record
- **Printed text (quoted):** "This bank is written to NFPA 1010 (2024). The biggest competing firefighter book on the market still teaches the 2018 codes."
- **Locations:** `files/site/ff1.html` ("Checked against the current standard" card) AND `webapp/components/AccuracyProof.tsx` (`FF1_LINE`, served on the webapp FF-I cert page) — both surfaces.
- **Correct fact + source:** The Desk's own Oct 19, 2026 record refutes the underlying figures: "BGR's own 2024 product page today: 1,120 questions … refs 2024 IBC / 2024 IFC / IFSTA FICE 9th Ed. … any team copy still calling BGR's FI-II book '2018 codes / dated' is now stale and refutable from BGR's own page." (`files/Consumer Voice and Competition Gold - 2026-10-19.md` §1). The claim's provenance (Proof Plan P4 / EMT-FF1 Superiority Audit, Oct 17) predates that refutation. No Currency Register row supports the printed line.
- **Proposed cure (one line, NOT implemented):** Delete or re-verify-and-rewrite the competitor sentence on both surfaces; keep only the verifiable first sentence ("This bank is written to NFPA 1010 (2024)").

### S2-2 — FAQ / games copy: "six tracks" roster is STALE against the printed desk roster
- **Printed text (quoted):** FAQ — "Which tracks do you cover? Six: ICC Fire Inspector I and II, NFPA CFI-I …, Firefighter I and II, and NREMT EMT. Every track has its own study guide, exam system, free sample pack, and its own game." Games page — "Flashcards — every track: Flip cards for all six certifications."
- **Locations:** `files/site/faq.html`; `files/site/games.html`.
- **Correct fact + source:** The site itself now prints nine certification doors (FF-I, FF-II, Driver/Operator, CFI, FI-I, FI-II, EMT, HazMat Awareness, HazMat Operations — every page's cert nav; homepage: "the HazMat desks are open … the Driver/Operator desk is open"). The six-track sentence is true only of the six *selling* desks; read plainly it erases three open desks, and its "every track has its own study guide / exam system" clause would be false if applied to D/O/HazMat (both honestly in development on their own pages).
- **Proposed cure:** Re-scope the sentence to "six product tracks today, plus three open desks in development (Driver/Operator, HazMat Awareness, HazMat Operations)" on both surfaces.

### S3-1 — FF-II bank ff2-043: elevation-pressure counting is imprecise
- **Printed text (quoted):** Stem: "Your crew must supply a handline working on the fifth floor of a building. The elevation pressure that must be overcome is approximately:" Key: "About 5 psi per floor — roughly 25 psi for five floors." Rationale: "Water costs about 0.434 psi per foot of elevation gain, which the field rounds to roughly 5 psi per story."
- **Location:** `webapp/data/questions/ff2.json` ff2-043 (paid bank; not in the free sample).
- **Expert read:** The key is unambiguously the closest option (distractors: 5 psi total / 50 psi per floor / zero), so no candidate is mis-keyed. But by the rationale's own math, a nozzle on the fifth floor stands ~4 stories (~40 ft) above a ground-floor pump ≈ 17–20 psi; "25 psi for five floors" counts the ground floor as a rise. **UNVERIFIED** against NFPA 1010/IFSTA text in hand — flagged as imprecision, not a wrong key. **ERIC-GATE** if the explanation is reworded (it would change a printed teaching claim).
- **Proposed cure:** Reword stem to "five floors above the pump" (making 25 psi exact) at Eric's pass; leave the key.

### S3-2 — Driver/Operator desk: NFPA 1010 Ch. 15/16 numbering printed as settled; record holds it one notch lower
- **Printed text (quoted):** "Chapter 12 is Pumper; then Chapter 13 Aerial, Chapter 14 Tiller, Chapter 15 Wildland, Chapter 16 ARFF, and Chapter 17 Mobile Water Supply."
- **Location:** `files/site/driver-operator.html` ("The standard" card); mirrored in `webapp/app/cert/driver-operator/page.tsx`.
- **Correct fact + source:** The desk's own design record states Chs. 11, 12, 13, 14, 17 are verified from two independent certifying-body sources, while "Chapters 15–16 follow the standard's published chapter order … treat 15/16 numbering as verified-by-order, one notch below the directly-cited five" and its unverified register repeats the caveat (`files/Driver-Operator Desk - Build-Up Design - 2026-10-17.md` §1 + §10 item 4). The printed page carries no such qualifier. This is NOT treated as a wrong fact — the order is very likely right — it is an UNVERIFIED-grade fact printed at settled grade.
- **Proposed cure:** Either close the cheap verification (any state board's wildland/ARFF D/O document, per the record) or soften the printed line for Chs. 15–16 only.

### S3-3 — HazMat Operations desk: full NFPA 470 Ch. 9 mission-specific menu printed without the WA-tested subset
- **Printed text (quoted):** "…plus mission-specific competencies for the tasks a department actually assigns — personal protective equipment, mass and technical decontamination, evidence preservation and sampling, product control, detection and monitoring, and more."
- **Location:** `files/site/hazmat-operations.html` ("About this certification"); mirrored in webapp HazOps page.
- **Correct fact + source:** That is the full 470 Ch. 9 menu. The Desk's own record is explicit that the WA-tested subset is narrower and must never be blurred with the full menu: "WA tests **9.2 + 9.6** (PPE · Product Control)" (`hidden_files/Skills Layer Round - All Desks - 2026-10-18.md` § HazMat; Practicals Dossiers §1.8 agrees). The page's later hedge ("plus the mission-specific competencies your program covers") mitigates but does not name the WA subset on the desk that elsewhere prints WA shapes precisely.
- **Proposed cure:** Add one WA-labeled line: Washington's packet tests the operations core plus 9.2 (PPE) and 9.6 (Product Control).

### S3-4 — FF-I / FF-II banks: citation granularity is far coarser than the printed precision claim
- **Printed text (quoted):** FF-I page: "every citation was verified against the current edition before this bank shipped"; tutor/Desk copy: the tutor "shows the code section behind every answer."
- **Evidence:** In `webapp/data/questions/ff1.json`, **123 of 150** items cite only the blanket "NFPA 1010 §6.3" (with a topic parenthetical added in the sample layer); in `ff2.json`, **26 of 50** cite only "NFPA 1010 Ch. 7" and 10 more only "§7.3". §6.3 / Ch. 7 are the JPR-list sections themselves — the citations are not *wrong*, and no wrong pinpoint citation was found — but a candidate who opens the standard at the cited place gets a list heading, not the teaching point. The printed claim promises section-level precision the bank mostly does not carry.
- **Proposed cure:** Either pinpoint-grade the majority citations at the next bank pass, or soften the printed claim to "every rationale carries its JPR citation."

### S3-5 — D/O + HazMat desks: "Ask the Desk" tutor card prints a corpus claim those desks cannot back
- **Printed text (quoted, all four desks):** "Ask the Desk teaches only from the Desk's own questions, guides, and glossary, shows the code section behind every answer… packet owners get a tutor for their exam."
- **Locations:** `files/site/driver-operator.html`, `files/site/hazmat-awareness.html`, `files/site/hazmat-operations.html` (+ webapp equivalents).
- **Fact + source:** Known state (per tasking and the Desk record): zero tutor chunks exist for D/O and HazMat. The unbuilt banks themselves are NOT re-reported here — but this card *prints*, on desks with no questions, no guides, and (for these topics) no glossary entries, and invites the candidate to rely on a corpus that is empty for their exam.
- **Proposed cure:** Scope the tutor card on in-development desks to the live desks ("the tutor covers the live banks today; this desk joins it when its bank ships") or suppress it there until chunks exist.

### S4-1 — FF-I hero strip: chip sequence can be misread as "NFPA 1001 Chapter 6"
- **Printed text (quoted):** Strip chips in order: "NFPA 1010 (2024)" · "WA certification keyed to NFPA 1001 (2019)" · "Chapter 6 JPRs".
- **Location:** `files/site/ff1.html` strip (webapp facts strip separates the layers correctly in one sentence).
- **Fact + source:** Chapter 6 belongs to NFPA 1010; in NFPA 1001 (2019) FF-I is **Chapter 4** (JPRs §4.x) — corrected on the record Oct 17, 2026 (`files/Catalog Roadmap.md`, FF-I row, "packets win"). The FF-I body copy disambiguates correctly and never prints the wrong pairing; only the compressed chip sequence invites the misread.
- **Proposed cure:** Re-chip as "NFPA 1010 (2024) Chapter 6 JPRs" + "WA certification keyed to NFPA 1001 (2019)".

### S4-2 — HazMat Awareness HMA 2 sheet: smell cue phrasing
- **Printed text (quoted):** "If product is visible on you, or you can smell it, you are too close — move out first."
- **Location:** `files/app/data.js` PRACM, HMA 2 step 1 (the authored Desk Skill Sheet; mirrored in webapp practicals-data).
- **Expert read:** The step's intent (retreat cue) is sound and it does NOT teach identification-by-smell — but an Awareness candidate could misread smell as a detection method on a level whose doctrine is *never* rely on senses. Nit only.
- **Proposed cure:** Append "(smell is a warning to leave, never a way to identify)" at the next sheet pass.

### S4-3 — Driver/Operator desk: Aerial prerequisite line omits the packet's HazMat Operations element
- **Printed text (quoted):** "Aerial requires Firefighter I + General; Tiller requires Firefighter I + General + Aerial."
- **Location:** `files/site/driver-operator.html` ("The standard" card).
- **Fact + source:** The line matches the design record's §1 general prerequisite framing, but the pulled WA Aerial packet (form 3000-420-231) itself lists prerequisites "FF-I + HazMat Operations + Driver/Operator Ch. 4" (D/O Build-Up Design §4 inventory). A WA Aerial candidate reading only the desk page would miss a packet prerequisite.
- **Proposed cure:** Add "Washington's Aerial packet also asks for HazMat Operations" as a WA-labeled clause.

---

## PER-DESK VERIFICATION DETAIL

### FIREFIGHTER I — verdict: CORRECT-WITH-NOTES
- **Bank size:** Printed 150 — **verified**: `webapp/data/questions/ff1.json` = 150 items; domain counts sum to 150 and match the Exam Room Kit JPR study map area-by-area (12/14/12/14/12/15/12/12/12/10/8/9/8). Kit page (`files/site/kit-ff1.html`) is exemplary: prints NO exam fee/dates ("Dates and fees are local… anything printed here would be a guess wearing a uniform"), names Essentials 8th ed. correctly, and separates the 1001/1010 layers.
- **Exam facts:** No national fee, duration, or booking is printed anywhere — correct: page and webapp both state written exam "set by your academy / AHJ," certification through state/IFSAC/Pro Board. ✔ Task's fee trap: clean.
- **Standards citations:** Two-layer naming (WA = NFPA 1001 (2019), packet layer; Desk bank organized by NFPA 1010 (2024) Ch. 6) is printed consistently and correctly in body, cards, webapp `certs.ts`, and the Kit. Only the hero chip sequence is loose (S4-1).
- **Sample spot-check (≥5 required; 15/15 done):** span of control 3–7/optimum 5 ✔ · backdraft indicators ✔ · pyrolysis ✔ · balloon-frame ✔ · PPE ensemble EXCEPT dust mask ✔ · halyard ✔ · water hammer ✔ · friction-loss square law ✔ · ventilation purposes ✔ · primary search ✔ · direct attack ✔ · "the irons" (Halligan + flat-head axe) ✔ · bowline (see S3 note in Tips/Eric-gate — key follows IFSTA tradition; rationale lacks the safety-knot/figure-eight caveat) · HazMat Awareness interface (recognize/isolate/notify, no release-stopping) ✔ · smoke-alarm placement (every level, in bedrooms, outside sleeping areas) ✔. All citations point at NFPA 1010 §6.x — no wrong citation found; granularity is the S3-4 note.
- **Additional bank spot-check:** random 10 of 150 — all keys correct (ladder tip at sill, blanket drag, search-marking slash→X, Type I, DRD, transfer-of-command briefing, ~16% oxygen flaming die-down, live load, tormentor poles, figure-eight on a bight).
- **Practicals:** Printed "59-sheet bank (SFMO form 3000-420-076) — seven mandatory + five drawn at random, 12 scored sheets, at least four stations, live-fire among the stations" — **matches** Practicals Dossiers §1/ verdict table exactly. Skill Sheets honestly labeled "IN DEVELOPMENT" — correct: no FF-I sheet is authored (estate-wide only the 2 HazMat Awareness sheets exist). ✔ No implied authored practicals.
- **Games/teaching:** Size-Up Challenge 6/6 keys correct (coordinated ventilation/flow path, low-air = exit together, 24-ft ladder ≈6 ft out, primary search, ventilation-limited smoke, size-up report content). Printed free tip (75° / quarter working length) is correct IFSTA teaching.
- **Units:** Pounds/psi/feet throughout; no unforced metric found.
- **(a) THE TOP THING:** The Practicals block + Exam Room Kit working together — verified WA construction (59 sheets / 7+5 / form number) printed next to an explicit "Skill Sheets — in development" honesty label and a Kit page that refuses to print a fee it cannot verify. This is the provenance law working exactly as designed.
- **(b) WHY-IS-THIS-HERE:** The PLUS card inside the FF-I product stack advertising "the full 50-question Exam Sim, the PLUS timed exam that lives on the Fire Inspector II desk" — an inspector-desk artifact sold mid-page to an academy recruit who has no use for Exam 67 pacing; it is boilerplate, not FF-I content, and it is the only non-FF-I teaching claim on the page.

### FIREFIGHTER II — verdict: CORRECT-WITH-NOTES
- **Bank size:** Printed 50, with the growth path printed honestly ("50 questions today, on the Desk's standing growth path — 150, then 300, 600, and 1,000 — thin spots first"). **Verified**: ff2.json = 50 items, 10 domains × 5. ✔
- **Exam facts:** No national fee/duration/booking printed; "Written exam set by your academy / AHJ," state/IFSAC recording. ✔
- **Standards citations:** WA = NFPA 1001 (2019) packet layer; bank organized by NFPA 1010 (2024) Ch. 7 — correct pairing (in 1001, FF-II is Ch. 5; the page never misprints that). Secondary citations spot-verified against the record: NFPA 1930 for hose service testing is **correct** — the Desk's own Verify Checklist (B1, resolved Oct 16, 2026) confirms NFPA 1962's in-service content folded into NFPA 1930 (2025), Ch. 22–26. NFPA 11 (foam), NFPA 220 (Type I), NFPA 10 (extinguishers), NFPA 1006 (rescue support) all used correctly.
- **Sample spot-check (15/15):** acting-officer first actions ✔ · LIP priorities ✔ · straight stream spreads gasoline ✔ · dike/dam flowing diesel ✔ · 3% foam = 3 gal concentrate / 97 gal water per 100 gal ✔ · eductor mismatch/back-pressure → watery foam ✔ · extrication hazard control (stored/live energy) ✔ · orange HV cabling — do not cut ✔ · pre-incident survey purpose ✔ · Type I construction ✔ · preserve area of origin ✔ · hose service-tested at least annually + new + after repair ✔ · company inspection education-first + document ✔ · friction loss ×4 ✔ · incident report complete/factual/timely ✔.
- **Bank skim (all 50):** keys all correct/plausible, including AR-AFFF for polar solvents, LPG vapor-space cooling/BLEVE prevention, refractometer foam-solution check, CAN report, cavitation read. Two precision notes only: ff2-043 (S3-1) and ff2-042's "standard fog nozzle = 100 psi" — the rationale itself carries the 75 psi low-pressure caveat, so it teaches correctly.
- **Practicals:** Printed "four stations drawn from a 19-sheet bank (SFMO form 3000-420-077) — two mandatory + five drawn at random, seven scored sheets, live-fire among the stations" — **matches** Practicals Dossiers verdict table exactly (4 stations / 2+5 / 19 sheets). Skill Sheets honestly "IN DEVELOPMENT." ✔
- **Games:** Senior Firefighter 6/6 keys correct (foam plunging breaks blanket, undeployed airbag = live, 20-ft storage over 12-ft design → pre-plan + prevention routing, acting-officer first report, friction loss, preserve-for-investigator).
- **Placement:** Lab cross-listing honestly labels the gear packs as Firefighter I packs cross-listed for FF-II (LAB-13) — disclosed, not misplaced.
- **(a) THE TOP THING:** The scenario-first sample set — every one of the 15 is a call, not a definition, and the foam pair (proportioning math + eductor failure mode) teaches the two things FF-II candidates actually miss.
- **(b) WHY-IS-THIS-HERE:** Same PLUS boilerplate as FF-I, here even further from home: the FF-II page's PLUS card leads its practice-layer pitch with the Fire Inspector II desk's Exam Sim. Nothing else on the page is off-desk. (If the coordinator counts boilerplate once estate-wide, then for FF-II specifically: **none other — stated explicitly.**)

### DRIVER/OPERATOR — verdict: CORRECT-WITH-NOTES
- **Desk state:** Written bank in development, nothing to buy, no sample counts, no prices — printed exactly that way on both surfaces. Known-unbuilt NOT re-reported. GM-5 basis paper remains UNSIGNED on the record — and the page does **not** pretend otherwise (see Top Thing).
- **Standards basis (the desk-head test):** Head strip names BOTH layers verbatim — "WA examined basis: NFPA 1002 (2017)" / "Desk design basis: NFPA 1010 (2024) Chapters 11–17" — and the body adds the textbook layer both ways (WA: IFSTA PADO Handbook 3rd ed.; Desk design: 4th ed.). This matches Currency Register STD-04 (as corrected Oct 18, 2026) and the Build-Up Design §1/§2. ✔✔
- **Exam facts:** No national exam, fee, or booking printed — page states the opposite plainly and correctly. WA facts printed match the record: six WA levels, EVIP/EVAP-IAPD-VFIS defensive-driving evidence + age 18 at every WA level, written pass **70.00%** in Washington's system, practicals pass/fail on published sheets, WA Fire Training Academy open-enrollment D/O–Pumper course as the worked example (record: 5 days/40 hrs, North Bend — page prints no price, correctly). Chapter ladder 11 General → 12 Pumper → 13 Aerial → 14 Tiller → 17 MWS matches the directly-verified chapters; 15/16 are the S3-2 note. Prerequisite chain (Pumper←General; Aerial←FF-I+General; Tiller←FF-I+General+Aerial) matches Design §1 (packet nuance = S4-3).
- **Practicals:** Printed Pumper construction — "form 3000-420-113 … 8 skill sheets — 4 random from General plus 4 mandatory from Fire Ground Operations — across at least 3 stations, a different certified evaluator at each station, Stop Safety fields" — **matches** Design §2 sheet-by-sheet verified matrix (16 published sheets: 8 General + 8 Fire Ground Operations). Desk Skill Sheets honestly "IN DEVELOPMENT … 16 published sheets to teach from, in accuracy-reviewed batches" — the count is of *state* sheets to teach from, not authored Desk sheets; wording keeps that straight. ✔
- **Lab (prints, so judged):** Pump-panel labeling paired to form 3000-420-113 ✔ · aerial-device labeling to form 3000-420-231 sheets 9–12 (the mandatory set) ✔ · mobile water supply labeling to form 3000-420-227 sheets 7–11 (the mandatory pool) ✔ · water-shuttle sequencer sheets 9–11 ✔ — all four pairings match the DO-7 pulled packet matrices, and every pack carries "never an evaluation, sign-off, or readiness verdict."
- **Units/scope:** psi/GPM/feet throughout; no metric drift; no technician-level or officer-level content taught as D/O content.
- **(a) THE TOP THING:** The dual-basis head strip + "One honest wrinkle" paragraph. On the one desk whose basis paper (GM-5) is unsigned, the printed page is the most provenance-explicit on the site: WA's tested basis and the Desk's design basis named side by side, textbook editions included, "never blurred." It teaches the candidate *which exam they will actually sit* (ET-3) without settling the unsigned question.
- **(b) WHY-IS-THIS-HERE:** The "Ask the Desk" tutor card (see S3-5) — a tutor door on a desk with zero tutor chunks and no bank for it to teach from. Everything else printed on this page earns its place, including the Lab block, which is honestly tiered and packet-paired.

### HAZMAT AWARENESS — verdict: CORRECT-WITH-NOTES (the strongest desk in this lane)
- **Standards basis:** NFPA 470 (2022) Ch. 5 JPRs printed as the current-standard layer — 5.2 Recognition/Identification · 5.3 Initiate Protective Actions · 5.4 Notification (Skills Layer record + Dossiers §1.7 agree) — with the WA packet layer printed unblurred beside it: form **3000-420-066 (2/20)**, keyed to NFPA 1072 (2017) Ch. 4, JPRs 4.2.1/4.4.1 (HMA 1) and 4.3.1 (HMA 2). Matches Currency Register STD-02/STD-03 exactly. CFRI eligibility line ("NFPA 470 §5.2 … eligibility input for CFRI") matches Register EX-NFPA-06 (1030 §6.1.3.2 → NFPA 470 §5.2). ✔
- **Exam facts:** No national ticket/fee/duration printed; academy/department/state + IFSAC/Pro Board recording stated correctly. ✔
- **Practicals — the estate's only authored sheets, judged in full:** HMA 1 and HMA 2 (in `files/app/data.js` PRACM / webapp practicals-data) are **correct and scope-clean**: position upwind/uphill/upstream; unmarked = "unidentified, never safe"; ERG by path (number→yellow, name→blue, placard-only→placard table); highlight→Table 1; notification content complete. HMA 2 explicitly teaches the scope line — "Deploying absorbents, diking, or closing anything inside the zone is defensive Operations-level work; at Awareness your action is the report" — and its small-spill definition ("a release of 55 gallons / 208 liters or less") matches Register STD-01 (ERG 2024 pp. 287–288; the metric value is the standard's own, so the units law is not breached). Printed station shape ("two stations covering both published skill sheets — HMA 1 … HMA 2") matches the dossier: bank = exam, both tested, no draw. ✔ The page's claim "Skill Sheets … built and accuracy-passed" is TRUE for this desk (PR-3, Eric's pass Oct 18, 2026) — the only desk where such a claim could print, and it prints only here.
- **ERG Lookup Drill (the desk's game — key verified against the PR-3 record):** A1 gasoline 1203→**128** ✔ · A2 LPG 1075→**115** ✔ · A3 anhydrous ammonia→UN1005→**125**, highlighted ✔ · A4 diesel 1202→**128** ✔ · A5 oxygen 1072→**122** ✔ · A6 chlorine→UN1017→**124**, highlighted ✔ · B1 placard-only FLAMMABLE (Class 3)→**127** ✔ (the settled tie-break: ERG 2024 p. 7; the earlier 128 draft error is corrected and does NOT print) · B3 number 1760→**154** ✔ · C1 chlorine small spill: isolate 200 ft, protect 0.2 mi day / 0.9 mi night, large-spill→Table 3 referral ✔ (per record's ERG 2024 Table 1 read) · C2 ammonia small: isolate 100 ft, 0.1 mi / 0.1 mi ✔. The drill's governing rule — "train the lookup, never the number" — is exactly right for an open-book-in-hand station.
- **Test Day page:** Two-station shape, FIRST TEST/RETEST columns, safety-as-stop (not a scoring category), same-day retest = Test Control Officer's call "not promised" — all match the dossier/packet construction and print with the state-variation rule. ✔
- **Scope law:** Nothing on this desk teaches Operations or Technician content as Awareness work; the one offensive-action mention is as a *distractor/refusal*. ✔
- **(a) THE TOP THING:** The HMA 1 + HMA 2 + ERG Drill triad as one teaching system: the sheets name the break each station produces, the drill fixes precisely that break, and both layers of the standard (1072 packet / 470 current) print on every sheet. This is the model the other desks' practicals are queued to copy.
- **(b) WHY-IS-THIS-HERE:** The "Training Lab — hands-on practice" block, which concedes this desk's own training "runs today in the Practicals section above" and then routes the HazMat Awareness learner to *other* pathways' Lab content (Firefighter, EMT, Driver/Operator). HazMat has no Lab pathway; the block is cross-desk boilerplate taking space on the one desk whose hands-on story is already complete without it.

### HAZMAT OPERATIONS — verdict: CORRECT-WITH-NOTES
- **Standards basis:** "NFPA 470 operations-level JPRs (Chapter 7 lineage — the former NFPA 1072 operations content), core plus mission-specific" — correct per Dossiers §1.8 (competencies Ch. 6 + JPRs Ch. 7; mission-specific Ch. 9). The page does NOT falsely dual-print a WA packet edition for Operations (the WA Operations packet's 1072→470 layering is unresolved on the record, Dossiers §1.8 — the page wisely prints no packet form number for this desk). ✔
- **Exam facts:** No national ticket/fee/duration; Awareness-first prerequisite stated; state/IFSAC recording. ✔
- **Practicals:** Printed "three stations, drawing five to seven scored sheets from a 12-sheet bank (HMO 1–12, across scenario, analysis, and operations categories), graded per-step Pass/Fail with Stop Safety fields" — **matches** the task record (3 stations / 12 sheets) AND Dossiers §1.8 construction (3 stations, min 5 / max 7, 1 scenario + ≥2 analysis + ≥2 operations) exactly. Skill Sheets honestly "IN DEVELOPMENT" — correct: no HMO sheet is authored. ✔ Practicals hub table repeats the same verified shape. ✔
- **Scope law (the desk's critical test):** PASS. Printed doctrine is defensive-only, in so many words: "Operations personnel act defensively: they keep a release from getting worse — diking, damming, absorbing, covering, deconning — without the offensive, go-to-the-leak work that belongs to HazMat Technicians." No Technician-level content (plugging/patching, entry to stop a leak, advanced monitoring interpretation) is taught as Operations content anywhere on the desk. ✔ The Ch. 9 menu breadth is the S3-3 note, not a scope breach — listing mission-specific competencies is not teaching Technician work.
- **Bank/products:** Paid packets honestly "in development," no prices, no counts, no samples print. ✔ Known-unbuilt not re-reported.
- **(a) THE TOP THING:** The defensive/offensive scope paragraph — the single most safety-relevant sentence on either HazMat desk, printed in the About section where a candidate reads it before anything else, and consistent with every other HazMat surface (including HMA 2's refusal line).
- **(b) WHY-IS-THIS-HERE:** The full Ch. 9 mission-specific menu in the About paragraph (see S3-3) — as printed it reads as this desk's syllabus, when the WA candidate will be tested on the core + 9.2/9.6 only; the rest is context wearing a syllabus's clothes.

---

## EXPERT TIPS — DRAFT CANDIDATES (nothing prints from this sweep)

### Firefighter I (5 DRAFT tips)
1. DRAFT — "Ladder math in one breath: base out one-quarter of the working length ≈ 75°. A 24-ft ladder working at ~24 ft sits ~6 ft out. Too flat slides; too steep tips." (Already prints as the desk's free tip — collected as the model.)
2. DRAFT — "Water hammer is a habit, not a fact to memorize: open and close every nozzle and valve slowly, and you will never create the surge the exam asks about."
3. DRAFT — "Primary search = likely places, fast, while the fire is still being fought. Secondary = every place, slow, ideally a fresh crew. If a question says 'thorough and after extinguishment,' it is describing the secondary — or overhaul."
4. DRAFT — "Balloon frame on the size-up? Your overhaul changes: check the walls on every floor and the attic — the stud channel is a chimney with no firestops."
5. DRAFT — "Friction loss squares: double the flow, four times the loss; halve the flow, a quarter of the loss. Two numbers answer most FF-I hydraulics questions."

### Firefighter II (4 DRAFT tips)
1. DRAFT — "Foam goes on like weather, not like a hose stream: bank it, rain it, let it crawl. Anything plunged into the fuel breaks the blanket you just built."
2. DRAFT — "Orange cable = stop. You never cut it, you never test it with structural gloves. Move the cut, follow the vehicle's emergency response guide."
3. DRAFT — "Your job at the origin is subtraction, not investigation: move less, touch less, write down everything your crew did move. The investigator thanks the crew that preserved, not the crew that cleaned."
4. DRAFT — "Eductor foam gone watery? Check the match before the concentrate: rated inlet pressure (~200 psi), nozzle of the same rated flow, and what is downstream creating back pressure."
- **ERIC-GATE (tip-adjacent):** the ff2-043 elevation wording (S3-1) — any tip teaching "5 psi per floor" must carry the "per floor above the pump" phrasing or it re-teaches the imprecision.

### Driver/Operator (4 DRAFT tips — all basis-neutral; none settles GM-5)
1. DRAFT — "Say the number out loud before you touch the throttle: needed flow, friction loss, elevation, nozzle pressure — in that order, every time. Hydraulics errors are silent until the line goes soft."
2. DRAFT — "The pre-trip is a sequence, not a scavenger hunt: same order, same direction around the rig, every shift. The sheet you will be tested on is built the same way."
3. DRAFT — "Position for the water first and the picture second: hydrant/draft access and working room for the next companies outrank a prettier spot you cannot pump from."
4. DRAFT — "Know both of your desk's layers before test week: what Washington examines (its published packet) and what the current standard says — and never answer a WA test question from the other layer."
- **ERIC-GATE:** No D/O tip may be drafted that presupposes the GM-5 basis ruling (1010/Handbook 4th as the *bank's* key vs WA's 1002/Handbook 3rd). All four above were written to stay clear of it; any future hydraulics-convention tip (e.g., a specific friction-loss formula coefficient) is basis-sensitive and Eric-gated.

### HazMat Awareness (5 DRAFT tips)
1. DRAFT — "The number beats the placard. A placard class narrows the book; the four-digit ID (or the exact name) is the identification. Placard-only with no number routes to Guide 127 for a Class 3 flammable — and to your binoculars, to go get the number."
2. DRAFT — "Highlighted in the index = green pages before anything else. Table 1 gives you three figures: isolate in all directions, protect downwind by day, protect downwind by night. Read the row for your spill size — small is a release of 55 gallons or less."
3. DRAFT — "Upwind, uphill, upstream — and if you can smell it or see product on you, you are already too close. Awareness work is done from outside the problem."
4. DRAFT — "Train the lookup, never the number: on test day the book is in your hands. Speed is page path — yellow for numbers, blue for names — first try, every time."
5. DRAFT — "Evacuate crosswind, then upwind; shelter when the only way out crosses the plume. Windows and ventilation closed, and tell people why and how long."

### HazMat Operations (4 DRAFT tips)
1. DRAFT — "The defensive menu is short — dike, dam, divert, absorb, cover, decon. If the action requires going to the leak, it is not on your menu; it belongs to Technicians, and naming that line out loud is a scored behavior."
2. DRAFT — "Decon is set up before it is needed, not after the first entry: corridor up, staffed, and running before Operations work starts downrange of it."
3. DRAFT — "The plan is a draft the incident keeps editing: wind shift, growing release, new exposure — re-read the ERG distances, re-size the zones, and report status against objectives, not a list of what you did."
4. DRAFT — "For the Washington packet, weight your reps where WA actually tests: the operations core plus PPE (9.2) and Product Control (9.6). The rest of Chapter 9 is context until your program says otherwise."
- **ERIC-GATE (tip 4):** printing tip 4 in any form changes the desk's printed syllabus claim (see S3-3) — Eric-gated as a pair.

### ERIC-GATE FLAGS (consolidated)
1. **FF-I bowline teaching** (sample Q, Area 11): key follows IFSTA tradition ("rescue loop around a victim" → bowline), but the rationale prints no safety-knot caveat and the same bank (ff1-130) teaches figure-eight-on-a-bight as "a standard anchor and hoisting loop." Any change to that rationale — or to the key — is a printed teaching claim: **ERIC-GATE**. Lane position: no S1 issued; the key is defensible as taught, the rationale is improvable. **UNVERIFIED** against the IFSTA Essentials 8th-ed. text in hand.
2. **ff2-043 elevation-pressure explanation** (S3-1) — rewording changes a printed teaching claim: **ERIC-GATE**.
3. **HazMat Operations WA-subset line** (S3-3 + HazOps tip 4) — changes the printed syllabus: **ERIC-GATE**.
4. **Any D/O content that would settle GM-5** — none found printed; the desk's dual-basis printing is the correct unsigned posture. No tip in this lane settles it.

---

## IDEAS (not findings)

- **IDEA-8A-1 — Friction-loss / pump-pressure calculator for the D/O + FF-II desks.** The Calculators page is inspector-only today (occupant load, extinguishers, sprinklers — honestly labeled "from the inspector's desk"). A "Run the Hydraulics" calculator (flow² friction loss, elevation at 0.434 psi/ft, nozzle pressures 50/75/100) would serve FF-I Area 6, FF-II Area 9, and the unbuilt D/O desk simultaneously, and it teaches the square law interactively. Backlog format: `IDEA · Owner: D/O Desk Manager + Lab lane · Gate: Eric pass on every worked number (basis-sensitive for D/O — GM-5 aware) · Effort: M.`
- **IDEA-8A-2 — Pinpoint-citation pass as a named bank wave.** S3-4's cure is large (123 FF-I items); schedule it as a citation-granularity wave riding the existing bank-growth waves (FF-II growth first, since its bank is smallest), so "the code section behind every answer" becomes literally true desk by desk. `Owner: Material Review Manager · Gate: Eric pass per batch · Effort: L, splittable.`
- **IDEA-8A-3 — HazMat Lab pathway: "Read the Tank."** HazMat is the only pathway family with no Lab door, yet it holds the estate's most complete practicals substrate (HMA sheets + ERG drill). A container/placard identification labeling pack (already on file as FG-13 in the Skills Layer record) would close the HazA page's WHY-IS-THIS-HERE gap by giving the Lab block somewhere real to point. `Owner: HazMat Desk Manager · Gate: Eric pass (PR-3 pattern) · Effort: M.`
- **IDEA-8A-4 — "Two layers" explainer as a reusable Desk component.** FF-I, FF-II, D/O, and HazMat all print the same dual-basis idea in hand-written prose four times (and HazOps deliberately omits it). A single shared "edition layers" component would make the next standards transition (e.g., WA re-keying D/O or HazOps packets) a one-place edit. `Owner: Platform & Ops · Gate: none (presentation only; copy text Eric-passed per desk) · Effort: S–M.`
- **IDEA-8A-5 — Sample-autopsy for FF-II's foam pair.** FF-I's page shows a full sample Run Autopsy; FF-II's does not get the same proof surface in the sections read. Mirroring the autopsy for the foam-proportioning + eductor misses (the desk's highest-value misses) would equalize proof across the firefighter ladder. `Owner: FF-II Desk Manager · Gate: manager sign-off · Effort: S.`

---

## METHOD / LIMITS
- Read first: `files/Currency Register.md` in full — all VERIFIED rows touching these desks (STD-01…STD-04, EX-NFPA-06) were honored; GAP rows (GAP-03/06/07 concern inspector desks) do not touch Lane 8A desks; no UNVERIFIED item was treated as settled (see S3-2).
- Surfaces read in full (text-extracted): site ff1, ff2, driver-operator, hazmat-awareness, hazmat-operations, hazmat-practicals, hazmat-awareness-test-day, hazmat-erg-drill, kit-ff1, practicals hub, faq, glossary, games, calculators, products, index; webapp certs.ts, [slug] cert page, the five dedicated webapp cert routes, AccuracyProof; app data.js PRACM sheets; banks ff1.json (150) + ff2.json (50) in data form.
- Live site: gated (401) — see header note. If the gate lifts, the coordinator should re-run the five cert pages live to confirm source = served.
- Anything requiring the text of NFPA 1010/1001/470 itself and not carried in the Desk's records is labeled UNVERIFIED in place (bowline rationale; ff2-043).
