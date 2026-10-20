# LANE 9 — PHYSICIAN-LEVEL CLINICAL REVIEW OF THE EMT DESK — FORENSIC SWEEP

> **EVIDENCE LABEL — READ FIRST:** This is an **EXPERT-REVIEW SIMULATION conducted by an AI reviewer** against AHA / NREMT / NHTSA sources. It is **NOT a review by a named real physician**, it is **NOT a credentialed medical-director sign-off**, and it is **NOT medical advice for any individual patient or reader**. It is an audit artifact for the Desk's internal accuracy pipeline. The coordinator consolidates; Eric's reserved accuracy pass remains the governing gate for every bank key and every Eric-gated item named below.
>
> **Audit only.** No fixes were made, no commits, no deploys, nothing in the product tree was edited by this lane. Pack MASTER files were not opened. Scratch work lived in `/tmp/lane9/`.

**Repo:** `~/workspace/goals/side-business-red-tag-prep-exam-products`
**HEAD actually audited:** `6c989248e35ccf37f532f4beb4294b2e86b6586f` — ⚠️ the tasking memo named HEAD `95a486d`; the tree on disk was at `6c98924`. All findings below are against the tree as found. The coordinator should confirm the intended HEAD before consolidating.
**Live surface named in tasking:** https://the-prevention-desk.vercel.app (printed copy was audited from the repo's three surfaces — `files/site`, `files/app`, `webapp` — which are the sources of the live build; this lane does not operate a live browser).
**Date of sweep:** 2026-10-19.

**Yardstick applied:** NREMT EMT Test Plan (2025) + National EMS Education Standards; NHTSA National EMS Scope of Practice Model (2019, incl. Change Notices 1.0/2.0); AHA Guidelines for CPR & ECC (2025); 2025 ACC/AHA/ACEP/NAEMSP/SCAI Guideline for the Management of ACS. Standing ruled keys honored and **not** re-flagged: **emt-014** (post-ROSC SpO₂ 90–98%, AHA 2025 — Eric-ruled) and **emt-062** (adult FBAO = alternating cycles of 5 back blows + 5 abdominal thrusts — Eric-ruled Oct 19, 2026). Standing verified exceptions honored and **not** flagged: **emt-118** (22 kg child, junior auto-injector band 15–30 kg — AHA-stated) and **aspirin 162–325 mg** (standards-stated, emt-010).

---

## COUNTS BY SEVERITY

| Severity | Count |
|---|---|
| **S1** — wrong key / teaching that could train a harmful or wrong action | **0** |
| **S2** — wrong rationale/stem fact, outdated guidance, or false designed teaching claim (key not affected, or key-touch quarantined to Eric-gate) | **3** |
| **S3** — imprecision that is safe but blurs a tested distinction or a number | **5** |
| **S4** — nit | **2** |
| **Total findings** | **10** |

**Headline:** No wrong keys were found in 150 items. This bank's keys are, item for item, the answers a current NREMT-keyed, AHA-2025-aligned examiner would key. The defects live in stems, rationales, one designed-but-unbuilt game claim, and one printed pocket tip — not in the answer keys. Details below.

---

## TWO-FIND DISCIPLINE — THE DESK OVERALL

**(a) THE TOP THING — the clinically strongest element:** The bank's **scope discipline and its refusal patterns**. Repeatedly, the keyed answer is not merely the right intervention but the right *EMT-level* intervention, with the ALS action present in the options and explicitly rejected in the rationale: needle decompression is named "a paramedic skill" and excluded (emt-139), drawing a fractional epinephrine dose from a vial is excluded as "outside EMT scope" (emt-118), EMTs "never administer insulin" is stated twice (emt-024, emt-083), field blood-pressure reduction in stroke is excluded (emt-147), and aspirin in stroke is withheld pending hospital imaging (emt-147). Layered on that, the rationales teach *sequencing under physiology* — ventilation before naloxone (emt-029), catastrophic bleeding before spinal packaging (emt-112), cooling urgency in exertional heat stroke (emt-030), last-known-well as the stroke clock (emt-026, emt-067, emt-147). That is physician-level editorial judgment in an EMT product: the desk teaches what *not* to do, and whose job it is, as carefully as what to do.

