# EMT Test-Plan Remap Report — October 17, 2026

---

## ACCEPTANCE — recorded Oct 18, 2026 (Recommendations Execution)

**Eric Miller delegated the questions packets on Oct 18, 2026 ("do your recommendation for the questions"). Under that delegation, the drafting team's primary mapping in this report is ACCEPTED as recorded — all 90 live questions' tag assignments, including the 6 borderline calls in §3 (Q16, Q25, Q31, Q41, Q50, Q43) at their primary assignments (not the listed alternatives).** Eric's item-level reversal stays open; nothing is deployed and this acceptance is reversible pre-launch.

Verification at acceptance (live bank `webapp/data/questions/emt.json`, n=150 post–Wave 2): the remap was already applied at the Oct 17 packet integration — no tag was pending, and **no bank content or tag was changed by this acceptance**. The 6 borderline items were located in the live bank by content and carry exactly the primary assignments: Q16 (rigor/lividity) → emt-015, Primary Assessment · Q25 (flail segment) → emt-022, Primary Assessment · Q31 (unprotected airway) → emt-025, Primary Assessment · Q41 (ectopic) → emt-034, Secondary Assessment · Q43 (suicidal-patient disposition) → emt-035, Patient Treatment & Transport · Q50 (hazmat arrival) → emt-042, Scene Size-Up & Safety. Live distribution stands in band on the composed bank (Scene 17.3% · Primary 40.7% · Secondary 6.7% · Treatment 23.3% · Ops 12.0% at n=150). The Google Doc review packet (per-question approve/fix lines) is superseded by this acceptance for every item Eric does not individually reverse.

---

**SME workstream — The Prevention Desk.** Scope: the 50-question NREMT EMT master bank (`files/sample-pack/Free Sample Pack NREMT EMT v1 - DRAFT.md`) remapped from NREMT's retired pre-April-2025 content-domain plan to the current plan (live April 7, 2025; 2023 BLS Practice Analysis). This report closes the OPEN remap row in `files/Review Checklist - VERIFY Flags by Cluster.md` up to Eric's review — **the row stays gated on his accuracy pass over §7 before EMT products ship.**

**Method.** Each question was assigned to exactly one current domain by *the decision the question tests*, not by its topic. That distinction drives the whole result: under the current plan there is no separate Airway or Cardiology domain — airway, breathing, circulation, and arrest-management skill content folds into **Primary Assessment** by design, which is why that domain carries 39–43%. A question that hands the candidate a full presentation and asks for a medication is Treatment even when the topic is cardiology; a question that tests recognizing or correcting a life threat inside the initial survey is Primary Assessment even when the topic is trauma. No existing question's content or keyed answer was altered — re-bucketing changed domain labels only.

---

## 1. Targets vs. the remapped bank (n = 50)

| Current domain | Exam weight | Count at n=50 | Bank count | Bank % | Verdict |
|---|---|---|---|---|---|
| Scene Size-Up & Safety | 15–19% | 8–9 | **2** | 4% | 🔴 **Below floor by 6–7** |
| Primary Assessment | 39–43% | 20–21 | **20** | 40% | ✅ In range — **at the floor, zero margin** |
| Secondary Assessment | 5–9% | 3–4 | **4** | 8% | ✅ In range — at the ceiling |
| Patient Treatment & Transport | 20–24% | 10–12 | **18** | 36% | 🔴 **Over ceiling by 6–8** |
| Operations | 10–14% | 5–7 | **6** | 12% | ✅ In range |

**Headline correction to the working assumption:** Primary Assessment is *not* the short domain — honest decision-based bucketing puts it at 20, exactly its floor, because the current plan deliberately folds the old Airway (10 Q) and most arrest/circulation content into it. The bank's real structural problems are the mirror image of its retired-plan shape: **Scene Size-Up & Safety is starved (2 of 50)** and **Treatment & Transport is bloated (18 of 50)** — the old Medical domain (14 Q, 28%) was mostly treatment questions, and only two questions in the whole bank test arrival/scene judgment.

