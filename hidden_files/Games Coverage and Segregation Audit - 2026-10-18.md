# Games Coverage & Segregation Audit — 2026-10-18

**Auditor:** QA & Audit lane (read-only pass; nobody verifying their own build).
**Rule under audit (Eric, Oct 18, 2026, sharpening LAB-13):** games for ALL certs, UNIQUE to that cert — an EMT student never gets firefighter games; they don't mix; all content in the right spots, and it has to make sense.
**Method:** source- and data-level walk of all three surfaces (static `files/site/`, app `files/app/`, webapp `webapp/` source — never `.next` output). Every classification below was checked against the actual data arrays and placement code, not page labels. No edits, no builds; the rank-10 work in the tree was not touched.
**Scope note:** graded practice runs (15-Q samples/diagnostics, Exam System) are censused as playable interactives but are not counted as *games* for the verdicts; QOTD and the calculators are classified GENERIC and never counted as coverage.

---

## 1. Coverage matrix — verdicts

| Cert desk | Verdict | Basis (games proper) |
|---|---|---|
| Firefighter I | **COVERED** | 1 unique track game (Size-Up Challenge) + 7 unique Lab activities (ladder, SCBA, hose, PPE packs; Radio Reports ×3) |
| Firefighter II | **THIN** | Exactly 1 unique game (The Senior Firefighter). Zero FF-II-coded Lab content — its Lab layer is borrowed FF-I packs (finding M-1) |
| Driver/Operator | **COVERED — Lab only** | 4 unique Lab activities (LAB-K: pump panel, aerial, MWS, water-shuttle sequencer). No track game, deck, or sample anywhere; webapp cert page has no door to them (finding M-3) |
| ICC Fire Inspector I | **THIN** | Exactly 1 unique game (Code Basics Sprint) + a deep SHARED inspector-family layer (Spot, Racer, both crosswords, word search — none level-scoped) |
| ICC Fire Inspector II | **COVERED** | Unique Exam 67 Sprint + the only cert-scoped timed layer (Mini-Exam, Member Sprint, Exam Sim — all FI-II bank) + the shared inspector layer |
| NFPA CFI | **THIN + sense caveat** | Exactly 1 unique game (Which Standard?) and its content is the legacy CFI-I reference shelf under the successor credential's name (finding S-1) |
| EMT | **COVERED** | Unique Patient Call + Oxygen Path (Gate Circuit) + Anatomy Lab ×2 (skeleton, airway) |
| HazMat Awareness | **EMPTY** | No game, Lab activity, deck, or sample on any surface |
| HazMat Operations | **EMPTY** | No game, Lab activity, deck, or sample on any surface |

**Per-surface shape:** the **static site** carries the full game layer (track games, Spot, Racer, puzzles, timed, Lab). The **app** carries Racer, Spot, Lab, timed tests, per-cert decks and diagnostics — but the six track games exist there only as flashcard-deck content, and there is **no playable crossword or word search in the app** even though `files/app/pricing.html` lists both as PLUS app features (parity/copy gap, not segregation). The **webapp** has no track games, Spot, Racer, or puzzles at all: its game layer is the Lab plus per-cert practice runs (sample/system/sim are per-cert for all six live banks — cleaner than the static/app FI-II-only timed layer).

---

## 2. Census by cert (classification from the data)

**Classification key:** UNIQUE = content drawn from this cert's domains/JPRs only · SHARED = one mechanic shell, one content set serving a family (state which) · GENERIC = not cert content.

### FF-I
- Size-Up Challenge (track game, 6 Q: ventilation coordination, SCBA low-air, 24-ft ladder angle, primary search, smoke reading, size-up report) — **UNIQUE**, static cert page + games hub.
- Lab packs ladder (member) / SCBA / hose / PPE (PLUS) — all coded `pathway:"ff1"`, domains "Firefighter I — …" — **UNIQUE**.
- Radio Reports ×3 (Ranch House member; Two-Story Night, Strip Mall PLUS) — coded ff1 — **UNIQUE**, placed in the Lab commons under `#lab-radio`.
- Per-cert flashcard decks (static + app, built from the FF-I sets) — **UNIQUE** content in deck form.
- Practice: 15-Q sample/diagnostic per-cert on all surfaces; webapp system/sim per-cert.