**(b) THE WHY-IS-THIS-HERE ITEM:** **emt-028's stem** — *"The patient in the previous scenario has stopped convulsing."* There is no previous seizure scenario: the preceding item (emt-027) is a pediatric anaphylaxis item, and in any shuffled/sampled delivery (the Desk's own sample pack, sims, and Due-cards all reorder items) "the previous scenario" points at whatever the learner happened to see last. A stem that depends on bank order does not belong in a bank whose own products shuffle it. (Finding L9-02.) If the question means "is there clinical content that doesn't belong on the desk at all" — beyond emt-028's orphaned stem, **none**: no ALS teaching dressed as EMT scope, no dosing outside the national model, and no clinical numbers were found on the calculators page at all (all three calculators are fire-code tools).

---

## FINDINGS

### S2

**L9-01 — S2 (outdated guidance in rationale; key-touch quarantined → ERIC-GATE) — emt-059**
Quoted key: *"A nasal cannula at 2–4 L/min, titrated to her response and SpO₂"* for a chest-discomfort patient, RR 18, speaking full sentences, **SpO₂ 92% on room air**. Quoted rationale: *"Withholding oxygen at 92% with symptoms (C) undertreats her."*
Correct fact: The **2025 ACC/AHA/ACEP/NAEMSP/SCAI ACS Guideline** recommends supplemental oxygen in ACS only for confirmed hypoxia (**SpO₂ < 90%**, Class 1) and states routine administration at **SpO₂ ≥ 90% is not recommended (Class 3: No Benefit)**. The item's own citation claims "AHA Guidelines (2025) — ACS guidance," so by its cited source the rationale's "undertreats" claim is superseded guidance: the pre-2025 habit of oxygen-for-every-chest-complaint is exactly what the 2025 guideline retired. The key itself (low-flow, titrated) is low-harm and remains defensible under many local protocols, so this is graded S2, not S1 — but note it sits in open tension with the desk's own emt-121, which correctly keys *no* oxygen for a stroke patient at 97% and teaches "oxygen is a drug with a dose."
One-line cure: **ERIC-GATE** (any cure touches the key/rationale pair — see Eric-gate list EG-1). No cure proposed silently.

**L9-02 — S2 (broken stem — orphaned cross-reference; key unaffected) — emt-028**
Quoted stem: *"The patient in the previous scenario has stopped convulsing. He is now drowsy, confused, and complains of a headache; he does not remember the event. This phase is called:"* — keyed correctly to *"The postictal phase."*
Correct fact: The clinical teaching (postictal = drowsiness, confusion, headache, amnesia after a generalized seizure) is accurate per the National EMS Education Standards. The defect is structural-clinical: no seizure scenario precedes this item in the bank (emt-027 is anaphylaxis), and the Desk's delivery surfaces shuffle items, so the stem's premise is false in most deliveries and can actively mislead a learner into hunting for a scenario that doesn't exist.
One-line proposed cure: Rewrite the stem to carry its own one-line seizure vignette (no key change; not Eric-gated, since neither the key nor a teaching claim changes — but route through the normal accuracy pass like any bank edit).