**Pediatric integration:** 5 of the 50 existing questions are pediatric (Q6, Q13, Q21, Q23, Q33 = 10%), consistent with the Blueprint Verification note's "raise toward ~15%." The drafts add two pediatric items (S7, P2); an assembled bank using both runs 7/50 = 14%.

---

## 2. Bucket table — all 50 questions

Old domains: A = Airway, C = Cardiology, T = Trauma, M = Medical/OB, O = EMS Operations. ⚠ = borderline call (see §3).

| Q | Old | New domain | One-line justification |
|---|---|---|---|
| Q1 | A | Primary Assessment | Distress recognition + first oxygen action = the breathing step of the primary survey. |
| Q2 | A | Primary Assessment | Snoring respirations = tongue obstruction; airway status recognized in the primary survey. |
| Q3 | A | Primary Assessment | Suctioning clears a primary-survey airway obstruction; the item tests that correction's time limit. |
| Q4 | A | Primary Assessment | Adjunct selection (NPA contraindicated in basilar skull fracture) is primary-survey airway management. |
| Q5 | A | Primary Assessment | Rescue-breathing rate is the breathing component of the primary survey. |
| Q6 | A | Primary Assessment | Pediatric respiratory distress: assess breathing without collapsing a marginal airway. *(Peds)* |
| Q7 | A | Primary Assessment | OPA sizing is a primary-survey airway skill fact. |
| Q8 | A | Primary Assessment | Tests recognizing inadequate *ventilation* (not just hypoxia) in the breathing assessment. |
| Q9 | A | Patient Treatment & Transport | Medication-assist decision — patient's own inhaler, medication checks, medical direction. |
| Q10 | A | Primary Assessment | BVM seal troubleshooting is ventilation delivery inside the breathing assessment. |
| Q11 | C | Patient Treatment & Transport | Presentation is given; the tested decision is a medication (aspirin) for ACS. |
| Q12 | C | Primary Assessment | Compression rate/depth = the circulation component of arrest care. |
| Q13 | C | Primary Assessment | AED use in arrest is a primary-survey circulation intervention. *(Peds)* |
| Q14 | C | Patient Treatment & Transport | Pre-administration contraindication check (PDE5 inhibitor + nitroglycerin). |
| Q15 | C | Patient Treatment & Transport | Post-ROSC targets are ongoing stabilization after the primary intervention succeeded. |
| Q16 | C | Primary Assessment ⚠ | Rigor/lividity = the viability/general-impression determination that opens the primary survey. |
| Q17 | C | Operations | Driven by a legal document (valid DNR) — a medical-legal rule, not assessment findings. |
| Q18 | C | Patient Treatment & Transport | Positioning with legs dependent + CPAP are CHF treatment interventions. |
| Q19 | C | Primary Assessment | Post-shock immediate compressions are the arrest sequence inside the primary survey. |
| Q20 | C | Patient Treatment & Transport | Medication contraindication decision (anaphylactic aspirin allergy) + facility notification. |
| Q21 | C | Primary Assessment | Two-rescuer pediatric CPR ratio is a circulation standard. *(Peds)* |
| Q22 | T | Primary Assessment | Catastrophic hemorrhage control is the first step (X/C) of the trauma primary survey. |
| Q23 | T | Primary Assessment | Compensated-shock recognition from primary-survey circulation findings. *(Peds)* |
| Q24 | T | Patient Treatment & Transport | Evisceration dressing is wound care/packaging — a treatment task. |
| Q25 | T | Primary Assessment ⚠ | Flail segment is identified while assessing chest movement in the breathing step. |
| Q26 | T | Patient Treatment & Transport | A targeted ventilation rate during transport is an ongoing-treatment parameter, not a survey step. |
| Q27 | T | Patient Treatment & Transport | Amputated-part preservation is treatment/packaging for transport. |
| Q28 | T | Secondary Assessment | Rule of nines is an assessment computation (extent of injury), not a treatment. |
| Q29 | T | Patient Treatment & Transport | Whether to apply spinal motion restriction is a management/packaging decision. |
| Q30 | M | Patient Treatment & Transport | Oral glucose given to a symptomatic patient is a medication treatment. |
| Q31 | M | Primary Assessment ⚠ | The tested error is placing anything in an unprotected airway — the airway step of the primary survey. |
| Q32 | M | Secondary Assessment | Last-known-well is a history element; the item tests obtaining and relaying history. |
| Q33 | M | Patient Treatment & Transport | "First medication action" in anaphylaxis is a drug intervention. *(Peds)* |
| Q34 | M | Patient Treatment & Transport | Protecting and supporting a seizing patient is event management, not assessment. |
| Q35 | M | Secondary Assessment | Naming the postictal phase is clinical-state recognition during focused assessment. |
| Q36 | M | Primary Assessment | Tests the priority sequence itself — ventilate before naloxone = breathing step first. |
| Q37 | M | Patient Treatment & Transport | Aggressive cooling is the definitive treatment intervention for heat stroke. |
| Q38 | M | Primary Assessment | Whether and how to resuscitate a hypothermic arrest is the circulation decision of the survey. |
| Q39 | M | Patient Treatment & Transport | Deliver-on-scene is a disposition decision — treatment at scene over transport. |
| Q40 | M | Patient Treatment & Transport | Cord decompression + rapid transport is emergency OB management and disposition. |
| Q41 | M | Secondary Assessment ⚠ | Ectopic recognition is built from history (missed period) + focused findings. |
| Q42 | M | Patient Treatment & Transport | Gentle handling and smooth transport of a suspected AAA is management and disposition. |
| Q43 | M | Patient Treatment & Transport ⚠ | Suicidal-patient handling is disposition: safety, non-abandonment, transport for evaluation. |
| Q44 | O | Scene Size-Up & Safety | Downed power line on arrival: stage, isolate, request resources — textbook scene size-up. |
| Q45 | O | Operations | Informed-refusal process and its documentation are medical-legal operations. |
| Q46 | O | Operations | Confidentiality/HIPAA conduct is an operations/medical-legal standard. |
| Q47 | O | Operations | START category assignment is incident-management/triage operations. |
| Q48 | O | Operations | Emergency-vehicle operation at intersections is ambulance operations. |
| Q49 | O | Operations | PCR correction method is documentation operations. |
| Q50 | O | Scene Size-Up & Safety ⚠ | Hazmat recognition, isolation, and self-protection *on arrival* is a scene-safety determination. |

