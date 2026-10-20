# Grand Consensus Audit — RE-RUN — SME Lanes L4 (Firefighter I) · L5 (NREMT EMT) · L6 (Firefighter II)

**Auditor:** RR-L4/L5/L6 lanes · **Date:** 2026-10-18 · **Mode:** READ-ONLY on product.
**Artifact judged:** bake **c48c94f** — baked tree `~/workspace/tmp-build/views/` (visitor/member/plus/app) + shipped bank data `webapp/data/questions/{ff1,emt,ff2}.json` at HEAD c48c94f + webapp source surfaces that print for these desks (`lib/certs.ts`, `lib/products.ts`, `components/Practicals.tsx`, `lib/questions.ts` sample draw, `lib/tei.ts`).
**Method:** scripted bank/domain/key computations from shipped JSON; content-multiset fidelity diff of the FF-I original 100 and EMT original 90 against the pre–Wave 2 bank at git `17cc7c5`; sample↔bank stem/key matching (samples in `tmp-build/packdata/*.json`, baked into `views/app/diagdata.js`); count/fee/verbatim censuses over every baked page for the three desks on all three static tiers; citation spot-checks (named subsets below) re-verified against the governing facts in the on-file sources (bank masters/crosswalks in `files/sample-pack/`, `files/EMT Blueprint Verification - 2026-10-15.md`, `files/Practicals - Process Dossiers and Section Design - 2026-10-17.md`, `hidden_files/EMT Remap Report - 2026-10-17.md` incl. its Oct 18 acceptance, `hidden_files/Wave 2 Integrations - Results - 2026-10-18.md`, `hidden_files/Eric Wave 2 Accuracy Pass - Decisions - 2026-10-17.md` record as summarized in the gate record). No lane verified its own build work; step-list item 11 was executed by others this morning and is re-checked here independently (§4 below).