**L9-03 — S2 (false completeness claim in DESIGNED, unbuilt teaching content) — FG-23 The Med Kit, as designed**
Source: `hidden_files/EMT Teaching Games Batch - Digestion - 2026-10-18.md` §3, FG-23: the five-drug set (aspirin · epinephrine auto-injector · oxygen · oral glucose · nitroglycerin) is described as *"the whole EMT-administered/assisted universe at this scope — a game that can honestly say 'this is all of them.'"*
Correct fact: That completeness claim is false against the **NHTSA National EMS Scope of Practice Model (2019)** medical-director-approved medication list for EMT, which also includes **naloxone** (intranasal and opioid-antagonist auto-injector) and **inhaled beta-agonist/bronchodilator assist** (the patient's own inhaler), among others. The Desk's own bank proves the point: emt-029 and emt-074 teach naloxone as an EMT protocol medication. A Med Kit that prints "this is all of them" while omitting a drug the bank itself tests would teach a scope boundary that is wrong in the narrowing direction.
Status note: FG-23 is **designed, not built**; its full drug table is Eric-pass-gated and was **not** audited as printed content (per tasking). This finding judges only the designed framing claim quoted above.
One-line cure: **ERIC-GATE** (FG-23's content surface is Eric's reserved pass — see EG-3). No cure proposed silently.

### S3

**L9-04 — S3 (imprecise stem element blurring a tested distinction) — emt-006**
Quoted stem: a 3-year-old with *"a barky, seal-like cough and high-pitched inspiratory stridor… clinging to her mother and **drooling slightly**. Fever is low-grade."* Keyed to calm/parent-held/oxygen-as-tolerated/transport, rationale naming **croup**.
Correct fact: The keyed management is correct and safe for both candidate diagnoses. The imprecision: **drooling is a hallmark of epiglottitis, not of croup** (classic croup = barky cough, stridor, low-grade fever, *no* drooling; classic epiglottitis = high fever, toxic appearance, drooling, tripod, *no* bark) — National EMS Education Standards, pediatric airway emergencies. The desk itself teaches exactly this distinction in emt-100 (epiglottitis: drooling, muffled voice, incomplete immunizations). Including "drooling slightly" in a croup stem trains learners to discount the single sign that separates the two.
One-line proposed cure: Delete "and drooling slightly" from the stem (key, options, and rationale unchanged).

**L9-05 — S3 (imprecision — no oxygen-titration target stated for a COPD patient) — emt-001**
Quoted key: *"Apply oxygen by nonrebreather mask at 15 L/min"* for a COPD patient, SpO₂ 88% on room air, in respiratory distress; rationale: *"The move is high-concentration oxygen and transport."*
Correct fact: The key is the standard NREMT answer for a hypoxic patient in respiratory distress and is **not** graded an error. The imprecision is the rationale's silence on titration: in acute COPD exacerbation, guideline practice is controlled oxygen titrated to a target saturation (commonly **88–92%**, BTS/NICE-lineage guidance reflected in current EMS teaching) rather than open-ended high-concentration oxygen, because hyperoxia can worsen hypercapnia in chronic retainers. A learner who takes "high-concentration oxygen" as the whole lesson for every COPD patient has a gap the rationale could close in one clause.
One-line proposed cure: Add a titration clause to the rationale (e.g., titrate to protocol target once applied, COPD patients included) — rationale-only, key unchanged.

**L9-06 — S3 (imprecise printed pocket tip — fuzzy threshold that drifts from the bank) — printed EMT tip, site cert page + app library**
Quoted (identical on `files/site/emt.html` and `files/app/library.html`): *"Chest pain with a systolic under ~90–100? Hold the nitro, transport promptly, and consult medical control. Aspirin is the time-critical move; nitro with a low BP makes it worse."*
Correct fact: The teaching direction is right, but "~90–100" is not a threshold any protocol states, and it sits awkwardly against the bank's own teaching: emt-066 keys withholding nitro at SBP 96 under a protocol floor of **110**, and emt-114 treats SBP 92 as instability. A pocket tip is the copy a learner memorizes verbatim; a tilde-range invites them to assist nitro at 95 in a system whose floor is higher.
One-line cure: **ERIC-GATE-lite / print-copy gate** — any rewording changes a printed teaching claim, so it is listed in the Eric-gate list (EG-5) rather than proposed as a silent fix. Coordinator note: the safe generic form is "below your protocol's floor."

**L9-07 — S3 (design-stage risk — discredited field heuristic carried in a design) — FG-24 Find the Pulse, as designed**
Source: same Digestion §3, FG-24: an *"estimation layer — 'if you can feel it here, pressure is at least…' — taught as the field heuristic it is, labeled as such for Eric's pass."*
Correct fact: The palpable-pulse → minimum-systolic heuristic (radial ≈ 80, femoral ≈ 70, carotid ≈ 60 mmHg) was removed from ATLS teaching because it performs poorly: Deakin & Low (BMJ, 2000) showed palpable pulses substantially **overestimate** systolic pressure and correlate weakly with measured values. Labeling it "a heuristic" does not repair a heuristic that points the wrong way in a shocked patient — the exact patient FG-22's design elsewhere teaches learners not to be reassured by.
Status note: Designed, not built, not printed; the design itself flags it for Eric's pass.
One-line cure: **ERIC-GATE** (EG-4) — drop or invert the layer at Eric's pass; do not let it reach print as a reassurance tool.

**L9-08 — S3 (coverage gap — no EMT clinical glossary exists to audit) — Glossary, all surfaces**
The printed glossary (`files/site/glossary.html`, mirrored in the app pattern) contains **zero EMT clinical terms** — every entry is fire-code/inspector vocabulary (Occupant Load, Means of Egress, AHJ, ITM…). The Desk's own Digestion §1 confirms: *"current term set is Desk-wide/inspector-weighted — no EMT clinical term set, no game."* FG-21 Word Parts is designed to fill this and is unbuilt. So for tasking item (2): there are no clinically wrong EMT glossary definitions in print — because there are no EMT glossary definitions in print. The EMT desk is the only clinical desk on the site whose learners get no term support, while the cert page tells them the tutor "teaches only from the Desk's own questions, guides, and glossary."
One-line proposed cure: None proposed (build sequencing is a product decision, already queued as FG-21); recorded so the coordinator does not mistake "no glossary findings" for "glossary reviewed and complete."

### S4

**L9-09 — S4 (nit — rationale overstatement) — emt-059 rationale, second clause**
Independent of L9-01's threshold point: the rationale's framing that option B (nonrebreather) is wrong chiefly because the patient lacks "significant hypoxemia and distress" is fine, but the item never states a target saturation, leaving "titrated to her response and SpO₂" without the number the rest of the bank (emt-014: 90–98%) teaches. Nit only; subsumed if EG-1 is cured.

**L9-10 — S4 (nit — TEI explanation letter-references don't map to displayed options) — emt-131, emt-135, emt-137, emt-142, emt-143, emt-146, emt-149 (order-type items)**
Several order-item rationales argue against "Option C" / "Option A" as though options were rival sequences, when the displayed options are individual steps to be ordered (e.g., emt-131: *"Option C checks the airway before knowing whether the patient is even responsive"*). No clinical fact is wrong; the explanation's referents are. Learner-facing confusion only.
One-line proposed cure: Re-voice those rationale sentences to name the step instead of the letter, in the next routine bank copy pass.

---

## WHAT WAS CHECKED AND PASSED (clinical substance, by area)

**Bank — all 150 items read in full** (stems, all options, keys / `answerIndices` / `correctOrder`, rationales, citations): 130 single-answer, 12 multi-select, 8 ordering. Spot-verified highlights, all correct against AHA 2025 / National EMS Education Standards:

- **CPR/AED:** adult rate/depth 100–120, 2–2.4 in (emt-011); adult pads on a child when pediatric pads unavailable, anterior-posterior placement, never modify pads (emt-012); immediate compressions post-shock (emt-018); two-rescuer child 15:2 vs single-rescuer 30:2 (emt-019, emt-061); compressor rotation ~2 min, <10 s pause (emt-110); ≤10 s simultaneous pulse/breathing check, agonal gasps ≠ breathing (emt-050, emt-137); newborn PPV before compressions, compressions reserved for HR <60 despite effective ventilations (emt-111).
- **Airway/ventilation:** suction limits adult 15 s / child 10 s / infant 5 s (emt-003); OPA sizing corner-of-mouth→earlobe (emt-007); NPA contraindicated with suspected basilar skull fracture (emt-004); NPA correct with intact gag (emt-060); BVM for inadequate ventilation over NRB (emt-008, emt-101, emt-132); adult rescue breathing 1 per 6 s with a pulse (emt-005); jaw thrust first with suspected c-spine, with the honest caveat that airway wins if jaw thrust fails (emt-056).
- **FBAO:** emt-062 and emt-143 consistent with the Eric-ruled 2025 sequence; infant = 5 back blows + 5 chest thrusts, no abdominal thrusts (emt-080); partial obstruction with effective cough = encourage, don't intervene (emt-105).
- **Medications (EMT scope, contraindications stated correctly):** aspirin 162–325 mg chewed for ACS (emt-010, verified exception); aspirin withheld for active GI bleeding, medical control consulted (emt-119); nitro withheld for PDE5-inhibitor use with correct windows (sildenafil/vardenafil 24 h, tadalafil 48 h) in emt-013 and consistently re-tested in emt-120; nitro withheld below a protocol SBP floor, "no half dose" stated (emt-066); second epinephrine dose at ~5–15 min for persistent anaphylaxis (emt-065); junior auto-injector 0.15 mg at 22 kg (emt-118, verified exception); oral glucose only with intact swallow, nothing by mouth when unresponsive (emt-024, emt-025); the six-rights multi-select including expiration check (emt-133). Local-protocol-governs pattern **holds where it matters**: emt-010 "(per protocol)", emt-013 "with local protocol governing", emt-017 CPAP "if your protocol allows", emt-065 "per protocol/medical direction", emt-114 "(Intercept and destination specifics ride on local protocol…)", emt-118 "with medical control's direction per protocol", and the printed cert page carries "In the field, always follow your local protocols — this page is exam prep, not medical direction."
- **Pediatric vs adult distinctions — exact throughout:** infant RR 30–60 normal (emt-057); 6-year-old vitals normal at HR 102 / RR 22 (emt-082); compensated shock with preserved BP in a 7-year-old, hypotension named a late finding (emt-021); 3-year-old SBP 68 correctly hypotensive (threshold ≈ 70 + 2×age) in emt-144; brachial pulse check in infants (emt-102); febrile infant <3 months at ≥100.4 °F = transport (emt-108); PAT components correct (emt-116); pediatric dehydration signs (emt-086).
- **Trauma/shock:** tourniquet 2–3 in above wound, time noted (emt-020); junctional packing (emt-058); XABC sequencing (emt-112); rule of nines 18 + 9 = 27% (emt-023); tension pneumothorax picture vs tamponade vs hemothorax discriminated correctly (emt-106); vented chest seal + tension watch, needle decompression correctly fenced as ALS (emt-139); traction splint's classic indication and exclusions (emt-087); impaled object stabilized, narrow exceptions named (emt-122).
- **Medical/neuro/OB/environmental:** GCS 2+2+4 = 8 (emt-103); status epilepticus ≥5 min (emt-115); last-known-well discipline (emt-026/067/147); DKA vs hypoglycemia pictures both directions (emt-024/083); heat stroke = immediate aggressive cooling, immersion gold standard, antipyretics explicitly wrong (emt-030); heat exhaustion care correctly *not* immersion (emt-084); frostbite warm-water rewarming, no rubbing, refreeze caveat (emt-085); hypothermia gentle handling + CPR not withheld (emt-031, emt-125); prolapsed cord = lift presenting part, hips elevated, rapid transport (emt-033); boggy fundus = massage + nursing + transport (emt-124); ruptured ectopic picture (emt-034); alkaline eye = ~20 min continuous irrigation, never neutralize (emt-123); snakebite = immobilize, no tourniquet/suction/ice (emt-126); lightning victim carries no charge (emt-098).
- **Scope fence — no breaches found.** No item teaches advanced airways, IV medication administration, or manual rhythm interpretation as EMT work. The single ALS-adjacent capability printed, CPAP (emt-017), is a recognized EMT skill in the national model where adopted and is protocol-hedged in the item.

**Glossary (tasking item 2):** See L9-08 — no EMT clinical definitions exist in print to be wrong; the fire-code definitions present were read and none makes a clinical claim.

**Games' teaching content (tasking item 3):** FG-21 Word Parts, FG-22 Take the Vitals, FG-23 Med Kit exist **as designs only** (Digestion, 2026-10-18) — nothing is built or printed, and FG-23's drug table is Eric-gated and was not opened/judged beyond its designed framing (L9-03, L9-07 arise from that design doc). As designed: FG-21's root set (hypo-/hyper-, tachy-/brady-, -pnea, -cardia, dys-/a-/eu-, -emia, -oxia, peri-/endo-) is clinically sound; FG-22's teaching heart — the compensated-shock patient whose BP reads "fine" — is the right lesson and matches bank teaching (emt-021/078); FG-23's five named drugs are all genuinely EMT-scope, with contraindication-as-the-game the right spine (incompleteness is L9-03, not the drug choices). The one EMT game-family content actually **printed** in the Lab, **The Oxygen Path** gate circuit (`webapp/lib/lab-data.ts`), was read gate by gate: cylinder → valve → regulator → flowmeter → tubing → device → airway → trachea → bronchi → alveoli, including "read the flowmeter at the center of the ball," tracheal C-rings open posteriorly, and right-main-bronchus wider/straighter — all accurate. **Patient Call** draws its questions from the bank and inherits the bank verdict.

**Calculators / pocket copy (tasking item 4):** The calculators page carries three tools — occupant load, extinguisher sizing, sprinkler coverage — all fire-code, **zero clinical numbers, zero dosing**. The only pocket-style clinical copy on the desk is the free nitro tip (L9-06). The designed EMT Assessment Pocket Guide (Brand-Wide Expansion Research, 2026-10-19) carries a binding SME condition — *no drug doses in pocket form* — which this lane endorses as clinically correct restraint.

**Printed desk copy (tasking item 5):** `files/site/emt.html` read in full; webapp cert page (`webapp/lib/certs.ts` + `app/cert/[slug]`) and app surfaces carry the same copy family. Every clinical claim in it traces to a bank item audited above (sample autopsy reproduces emt-010/016/036/049/091/119 verbatim and faithfully). Non-clinical exam facts ($104 fee, 70–120 adaptive questions, 90-day ATT, July 1, 2024 psychomotor-portfolio change at AEMT/Paramedic levels) match the Currency Register's verified rows. One non-clinical claim was noted but is **outside this lane's yardstick** and is passed to the coordinator without a severity: "graded all-or-nothing, the way the real exam grades them" (TEI scoring) — worth a registry-source check by the exam-facts lane, not a clinical finding.

**Tutor corpus:** `webapp/data/tutor/corpus.json` contains exactly **150 EMT question chunks (q:emt-001…q:emt-150)**, each a faithful mirror of its bank item (stem + keyed answer + rationale + citation, with a `bankHash`). No independent clinical text, no drift from the bank: every bank finding above propagates to the corpus automatically, and no corpus-only finding exists. (One apparent stem mismatch at emt-115 during automated diffing was an apostrophe-encoding artifact; verified identical on manual read.)

---

## ERIC-GATE LIST — cures/tips that would change a key or a printed teaching claim (never blended into corrections)

| # | Item | What is gated |
|---|---|---|
| **EG-1** | emt-059 (L9-01, L9-09) | Any change to the oxygen-for-chest-discomfort key or its "undertreats" rationale. The tension is with the item's own cited source (2025 ACS Guideline: O₂ only <90%). Eric rules whether the desk keys to the 2025 guideline line or keeps the titrated-low-flow key with a rewritten rationale. |
| **EG-2** | emt-001 (L9-05) | Only if Eric prefers the stronger cure (re-keying toward a COPD target range) over this lane's proposed rationale-only clause. Rationale-only version is *not* gated; a key change is. |
| **EG-3** | FG-23 Med Kit (L9-03) | The drug-table surface is Eric's reserved pass in full. The completeness framing ("this is all of them") and whether naloxone + inhaler-assist join the deck are his call at that pass. |
| **EG-4** | FG-24 pulse-pressure heuristic (L9-07) | Design already routes this wording to Eric's pass. Lane recommendation recorded for that pass: remove the estimation layer rather than label it. |
| **EG-5** | Printed nitro pocket tip (L9-06) | Rewording a printed teaching claim on two surfaces (site cert page + app library). |

Non-gated proposed cures in this report: L9-02 (stem self-containment, key untouched), L9-04 (stem word deletion, key untouched), L9-10 (rationale re-voicing). All still route through the normal find → fix → independent-recheck pipeline; "non-gated" means only that they do not need Eric's *key* ruling.

---

## TIPS AND ADVICE FOR EMT LEARNERS — **DRAFT CANDIDATES**

> **DRAFT — nothing in this section prints from this sweep.** These are candidate tips written for the coordinator/Eric to adopt, edit, or discard through the normal gates. Tips that would change a key or a printed claim are **not here** — they are quarantined in the Eric-gate list above.

**Airway & breathing (5)**
1. DRAFT — Snoring is a tongue, gurgling is liquid, stridor is swelling, silence is the worst sound of all. Name the sound and you've named the fix.
2. DRAFT — A mask only feeds oxygen to a patient who is moving air. Rate 6 and shallow isn't an oxygen problem — it's a ventilation problem. Reach for the BVM.
3. DRAFT — Suction in short bursts and re-oxygenate between them: adult 15 seconds, child 10, infant 5. Suctioning steals oxygen while it clears it.
4. DRAFT — If the chest doesn't rise, don't squeeze harder — fix the seal. Two hands on the mask, a second rescuer on the bag.
5. DRAFT — A silent chest in asthma is not improvement. Air that isn't moving can't wheeze. That's respiratory failure: ventilate.

**Circulation, CPR & AED (4)**
6. DRAFT — Compressions first, compressions always: 100–120 a minute, 2–2.4 inches, full recoil, pauses under 10 seconds — and swap compressors every 2 minutes before you feel tired, because your depth fades before you do.
7. DRAFT — After a shock, go straight back to compressions. A successfully shocked heart is stunned, not pumping — your hands are its output for the next 2 minutes.
8. DRAFT — No pediatric pads? Use the adult pads, front-and-back so they don't touch. A shock delivered beats a perfect shock delayed. Never cut pads, never improvise energy.
9. DRAFT — Children arrest from breathing failure first. That's why pediatric CPR weights ventilations so heavily — and why two rescuers use 15:2.

**Assessment frameworks (4)**
10. DRAFT — The primary assessment ends in a decision, not a data set. If the primary says "sick," the secondary happens en route.
11. DRAFT — Read a child's circulation, not just the cuff: capillary refill, skin color and temperature, pulse quality. In kids, a falling blood pressure is the *last* sign, not the first.
12. DRAFT — Normal numbers can be a compensation, not a clearance. Tachycardic, pale, cool, and restless with a normal pressure is shock spending its reserves.
13. DRAFT — AVPU grades the *best* stimulus that gets a response. Answers voice = V, answers only pain = P — and a P patient can't be trusted to protect an airway.

**Medications at EMT scope (4)**
14. DRAFT — Before any medication: right patient, right drug, right dose, right route, right time — and check the expiration date and the contraindication list out loud. The checklist is the treatment's first dose.
15. DRAFT — In chest pain, aspirin is the move that changes outcomes; nitroglycerin is the move with a checklist. Pressure floor passed *and* no ED-drug interaction — both gates, every time. There is no half-dose workaround at EMT level.
16. DRAFT — Anaphylaxis has one first-line drug: epinephrine, mid-outer thigh, early. Antihistamines and inhalers are supporting acts. If it comes back, epinephrine again — waiting is the pattern in fatal cases.
17. DRAFT — Oral glucose has one question before it: can this patient swallow and protect the airway? If the answer is no, the answer is nothing by mouth — airway, oxygen, rapid transport, ALS.

**Trauma & shock (3)**
18. DRAFT — The bleed that kills in minutes jumps the queue. Tourniquet high and tight for a limb, pack to the bone for a junction — collar and board wait their turn.
19. DRAFT — Mechanism is a finding. Rollover, intrusion, a fall of 20 feet: treat the energy, not the first impression, and let the trauma center prove you wrong.
20. DRAFT — Keep the shock patient warm — including underneath. Cold blood clots poorly; hypothermia is one corner of the trauma triad of death.

**Special presentations (4)**
21. DRAFT — Stroke runs on one clock: last known well. Document it precisely, keep the patient NPO, check glucose (the great mimic), and drive to the door that can act on it.
22. DRAFT — Heat stroke is a cooling emergency, not a transport errand: the faster the core comes down — immersion first where available — the better the outcome. Antipyretics don't work; the thermostat isn't set high, it's overwhelmed.
23. DRAFT — Five minutes of convulsing is status epilepticus. Protect, position, suction, oxygenate, check glucose, note the time — and never put anything between the teeth.
24. DRAFT — A prolapsed cord is a race you run with one hand: lift the presenting part off the cord, hips up, high-flow oxygen for mother, rapid transport — and don't let go.

**Tips count: 24 DRAFT tips** (none Eric-gated; all key-consistent with the bank as audited).

---

## IDEAS (not findings)

Backlog format · owner = proposed accountable seat.

| ID | Idea | Owner |
|---|---|---|
| IDEA-L9-1 | Add a one-line "titration target" field to every oxygen rationale in the bank (target saturation + source), so oxygen items can never drift apart the way emt-059 and emt-121 nearly did. | EMT Desk Manager / SME lane |
| IDEA-L9-2 | Bank-lint rule: no stem may contain the words "previous scenario" / "the patient above" — items must be self-contained because every delivery surface shuffles. Run as an automated check on all banks, not just EMT. | Platform & Ops |
| IDEA-L9-3 | When FG-23 reaches Eric's pass, present the Scope Model's full EMT medication table beside the five-drug deck so the completeness question is decided on the primary source, once. | EMT Desk Manager |
| IDEA-L9-4 | A "contraindication of the week" micro-drill built from the bank's existing refusal patterns (nitro×PDE5, aspirin×GI bleed, glucose×airway, NPA×skull base) — the desk's strongest teaching habit, made into a named feature. | EMT Desk Manager / Design |
| IDEA-L9-5 | Pocket-copy rule for the style sheet: no clinical threshold prints in pocket/tip form unless it matches a bank rationale verbatim or is phrased as "per your protocol." Would have caught L9-06 at draft. | Coordinator (Desk law candidate) |
| IDEA-L9-6 | Add COPD oxygen-titration and ACS oxygen-threshold items to the bank-growth (150→300) wave as a matched pair, so the 2025 oxygen story is taught deliberately rather than patched. | EMT Desk Manager |

---

## COVERAGE STATEMENT

- **Bank: 150 of 150 items read in full** — every stem, every option, every key (`answerIndex` / `answerIndices` / `correctOrder`), every rationale, every citation — from `webapp/data/questions/emt.json` at the HEAD stated above. Composition: 130 single-answer, 12 multi-select, 8 ordering (= the 20 TEI the desk advertises). **No item was sampled, skimmed-only, or skipped.**
- **Ruled/verified items honored:** emt-014 and emt-062 were read and deliberately **not** re-flagged (Eric-ruled keys); emt-118 and the aspirin 162–325 mg range were read and **not** flagged (verified exceptions).
- **Glossary:** the full printed glossary was read; it contains no EMT clinical terms (L9-08).
- **Games:** FG-21/FG-22/FG-23 judged **as designed** from the Digestion record (they are unbuilt; FG-23's gated drug table was not opened or judged); the printed Oxygen Path gate circuit was read in full; Patient Call verified as bank-derived.
- **Calculators/pocket copy:** calculators page read in full (no clinical content present); the one printed clinical pocket tip was audited (L9-06).
- **Printed desk copy:** site EMT cert page read in full; webapp/app surfaces verified as the same copy family; FAQ scanned for clinical claims (none beyond the cert page's).
- **Tutor corpus:** all 150 EMT chunks verified as faithful bank mirrors; no independent clinical text exists in the corpus to audit separately.
- **Not audited (out of this lane's fence):** pack MASTER files (barred by tasking), the paid Study Guide / Exam System packet internals, Skill Sheets (in development, unprinted), FG-28 audio (unbuilt, gated), live-browser state of the deployed site.
- **External sources consulted this sweep:** 2025 ACC/AHA/ACEP/NAEMSP/SCAI ACS Guideline oxygen recommendations (SpO₂ <90% Class 1; ≥90% routine O₂ Class 3) and the AHA 2025 post-arrest highlights (SpO₂ target 90–98%, corroborating the ruled emt-014); NHTSA National EMS Scope of Practice Model 2019 (EMT medical-director-approved medication list, incl. naloxone and inhaled bronchodilators).

*End of Lane 9 report. Audit only — no product file was modified by this lane; this report is the sole artifact.*