---

## 3. Borderline calls and sensitivity

Five assignments are honestly contestable. Each is listed with the alternative I rejected and why; none was decided to make the numbers work — but Eric should know the Primary Assessment total depends on them.

| Q | Assigned | Alternative | Why I assigned as I did |
|---|---|---|---|
| Q16 | Primary Assessment | Operations | The rigor/lividity call is the general-impression viability determination made at first contact — the opening act of the primary survey. The Operations reading treats it as a death-notification protocol item, but the stem tests recognition, not paperwork. |
| Q25 | Primary Assessment | Secondary Assessment | Paradoxical chest movement is spotted while watching the patient breathe — a breathing-step finding in trauma. The Secondary reading treats it as physical-exam terminology ID. |
| Q31 | Primary Assessment | Patient Treatment & Transport | The answer bundles airway + oxygen + rapid transport/ALS, but every distractor is an oral-intake error: the competency tested is "nothing in an unprotected airway," an airway-step rule. |
| Q41 | Secondary Assessment | Primary Assessment | Shock signs are present, but the discriminating data are historical (8-week missed period) and focal (one-sided pain) — focused history and exam producing a working impression. |
| Q50 | Scene Size-Up & Safety | Operations | Hazmat content lives in Operations, but this stem is an arrival decision — recognize, isolate, protect, notify — which is the core scene size-up function. (Q44 is the same shape and is uncontested.) |
| Q43 | Patient Treatment & Transport | Scene Size-Up & Safety | Safety appears in the keyed answer, but the item tests ongoing patient management and disposition, not the arrival survey. |