**Run-1 finding closure map:** L4-01/L5-01/L6-01 teasers held-unreviewed → **closed** (registry REVIEWED 36/36 under Eric's Oct 18 delegation; §4). L4-02/L5-03 stale webapp-mirror counts → **closed** (no webapp-mirror exists anywhere in the re-run bake; FF-I/EMT print 150 everywhere). L5-02 EMT sample 0/15 pediatric → **closed** (2/15 both surfaces, verified below). L5-04 "2026 update" date → **closed** (July 1, 2024 printed, static + webapp). L6-02 missing FF-II bank chip → **closed** ("50-question bank" in the ff2 hero strip, all tiers). L4-03 sample key skew → **closed** (re-drawn sample keys 4/3/4/4).

---

## L4 — SME Lane: Firefighter I

### Computed numbers
- **Live bank: 150 items** — 100 original + 50 Wave 2 (F2W). Distribution across the 13 JPR areas: A1 12 · A2 14 · A3 12 · A4 14 · A5 12 · A6 15 · A7 12 · A8 12 · A9 12 · A10 10 · A11 8 · A12 9 · A13 8 = 150.
- **Original-100 integrity (the "byte-untouched" test):** content-multiset diff vs the pre–Wave 2 bank (git `17cc7c5`) on (stem, options in order, answerIndex, explanation, citation, domain) = **100/100 originals present, 0 altered, 0 missing**. See RR-L4-01 for the one precision: item *content* is byte-identical; item *IDs* were renumbered for 92 items when the bank was re-sorted by JPR area at the fold (disclosed in the integration record as "folded into JPR areas"), and every ID consumer in scope (sample draw, diagdata, tutor chunk IDs, QOTD pool) was re-derived and re-proven post-fold — sample↔bank matching below was done by stem+key, not by assumed ID.
- **Key balance (bank):** 38/37/38/37 (A/B/C/D) — balanced. Flagged items: 0; reviewStatus verified: 150/150; citations present: 150/150.
- **Sample: exactly 15** (packdata = diagdata = baked, identical), every sample stem found in the bank with a matching key. **Proportional across all 13 JPR areas:** 11 areas × 1, Areas 2 and 6 × 2 (the two largest bank areas; ideal at n=15 is 1.2–1.5/area) — every area represented. Sample keys 4/3/4/4 (run-1 skew gone).
- **Printed counts = live counts:** "150-question bank" in the hero strip, body and JSON-LD on ff1.html (all tiers), kit-ff1.html ("150-question bank"), webapp `certs.ts` bankSize 150; the only "50-question" strings on the page are substrings of "150-question". No stale 100/440/390 count anywhere on the desk.
- **Testing-route honesty:** "Book your exam" states there is **no national FF-I exam/ticket/booking link**, certification runs through the state/academy system under IFSAC/Pro Board, "Dates, fees, and retakes are all set locally" (Kit §2 same). No invented fee, date, or retake rule anywhere on the desk.
- **FF-I Exam Room Kit:** materials list = IFSTA *Essentials of Fire Fighting*, **8th edition**, written to NFPA 1010 (2024) Ch. 6/7 (edition-accurate; the page itself warns the 7th edition teaches retired NFPA 1001 (2019)); **ISBN census = 0; book-price census = 0** ("We don't print a price" posture intact) — the only dollars on kit-ff1.html are the Kit's own $169 and the All-Access $499 cross-sell. **JPR study map prints the live per-area counts exactly, 13/13 areas** (12/14/12/14/12/15/12/12/12/10/8/9/8, sum 150).
- **Practicals (packet-layer sentence):** present and correct on static (all tiers) **and** webapp (`Practicals.tsx`): WA SFMO model accurate (≥4 stations; 59-sheet bank, form 3000-420-076; 7 mandatory + 5 random = 12 scored; per-step Pass/Fail with Stop Safety; live-fire), and both frames printed, never blurred — *"Washington's published skills packets are still keyed to NFPA 1001 (2019) — the packet above is a 1001 packet — while the certification framework now sits in NFPA 1010 (2024), where Firefighter I is Chapter 6. Both layers are real, and the Desk never blurs them."* Skill Sheets plainly IN DEVELOPMENT.
- **Flag census** on ff1/kit-ff1 pages (all tiers): ⚠️/VERIFY/DRAFT/FOR ERIC tokens = **0**.

### Citation spot-check subset (23 items — all PASS)
Classic set re-read at their shipped IDs: ff1-002 span of control 3–7, five optimal (§6.1) ✓ · ff1-013 tetrahedron = uninhibited chemical chain reaction (§6.3) ✓ · ff1-045 two-in/two-out (§6.3) ✓ · ff1-065 water hammer = closing nozzle/valve too quickly (§6.3.10) ✓ · ff1-072 friction loss ∝ square of flow (§6.3) ✓ · ff1-076 NFPA 291 light-blue = ≥1,500 gpm (§6.3) ✓ · ff1-105 Class K = saponification (§6.3) ✓ · ff1-147 P.A.S.S. at base of flames (§6.3) ✓. Wave 2 set: ff1-009 clarify with the issuing officer ✓ · ff1-011 priorities life safety → stabilization → property ✓ · ff1-023 convection ✓ · ff1-024 flash-point definition ✓ · ff1-034 Type IV heavy timber ✓ · ff1-049 SCBA HUD = air status ✓ · ff1-061 roof-ladder hooks over the ridge ✓ · ff1-062 climbing-angle field check ✓ · ff1-077 Higbee indicator ✓ · ff1-087 trench cut = defensive cut ahead of fire travel ✓ · ff1-099 secondary search slow/systematic ✓ · ff1-114 transitional attack ✓ · ff1-130 figure eight on a bight ✓ · ff1-140 ERG green pages = Table 1 isolation/protective-action distances ✓ · ff1-141 warm zone = decon corridor ✓. **The three Eric-ruled F2W flags verified shipped as ruled:** ff1-078 **1,700** cu ft steam per cu ft water (F2W-23 stands) ✓ · ff1-079 straight-stream distinction — a fog nozzle's straight stream is still a broken, hollow droplet pattern, unlike a smooth-bore solid stream (F2W-24 stands) ✓ · ff1-125 **inverted-V** cut in a roll-up door (F2W-40 stands) ✓.

### Findings
- **RR-L4-01 — S4 — RESOLVED ON EVIDENCE (not a defect; recorded so the record is exact).** The Wave 2 record's phrase "100 live byte-untouched / byte-identical after the fold" is true of item *content* (proven 100/100 above) but not of the file or the ID map: 92 originals carry new IDs after the disclosed JPR-area re-sort. No consumer in scope depends on the old ID map (all re-derived post-fold; sample verified by stem+key). *Recommended wording correction for the integration record ("content-identical; renumbered on the area fold") — a documentation precision item for the Coordinator, not a content or honesty defect in anything customer-facing: no printed surface states or implies the IDs.*

### Verdict: **PASS** — zero unresolved findings.

`L4 SME FF-I — verdict: PASS — auditor: RR-L4/L5/L6 lanes — date: 2026-10-18 — citations spot-checked: 23 named items (8 classic + 15 Wave 2 incl. the 3 Eric-ruled F2W flags at ff1-078/-079/-125), all PASS; original-100 content fidelity 100/100`

---

## L5 — SME Lane: NREMT EMT

### Computed numbers (composed 150, from shipped data)
- **Composition:** 90 Assembly A + 40 Wave 2 singles (emt-091…130) + 20 TEI (emt-131…150). Original-90 fidelity vs git `17cc7c5`: **90/90 identical by ID and by position, 0 diffs**. Single-answer key balance 33/34/32/31 — balanced. Flagged 0; verified 150/150; citations 150/150.
- **Domain bands — ALL IN BAND** (percent of composed 150; bands per `EMT Blueprint Verification - 2026-10-15.md`):

| Domain | Count | Computed | Band | ✓ |
|---|---|---|---|---|
| Scene Size-Up & Safety | 26/150 | **17.3%** | 15–19 | ✓ |
| Primary Assessment | 61/150 | **40.7%** | 39–43 | ✓ |
| Secondary Assessment | 10/150 | **6.7%** | 5–9 | ✓ |
| Patient Treatment & Transport | 35/150 | **23.3%** | 20–24 | ✓ |
| Operations | 18/150 | **12.0%** | 10–14 | ✓ |

- **Remap acceptance — VERIFIED.** The shipped bank's domain tags match the Remap Report's primary mapping, including all **6 borderline calls at their primary assignments**: Q16 rigor/lividity → emt-015 Primary Assessment ✓ · Q25 flail segment → emt-022 Primary Assessment ✓ · Q31 unprotected airway → emt-025 Primary Assessment ✓ · Q41 ectopic → emt-034 Secondary Assessment ✓ · Q43 suicidal-patient disposition → emt-035 Patient Treatment & Transport ✓ · Q50 hazmat arrival → emt-042 Scene Size-Up & Safety ✓. (Located by content; tags carry no pending state.)
- **Post-ROSC SpO₂ key — VERIFIED.** emt-014 keys "titrating oxygen to an SpO₂ of about **90–98%**" (the task's "94–98→90–98" correction), rationale citing the current AHA post-ROSC target and the harm of prolonged 100%.
- **Sample: exactly 15 + proportional on both surfaces.** Static pack + app diagnostic (identical draw): domains Scene 3 · Primary 6 · Secondary 1 · Treatment 3 · Ops 2 vs proportional ideals 2.6/6.1/1.0/3.5/1.8 — within one item everywhere; keys 4/4/4/3. **Pediatric representation now 2/15 — emt-006 (3-year-old croup) + emt-049 (restrained 4-year-old rollover)** — run-1 finding L5-02 (0/15) closed. Webapp sample (`sampleFor`, single-only guard + pediatric floor in `lib/questions.ts`): **2/15 pediatric — emt-080 + emt-006**, confirmed against the regenerated webapp sample-report run record of 2026-10-18.
- **TEI items (emt-131…150) — all 20 keys verified from shipped data against the approval record** (`Wave 2 Integrations` §2 table, which reproduces the Eric-passed keys), not assumed. Wave 1 pilots emt-131…140: 10/10 match (orders 2→6→3→5→1→4 · 2→4→3→1→5 · 2→3→5→4→1 · 2→3→1→4; multis {B,C,D} · {A,C,D,E,F} · {B,C,D,F} · {B,C,D,E} · {B,C,E,F} ×2). **Wave 2 TEI emt-141…150: 10/10 match** — ordering **emt-142 = 2→1→3→4→5** (W2-14) ✓ · **emt-146 = 3→2→5→4→1** (W2-33) ✓ · **emt-149 = 2→3→4→5→1** (W2-45) ✓ · emt-143 = 2→3→5→1→4 (the fourth W2 order, per the record) ✓; multi-select **emt-141 {B,C,E}** (W2-05) ✓ · **emt-144 {A,B,D,E}** (W2-16) ✓ · **emt-145 {A,B,C,D,E}** (W2-30) ✓ · **emt-147 {A,C,D,E}** (W2-34) ✓ · **emt-148 {B,C,D,F}** (W2-35) ✓ · **emt-150 {A,B,D,E}** (W2-46) ✓. Scoring is **all-or-nothing** per item (`lib/tei.ts` scoring rule; types.ts same) ✓. Content spot-read: emt-150's excluded distractor (partner signing the refusal for the patient) is correctly outside the keyed set; emt-145 SAMPLE set and emt-147 stroke set are clinically correct.
- **Fee census:** the **only EMT exam fee printed on any baked surface is $104** (cert page "The EMT application fee is $104, charged for each attempt"; voucher copy; products; index). The superseded $82 figure appears nowhere as an EMT fee (the $82 on products.html is the FI Guides Bundle price). CAT facts (70–120, 95% confidence, testing center) match the blueprint verification.
- **Break-even line — VERBATIM** on all three static tiers: *"The subscription math: Pocket Prep premium runs $15.99 a month, every month. The EMT Guide is $59 once — it breaks even in about 3.7 months, and it's yours permanently. No monthly bill, ever."*
- **Voucher Bundle per D2:** $229 / list $262 everywhere (59 + 99 + 104 = 262 ✓; "saves you $33" ✓). **Refund carve-out verbatim** in the baked buy data and in webapp `products.ts`, identical text: unrevealed + never accessed → standard policy in full; once revealed → **$104 voucher portion non-refundable**; **the remaining $125** follows the standard policy (full refund within 14 days if never accessed). Cert page carries the ruled short form. **LS variant inactive:** `products.ts` records the variant "is still created inactive at the sitting and activates only when the store goes live," and the baked buy page presents the launch posture ("Checkout opens the day the store launches") — nothing presents the bundle as live-checkoutable in test mode.
- **Printed counts:** "150-question bank" = live 150 on all tiers + `certs.ts` bankSize 150; no stale 90-count on the desk.
- **Practicals attribution date — VERIFIED (run-1 L5-04 closed):** static (all tiers) and webapp print *"…that did not change when, on **July 1, 2024**, the Registry moved the AEMT and Paramedic levels to its portfolio model and retired their national psychomotor exams…"* — matching the verified dossier (§1.3). No "2026 update" attribution remains. No single national EMT skills exam is correctly stated; Skill Sheets plainly IN DEVELOPMENT.

### Citation spot-check subset (19 items — all PASS)
emt-003 adult suction limit 15 s ✓ · emt-005 rescue breathing every 6 s (AHA) ✓ · emt-011 CPR 100–120/min, 2–2.4 in ✓ · emt-014 post-ROSC SpO₂ 90–98% ✓ · emt-019 two-rescuer child CPR 15:2 ✓ · emt-023 rule of nines 18 + 9 = **27%** ✓ · emt-030 exertional heat stroke: rapid whole-body cooling first ✓ · emt-039 START apneic after airway opening = black/expectant ✓ · emt-057 4-month-old RR 56 = normal infant range ✓ · emt-064 normal adult vitals set ✓ · emt-080 infant FBAO 5 back blows / 5 chest thrusts ✓ · emt-089 child abuse: objective documentation + mandated report ✓ · emt-100 epiglottitis: keep upright/calm with parent, O₂ as tolerated, rapid transport (W2 single) ✓ · emt-108 fever ≥100.4 °F under ~3 months = prompt transport (W2 single) ✓ · emt-116 Pediatric Assessment Triangle = appearance / work of breathing / circulation to skin (W2 single) ✓ · emt-127 child in own secured restraint for transport (W2 single) ✓ · TEI content: emt-141/-145/-150 keyed sets clinically correct (see TEI paragraph) ✓.

### Findings
- None. Zero unresolved findings.

### Verdict: **PASS**

`L5 SME EMT — verdict: PASS — auditor: RR-L4/L5/L6 lanes — date: 2026-10-18 — band check: Scene 17.3% (15–19 ✓) · Primary 40.7% (39–43 ✓) · Secondary 6.7% (5–9 ✓) · Treatment 23.3% (20–24 ✓) · Ops 12.0% (10–14 ✓) — all five domains in band, computed from the shipped 150-item bank; TEI keys 20/20 vs the Eric-passed record`

---

## L6 — SME Lane: Firefighter II

### Computed numbers
- **Live bank: 50 items, unchanged** — exactly even across the 10 NFPA 1010 Ch. 7 areas: **5 per area × 10**. Key balance **13/12/13/12** — balanced. Flagged 0; verified 50/50; citations 50/50.
- **Sample: exactly 15**, subset of the bank with matching keys (ff2-001, -003, -006, -008, -011, -013, -016, -018, -021, -023, -026, -031, -036, -041, -046). **Proportional:** 5 areas × 2, 5 areas × 1 against the uniform 5-per-area bank (ideal 1.5/area at n=15) — every area represented. Sample keys 5/3/3/4.
- **Printed counts = live:** the **"50-question bank" chip is PRESENT** in the ff2 hero strip on all tiers (run-1 S4 L6-02 closed) and the body/Exam System copy agrees; webapp `certs.ts` bankSize 50; webapp sampleNote ("15 free questions drawn from the 50-question Firefighter II bank") correct.
- **Testing-route honesty:** "Book your exam" states there is **no national booking link/exam**, certification runs through the state/academy system under IFSAC/Pro Board accreditation to NFPA 1010 Chapter 7, "Test dates, fees, and retake rules are set locally." **No national exam and no fee invented** — the only dollars on the desk are Desk product prices.
- **Practicals (packet-layer sentence):** present and correct on static (all tiers) **and** webapp: WA SFMO model accurate (4 stations; 19-sheet bank, form 3000-420-077; 2 mandatory + 5 random = 7 scored; per-step Pass/Fail with Stop Safety; live-fire), and both frames printed, never blurred — packets keyed to **NFPA 1001 (2019)**, certification framework in **NFPA 1010 (2024), Firefighter II = Chapter 7**, closing "Both layers are real, and the Desk never blurs them." Skill Sheets plainly IN DEVELOPMENT.
- **Flag census** on ff2 pages (all tiers): **0**.

### Citation spot-check subset (12 items — all PASS)
ff2-003 priorities life safety → stabilization → property (§7.3) ✓ · ff2-006 straight stream spreads burning gasoline (§7.3) ✓ · ff2-009 LPG vapor-space cooling from a protected/unmanned position (§7.3) ✓ · ff2-011 3% foam = 3 gal + 97 gal per 100 (NFPA 11; §7.3) ✓ · ff2-013 thin foam = eductor/nozzle mismatch or excess back pressure (§7.3) ✓ · ff2-018 hybrid orange cabling = high-voltage, do not cut (Ch. 7) ✓ · ff2-026 preserve suspected origin, limit overhaul (Ch. 7) ✓ · ff2-031 hose service testing at least annually + before first service + after repairs — **NFPA 1930** (consolidation corroborated on file) ✓ · ff2-041 friction loss ×4 when flow doubles (Ch. 7) ✓ · ff2-042 standard fog nozzle 100 psi (Ch. 7) ✓ · ff2-043 elevation ≈ 5 psi/floor, ~25 psi for five floors (Ch. 7) ✓ · ff2-049 media at fatal fire: decline to speculate, refer to IC/PIO (Ch. 7) ✓. (Bank is byte-stable since run 1, where the shipped↔master fidelity diff was 50/50 zero-diff; keys re-read and re-verified here.)

### Findings
- None. Zero unresolved findings.

### Verdict: **PASS**

`L6 SME FF-II — verdict: PASS — auditor: RR-L4/L5/L6 lanes — date: 2026-10-18 — citations spot-checked: 12 named items (ff2-003, -006, -009, -011, -013, -018, -026, -031, -041, -042, -043, -049), all PASS; key balance 13/12/13/12; "50-question bank" chip verified present`

---

## §4 — STEP-LIST ITEM 11 RE-CHECK (teasers) — stated separately

*This lane did NOT execute this morning's teaser pass; the pass was executed by the Recommendations Execution lane under Eric's Oct 18 delegation. What follows is an independent re-check of its claims against the shipped artifacts and the governing sources.*

- **Registration state — VERIFIED.** `tmp-build/teaser_registry.json`: status **REVIEWED** ("SME accuracy pass completed Oct 18, 2026 under Eric's delegation…"), count 36, and **36/36 items carry reviewStatus "reviewed", disposition "pass", reviewer + reviewDate 2026-10-18**. `tmp-build/teaser_review.json` concurs (36/36 pass, pass authority/method recorded). `gate_record.json` teasers block: **reviewStatus "reviewed"**, basis stating 36 pass / 0 corrected / 0 held, citations 19/36, "Display state matches review state. Eric's item-level reversal stays open." The set remains outside every bank, the QOTD pool, and the tutor corpus.
- **Display state matches review state — VERIFIED for my 18.** All 18 FF-I/EMT/FF-II teaser stems are present in the baked cert-page source on **all three tiers (18/18 × 3)** — i.e., exactly the reviewed set is displayed, no held item is shown and no reviewed item is missing. (Run-1's defect — held-unreviewed items displayed with full authority — no longer exists: the displayed items are now the reviewed ones.)
- **Independent spot-check — I re-verified ALL 18 of my desks' teasers (stem, key, rationale) against the governing sources myself; 18/18 PASS.** FF-I: ff1-01 coordinated ventilation/flow path ✓ · ff1-02 low-air alarm → notify and exit together, crew intact ✓ · ff1-03 24-ft ladder base ≈ 6 ft = ¼ working length, ~75° ✓ (consistent with the bank's own ladder items) · ff1-04 primary search = rapid, most-likely areas ✓ · ff1-05 dark turbulent pressurized smoke = ventilation-limited fire ✓ · ff1-06 size-up report = building/occupancy, conditions, actions, command/needs ✓. FF-II: ff2-01 foam plunged into fuel breaks the blanket ✓ · ff2-02 undeployed airbag treated as live, stay out of the deployment path ✓ · ff2-03 storage above sprinkler design height → record in pre-plan + route to officer/prevention ✓ · ff2-04 acting-officer first report = conditions, actions, command, accountability ✓ · ff2-05 friction loss rises with the square of flow ✓ · ff2-06 preserve scene / limit overhaul in the origin area ✓ (concurs with bank ff2-026). EMT: emt-01 inadequate breathing → open airway + BVM ✓ · emt-02 nitro held at BP 84/52 ✓ · emt-03 epiglottitis → calm/upright, nothing in the mouth ✓ · emt-04 aspirin + position of comfort + prompt transport, nitro withheld at systolic 88 ✓ · emt-05 hyperventilation raises intrathoracic pressure, cuts venous return ✓ · emt-06 CAT ends at 95% confidence, 70–120 questions ✓.
- **Citation census — VERIFIED.** Registry-wide: **19/36 cited**, exactly as claimed (CFI 6/6 · FI-I 6/6 · FI-II 6/6 · EMT 1/6). My 18: **1/18 cited** (teaser-emt-06, "NREMT — cognitive (CAT) exam rules"); the other 17 carry citation **null by the recorded house convention** — they are IFSTA-doctrine/practice items whose sources are recorded in the registry's review method rather than dressed as code cites. Census matches the gate record's "19/36 (7 completed)" arithmetic: the 7 completed = fi2-02…06, fi1-04, emt-06; the 12 affirmed = the remaining CFI/FI-I/FI-II citations.
- **Item-11 verdict for L4/L5/L6 scope: CONFIRMED** — registration state, display state, and citation census in the shipped artifacts all match the registry/gate-record claims, and my independent accuracy check of the 18 in-scope teasers passes 18/18. No RR-L4/L5/L6 teaser finding.

---

## Lane summary (re-run, bake c48c94f)

| Lane | Bank | Sample | Spot-checks | Findings | Verdict |
|---|---|---|---|---|---|
| L4 FF-I | 150 live (100 original content-identical + 50 F2W), fidelity 100/100 | 15, all 13 JPR areas, keys 4/3/4/4 | 23/23 PASS incl. 3 ruled F2W flags | RR-L4-01 S4, resolved on evidence (ID renumber precision) | **PASS** |
| L5 EMT | 150 live (90 identical + 40 W2 + 20 TEI), all 5 bands in | 15, proportional, **2/15 pediatric both surfaces** | 19/19 PASS incl. SpO₂ key; TEI keys 20/20 | none | **PASS** |
| L6 FF-II | 50 live, 5×10 even, keys 13/12/13/12 | 15, proportional | 12/12 PASS | none | **PASS** |
| Step-11 (my 18) | registry REVIEWED 36/36 | display = review state, 18/18 × 3 tiers | **18/18 PASS** (independent) | citations 19/36 overall, 1/18 mine — as claimed | **CONFIRMED** |

No wrong keys, no invented fees, no stale or false counts, and no §1.6 honesty defect found on any surface in these lanes' scope on bake c48c94f. Every run-1 finding in scope (L4-01/02/03, L5-01/02/03/04, L6-01/02) is verified closed on the baked artifacts.