### FF-II
- The Senior Firefighter (6 Q: foam blanket failure, extrication airbags, pre-plan routing, acting-officer report, friction loss, assisting the investigator — genuine FF-II step-up domains) — **UNIQUE**.
- Lab: **no ff2-coded records exist** (`lab-data.js` contains zero `pathway:"ff2"` activities). The FF-II cert pages route to the FF-I packs — see M-1.
- Decks per-cert — **UNIQUE** content in deck form. No FF-II timed surface (static/app timed layer is FI-II's).

### Driver/Operator
- LAB-K packs pump panel (13), aerial (12), MWS (11), water-shuttle sequencer (8 steps) — coded `pathway:"do"`, keyed to the WA SFMO D/O packets (forms printed on the cards) — **UNIQUE**. Reachable: static `lab.html#lab-do` + the static D/O page's Lab card; app demo Lab; webapp `/lab` hub `#lab-do`. PLUS-only (no D/O products exist — honest, matches the desk's zero-price state).
- Nothing else: no track game, no deck, no diagnostic/sample, no timed run on any surface.

### ICC FI-I
- Code Basics Sprint (6 Q: access roads, extinguisher travel distance, inspection cadence, out-of-service/fire watch, premises numbers, exit-door hardware) — **UNIQUE**.
- Spot the Violation (10 scenes), Lookup Racer (10 items), Crossword № 1 (prevention terms, cross-pathway labeled), Crossword № 2 (IFC Ch. 9 systems), Word Search (Desk glossary terms) — **SHARED**: one inspector-family content set each; the data carries **no per-cert subsets** (Spot's `c` field is the clean-scene flag, not a cert field) — see S-2.

### ICC FI-II
- Exam 67 Sprint (6 Q) — **UNIQUE**. Mini-Exam (10 Q, FI-II blueprint domains: General Provisions / Occupancies / Regulated Materials / Administration), Member Sprint 25 Q, Exam Sim 50 Q — FI-II timed bank, honestly labeled as Exam 67/FI-II on every surface that hosts them — **UNIQUE** (timed layer).
- Shared inspector layer, same as FI-I.

### NFPA CFI
- Which Standard? (6 Q: NFPA 25 ITM, NFPA 72 design, NFPA 101 egress, NFPA 10, NFPA 1, NFPA 13R) — **UNIQUE in placement, legacy in content** — the CFI-I reference shelf; see S-1.
- Shared inspector layer is offered to CFI students (Racer/Spot) — in-family job skills; Racer's IFC/IBC content sits outside the CFI reference shelf (see M-2 note).

### EMT
- Patient Call (6 Q: agonal breathing/BVM, nitro + hypotension, epiglottitis, chest-pain priorities, hyperventilation harm in CPR, how the NREMT exam ends) — **UNIQUE**, NREMT-domain true.
- Gate Circuit — The Oxygen Path (10 gates; closer drawn verbatim from the live EMT bank) — **UNIQUE**. Anatomy Lab: skeleton (17, member), airway (11, PLUS) — **UNIQUE**. Working Heart: dormant card only, no content — correctly counted as nothing.

### HazMat Awareness / HazMat Operations
- **Nothing live on any surface.** No game sections on the static pages, no diagnostic/track/deck in the app (picker = six certs only), no games or practice CTAs on the webapp pages (Practicals "in development" + Desk List join only). The desks are honestly empty rather than filled with borrowed content — which is what the rule requires until their own content passes Eric's gate.

### GENERIC (never counted)
QOTD + archive (one site-wide question/day across all banks — LAB-13's recorded deliberate exception, the cross-pathway commons) · calculators (FI-family tools) · Miss Deck / Due at the Desk (carries only the student's own misses, by construction) · tutor (not a game).

---

## 3. Segregation — walk results and findings

**Proven clean (checked in data/code, not labels):**
- **Track games are data-keyed per cert** (six separate 6-Q sets) and each cert page embeds only its own key. No cross-serving exists in the data.
- **Webapp end-screen pointers are clean.** `QuizEngine` fixes point only at the run's own cert (`/practice/${cert}/sim`, `/practice/${cert}/system`, own Miss Deck). The webapp library's Exam Sim item is fi2-scoped and fi2-titled; Lab/miss-deck/QOTD library items are cert-null tools.
- **Webapp Practicals** offers the Spot pointer only in the FI-I/FI-II ("no practical exam") variant, framed as job-skills — inspector content inside inspector certs.
- **PathwayNext blocks** link desk-to-desk as pathway *reading* (labeled "in development" where true), never another cert's game.
- **Spot is never placed inside a non-inspector path**: fi1/fi2 pages + hub/app commons only. Racer likewise (hub, PLUS layer, gated end-screen pointer below).
- **Static Lab page sections are honestly composed**: `#lab-ff` (ff1 packs), `#lab-emt` (oxygen/skeleton/airway + dormant heart), `#lab-do` (the four `do` activities), `#lab-radio` (ff1 scenarios, no cert claim in the heading).

**Findings:**

- **M-1 (S3) — FF-II's Lab layer is FF-I content, cross-listed without a cross-list label.** Locations: `files/site/ff2.html` Lab card ("Label the Gear — the firefighter gear library… The Firefighter II pathway trains on the same gear its sheets examine") → `lab.html#lab-ff`; webapp `app/cert/[slug]/page.tsx` renders the same gear card for ff2 → `/lab#lab-ff`; webapp `app/lab/page.tsx` groups the section by `pathway ff1||ff2` over data that contains **only ff1 packs**, under the heading "🚒 Firefighter — Label the Gear"; webapp `lib/lab-lookup.ts` unlocks those packs for FF-II Exam System owners. The on-page rationale (FF-II sheets examine the same gear) is real, and this is intra-pathway, one rung down — not cross-family mixing. But every pack's data and domain label says Firefighter I, no placement carries the cross-list label LAB-13 requires for cross-pathway placements (Crossword № 1 carries one; these don't), and under Eric's sharpened rule FF-II students are being served another cert's content set as their Lab. Radio Reports (ff1) in the shared Lab room is the secondary instance.
- **M-2 (S4 — latent wiring hazard; one live adjacency) — the Lookup Racer fix-pointer is wired on every cert's end screen.** Static cert pages (all six) and app diagnostics pass `lookup → games.html#racer / demo.html#racer` into the autopsy fixes. Proven **non-firing today** for FF-I/FF-II/EMT: `classify()` only returns "lookup" when `openBook` is true, and both codebases gate that flag to fi1/fi2/cfi (`ff1.html:106` pattern; `demo.html:529`). For FI-I/FI-II the pointer is in-family. For **CFI it can fire**, and the Racer's content (IFC/IBC section-finding) is outside the CFI reference shelf — a low-severity in-family adjacency. The hazard: if any future change flips a non-inspector desk to open-book, live cross-cert mixing appears silently. The links should be scoped per cert in code, not by flag coincidence.
- **M-3 (S3) — the webapp Driver/Operator page has no door to D/O's only coverage.** `webapp/app/cert/driver-operator/page.tsx` offers no Lab link and no practice CTA ("in development" + Desk List join), while the LAB-K activities exist in the same webapp's `/lab` hub and the static D/O page does carry the Lab card. Right content, missing front door, on the production surface.
- **M-4 (S4) — the static games hub's top shelf is unlabeled by pathway.** Racer, Spot, both crosswords, and the word search sit above the "Games by track" section presented as Desk-universal games; all of their content is inspector-family. The hub is a commons index (LAB-13 permits it, grouped by pathway), and the Lab cards on the same page *are* pathway-grouped — the top shelf is the unlabeled exception. An EMT or FF student browsing the hub meets inspector games with no family tag.

---

## 4. Sense — content vs blueprint

- **S-1 (S3) — Which Standard? teaches the legacy CFI-I shelf under the successor credential's name.** The six items key on NFPA 25/72/101/10/1/**13R**; the successor NFPA CFI (1030, Ch. 7) reference list is NFPA 1 (2024), 13 (2022), 25 (2023), 72 (2022), 101 (2024) + IFSTA FICE 9th — NFPA 13R and NFPA 10 are not on it, and no item touches the 1030 blueprint (Admin 24 / Legal 5 / Field 55 / Plans 16). Mitigations on record: the content **does** match the product actually sold today (CFI-I pipeline prep), `cfi.html` carries an honest program-update box (CFI-I closed to new applications June 30, 2026; this prep serves pipeline candidates; 1030 prep "in build"), and the games-hub card already says "The CFI-I reference shelf" — the cert page's game heading ("The NFPA Certified Fire Inspector game") is the one place the qualifier is missing. Closure rides the rank-23 CFI (1030) re-base, where LAB-13 already records the re-point. No interim content spend recommended.
- **S-2 (S4) — the shared inspector set is undifferentiated by level.** Spot mixes FI-I-level scenes (extinguisher condition, egress basics) with FI-II-level scenes (overdue ITM records, high-piled storage) in one 10-scene set; the Racer is one 10-item IFC/IBC set for FI-I, FI-II, and CFI alike. Content is correct and the job-skills framing is honest — but under the sharpened rule these cannot count as per-cert coverage for any single inspector desk; they are family coverage.
- **Verified sense PASSes:** all six track-game sets spot-checked against their blueprints/domains (FF-II's set is genuinely step-up material, not FF-I repeats) · Mini-Exam domains = the FI-II blueprint's four domains · Oxygen Path closer items are live EMT bank items · Anatomy domains are EMT domains · LAB-K packs key to the WA SFMO D/O packets they name · Radio scenarios teach the FF-I size-up report JPR · Crossword № 2 is IFC Chapter 9 systems content as labeled · Spot's clean scenes (4 of 10 keyed `c:1`) keep honest play winning — always-cite fails.

---

## 5. Forward picture — QUEUED, not live coverage (Fresh Games round, Oct 18)

None of the following exists yet; none changes any verdict above.
- **The Bottle** (FF-I, SCBA air management) — panel's top pick; leapfrog-eligible for the first open slot after the IM candidates. Deepens FF-I; doesn't fix a gap.
- **Charge the Line** (hose-lay hydraulics) — **Driver/Operator's first track-style game**, FF-II cross-listed; slots with the rank-21 D/O family. Closes D/O's "Lab-only" shape.
- **Sweep the Dark** (FF-I search) — lands with the PR-5a practicals wave.
- **Take the Call** (call-taker elicitation) — **EMT Operations**, the EMT bank's unserved domain; rides the rank-14 EMT scenario wave. Conditional on the Instructor's dissent: teach elicitation generically, never one agency's EMD card order as universal truth.
- **Vent Window** (FF) — after Size-Up Studio's configurator (shared art). **The Board** (oral board) — cross-pathway, Profession hub, labeled-exception pattern.
- **HazMat's first game is not in the Fresh Games round** — it is the PR-3 ERG Lookup Drill (HMA 1 + HMA 2 sheets drafted with it), already in Eric's accuracy-pass queue (packet presented Oct 18). ERG lookup is a genuine both-levels skill (NFPA 470 Ch. 5), so one drill serving Awareness + Operations as a *labeled* cross-list is rule-consistent.

---

## 6. Recommended gap-closure order

1. **M-1 label fix (copy-only, do first):** put LAB-13's cross-list label on the FF-II Lab placements — static ff2 card + `#lab-ff` section note, webapp ff2 card + Lab hub heading — "Firefighter I gear packs, cross-listed for Firefighter II: the same gear its sheets examine." Zero content risk; makes the current state honest under the rule while ff2 content is authored.
2. **M-3 door fix:** add the Lab card to the webapp Driver/Operator page (→ `/lab#lab-do`), matching the static page. D/O's existing coverage becomes reachable from its own front door on the production surface.
3. **M-2 wiring scoping:** scope the autopsy lookup link per cert in code (inspector desks only; CFI → its own system run or Which Standard?), so the segregation holds by construction, not by the open-book flag's current values.
4. **M-4 hub tags:** pathway/family tags on the static games hub top shelf (and the app demo's game sections), following the Crossword № 1 cross-pathway label pattern.
5. **HazMat first game = PR-3 ERG Lookup Drill**, behind Eric's accuracy pass (already queued and presented). Until it passes, both HazMat desks stay EMPTY — do not backfill with borrowed firefighter or inspector content; an honest empty desk is rule-compliant, a filled-wrong one is not.
6. **FF-II Lab content:** author ff2-coded Lab material in the rank-21 content-wave family (alongside D/O + HazMat), retiring the M-1 cross-list on merit rather than label alone.
7. **Inspector differentiation (post-launch, optional):** per-level Spot subsets / Racer sets (FI-I fundamentals vs FI-II systems/administration) if FI-I and CFI are to read COVERED on game count rather than THIN.
8. **CFI re-point rides rank 23** (the 1030 re-base, first-revenue trigger) — including Which Standard?'s content set. The only interim item is the S-1 heading qualifier on `cfi.html`, foldable into item 1's copy pass.

**Bottom line:** segregation is structurally sound where it matters most — track games, end-screen pointers on the webapp, Practicals, and the library all provably serve only the student's own cert. The defects are one unlabeled intra-pathway cross-listing (FF-II Lab), one missing front door (webapp D/O), one latent wiring hazard, and one unlabeled hub shelf. Coverage is real for FF-I, FI-II, and EMT; thin for FF-II, FI-I, and CFI; Lab-only for Driver/Operator; and honestly empty for both HazMat desks pending Eric's pass on the ERG drill.

*Evidence index (this pass): `files/site/games.html` (TQ/MQ/VQ/RQ/CW/CW2/WSBANK data read in full), `files/site/lab.html` + `lab-data.js` (pathway census), `files/site/{ff1,ff2,fi1,fi2,cfi,emt,driver-operator,hazmat-*}.html`, `files/site/missdeck.js` classify() + cert-page open-book gates, `files/app/demo.html` + `data.js` (diagnostics, decks, Lab, fixes), `files/app/pricing.html`, `webapp/lib/certs.ts`, `webapp/app/cert/[slug]/page.tsx`, `webapp/app/cert/{driver-operator,hazmat-awareness,hazmat-operations}/page.tsx`, `webapp/app/lab/page.tsx`, `webapp/lib/lab-lookup.ts`, `webapp/lib/library.ts`, `webapp/components/{QuizEngine,Practicals}.tsx`, `webapp/lib/missdeck.ts` fixesFor(), LAB-13 map in `files/Interactive Training Lab - Concept Design - 2026-10-17.md`, Fresh Games round report.*