**Sensitivity:** if all three contested Primary Assessment calls (Q16, Q25, Q31) were adjudicated against me, Primary Assessment falls to 17 — below floor. That is precisely why two Primary Assessment drafts were written (§5): in the recommended assembly they give the domain margin to absorb up to two adverse re-buckets and stay at 20+. If Eric moves Q50 to Operations, Scene Size-Up drops to 1 and Operations rises to 7 (still in range) — which would raise the Scene draft requirement by one in assembly.

---

## 4. Gap analysis

- **Scene Size-Up & Safety — short 6 (floor) to 7 (comfortable).** The bank contains one pure scene-hazard item (Q44) and one arrival-hazmat item (Q50). Nothing tests standard precautions scaled to exposure, mechanism-of-injury determination, nature-of-illness determination, number-of-patients/resource requests, or staging at an unsafe scene — the everyday content of this domain. **Filled by drafts S1–S7.**
- **Primary Assessment — at floor (20), margin zero.** Structurally sound (the domain's size is real, not padding), but fragile to re-bucketing disputes. **Margin drafts P1–P2 written.**
- **Secondary Assessment — at ceiling (4).** No drafts needed or wanted; adding any would push it out of range in a 50-question assembly.
- **Patient Treatment & Transport — over by 6–8.** Cannot be fixed by additions; in a fixed 50-question bank it is fixed by **benching** surplus items (assembly decision, §6). Benched items are not deleted or edited — they move to the study guide's drill pool, where extra treatment questions are an asset.
- **Operations — in range (6).** No action.

**Why additions alone can't fix a 50-question bank:** adding the 7 Scene drafts to make 57 dilutes Primary Assessment to 20/57 = 35% (below its floor) and Treatment only falls to 32% (still over). The percentages only close in a *swap* assembly (§6) — or by growing the total bank, which contradicts the canonical Exam System definition (timed exams drawn from the cert's full 50-question bank). Recommendation: **swap assembly; bank stays 50.**

---

## 5. Drafted new questions (9) — all DRAFT, FOR ERIC'S REVIEW

Appended to the master in a clearly marked DRAFT section. Original, scenario-led, written to the existing bank's register; no keyed answer of any existing question was touched. Draft key balance: A×2, B×3, C×2, D×2.

| Draft | Domain | Tests | Key |
|---|---|---|---|
| S1 | Scene Size-Up & Safety | Standard precautions scaled to anticipated exposure (blood/splash) before patient contact | C |
| S2 | Scene Size-Up & Safety | Significant MOI from intrusion + bent steering wheel; anticipate internal injury, expedite | A |
| S3 | Scene Size-Up & Safety | Bus-vs-car arrival: count patients, request resources early instead of treating the first patient found | B |
| S4 | Scene Size-Up & Safety | Armed/agitated person at an assault scene: stage and wait for law enforcement | D |
| S5 | Scene Size-Up & Safety | Highway scene protection: ANSI high-visibility vest + work inside the apparatus-shielded zone | B |
| S6 | Scene Size-Up & Safety | Nature-of-illness determination from dispatch + environmental clues (medications, home O₂, alert bracelet) | C |
| S7 | Scene Size-Up & Safety | Rollover with a restrained, alert 4-year-old: significant MOI in a child despite appearances *(Peds)* | A |
| P1 | Primary Assessment | Unresponsive adult: responsiveness check, activate EMS/AED, simultaneous pulse + breathing check ≤ 10 seconds | B |
| P2 | Primary Assessment | Pediatric assessment triangle across all three arms abnormal in an 8-month-old: act now, don't wait for full vitals *(Peds)* | D |

Draft coverage deliberately spans the domain's tested content: precautions, MOI, NOI, resources, staging, scene protection, pediatric MOI (Scene) and the BLS assessment sequence + PAT (Primary). No Secondary or Operations drafts — neither domain needs them.

---

## 6. Assembly — how a compliant 50-question bank is built from this material

**Recommended Assembly A (bank stays 50; all five domains in range):**

| Domain | Existing kept | Drafts in | Final | % |
|---|---|---|---|---|
| Scene Size-Up & Safety | 2 | 7 (S1–S7) | **9** | 18% ✅ |
| Primary Assessment | 20 | 1 (P1 or P2) | **21** | 42% ✅ |
| Secondary Assessment | 4 | 0 | **4** | 8% ✅ |
| Patient Treatment & Transport | 10 | 0 | **10** | 20% ✅ |
| Operations | 6 | 0 | **6** | 12% ✅ |
| **Total** | 42 | 8 | **50** | |

The held-back draft (P2 if P1 is used) is margin: if Eric re-buckets any Primary Assessment item out, swap it in. Eight Treatment questions must be benched. SME bench candidates, tiered by duplicated teaching point / narrowest yield — **final picks are Eric's/coordinator's, not mine:**

- *Tier 1 (teaching point duplicated in the assembled bank):* Q20 (aspirin contraindication — aspirin and med-check patterns survive at Q11/Q14), Q27 (amputated-part care — narrowest, lowest-frequency skill in the set), Q42 (AAA — its management reduces to "gentle + transport," a pattern repeated at Q29/Q39/Q40), Q9 (inhaler assist — medication-assist pattern survives at Q30/Q33), Q24 (evisceration dressing — single-finding wound care; bleeding/wound content survives at Q22).
- *Tier 2 (bench only if Tier 1 is disputed):* Q26 (herniation ventilation rate — unique teaching point, but the most protocol-framed item in the bank), Q29 (SMR — current-practice teaching; also carries an E2 caveat), Q34 (seizure management — solid item; behavioral/event management survives at Q43).

Benched questions keep their current domain labels and move to the guide drill pool unchanged.

---

## 7. What Eric must review (the exact list)

1. **The 9 draft questions (S1–S7, P1–P2)** — accuracy of every keyed answer and rationale against current AHA guidelines / National EMS Education Standards. These are new content; nothing ships on my say-so. Specific points to check: S2's intrusion figure (~18 in) against his significant-MOI teaching threshold; P1's ≤10-second simultaneous check wording against the current AHA BLS sequence.
2. **The 6 borderline bucket calls in §3** (Q16, Q25, Q31, Q41, Q50, Q43) — adjudicate or accept. His calls change the sensitivity math in §3, not any question's content.
3. **Assembly A (§6)** — approve the swap model (bank stays 50) or direct a different assembly; pick the **8 Treatment questions to bench** from the tiered candidates (or name his own).
4. **The rewritten distribution paragraph in the master** — confirm the wording is the truthful public description he wants on the pack once assembly is final. (Until assembly is approved, the paragraph states the remapped 50 as they stand plus the pending state — it does not claim the current 50 match the exam weights, because they don't yet.)

**Not touched, per instructions:** all existing question content and keys; surface copy and generators (site/app/webapp); webapp bank JSON (regeneration happens at integration, after Eric's review); no build run; all edits uncommitted.

**Master changes made:** distribution paragraph rewritten truthfully; the five retired-domain section headers replaced by one remapped-questions section (question order and numbering preserved); a `*Current-plan domain: …*` label added under every question's reference line (50/50); the 9 drafts appended in a marked DRAFT section; a dated remap addendum appended to the closing review summary; the Review Checklist remap row updated to REMAPPED — READY FOR ERIC'S REVIEW with this report as the record.


---

## Wave 1 expansion drafts — appended Oct 17, 2026 (SME)

**Status: DRAFT — gated on Eric's review, same as the remap.** Eric ruled the parity trajectory Oct 17, 2026 (EMT bank 50 → 150 in waves, then 300 → 600 → 1,000+). Wave 1 adds **50 new original questions (W1-01…W1-50)** to the master in two marked batches of 25. All are scenario-led, written to the existing bank's register and rationale standard (why the key is right, why each distractor fails, guideline citation). No existing question, key, or remap section was altered.

### Distribution — wave additions and running totals at n=100

Baseline = Assembly A (the first 50 including remap drafts S1–S7 + one of P1/P2, with 8 Treatment questions benched — the benching is an assembly action at integration, so the wave math is stated against Assembly A's composition).

| Domain | Exam band | Assembly A (n=50) | Wave 1 adds | Running total (n=100) | % at 100 | In band? |
|---|---|---|---|---|---|---|
| Scene Size-Up & Safety | 15–19% | 9 | +8 | **17** | 17% | ✅ |
| Primary Assessment | 39–43% | 21 | +20 | **41** | 41% | ✅ |
| Secondary Assessment | 5–9% | 4 | +3 | **7** | 7% | ✅ |
| Patient Treatment & Transport | 20–24% | 10 | +13 | **23** | 23% | ✅ |
| Operations | 10–14% | 6 | +6 | **12** | 12% | ✅ |
| **Total** | | 50 | +50 | **100** | | |

Every domain lands inside its current NREMT weight band at n=100 — the expansion grows the bank without breaking the remap.

### TEI pilot items (10 of 50) — flagged TEI in their headers; inventory for the engine build, not shippable until it lands

- **Ordering (4):** W1-07 (primary assessment sequence) · W1-25 (phases of an EMS call) · W1-34 (lone-rescuer BLS sequence) · W1-49 (START RPM order)
- **Multi-select (6):** W1-10 (BVM technique) · W1-19 (medication checks) · W1-22 (shock care) · W1-28 (scene size-up components) · W1-39 (inadequate-breathing findings) · W1-45 (open chest wound care)

### Key balance

- 44 lettered items (40 single-answer + 4 ordering): **A×11 · B×11 · C×12 · D×10** — max letter 27%, well under the 40% cap.
- 6 multi-select sets: {B,C,D} · {A,C,D,E,F} · {B,C,D,F} · {B,C,D,E} · {B,C,E,F} · {B,C,E,F} — correct-letter spread A×1, B×6, C×6, D×4, E×4, F×4.
- Pediatric items: **8 of 50 (16%)** — W1-05, W1-08, W1-23, W1-31, W1-37, W1-40, W1-44, W1-48 — holding the ~14%+ integration the remap established.

### What Eric must review for Wave 1

1. **All 50 drafts' keys and rationales** — new content; nothing ships on the SME's say-so. They are batched (A: W1-01–25, B: W1-26–50) so he can pass them 25 at a time.
2. **Six named spot-checks (uncertainty flags):**
   - **W1-18** — nitroglycerin systolic floor: the stem pins the protocol floor at 110 mmHg (protocols vary 100–120). Confirm the framing he wants taught.
   - **W1-43** — frostbite: keyed to field rewarming in warm water *conditioned on no refreeze risk*; some protocols defer all rewarming to the hospital. Confirm the key.
   - **W1-29** — adult fall threshold: ~20 ft / two stories keyed as significant MOI (same threshold family as the S2 intrusion spot-check already on his remap list).
   - **W1-42** — heat exhaustion oral fluids: "small sips if alert and swallowing" is mainstream teaching; some local protocols restrict oral intake. Confirm.
   - **W1-03** — tuberculosis: crew protection keyed to a fit-tested respirator (OSHA-style teaching); some curricula simplify to a mask. A commonly tested distinction — worth his eye.
   - **W1-07** — primary-assessment ordering follows the Education Standards sequence, with the catastrophic-bleeding (XABC) caveat written into the rationale. Confirm the caveat's wording.
3. **The 10 TEI items as a set** — confirm the formats (sequence options for ordering; "select all that apply" with 5–6 options for multi-select) are the shapes he wants the engine built to serve.

**Not touched:** all existing question content and keys; the remap sections; every other file, generator, and webapp JSON; no build run; all edits uncommitted.
