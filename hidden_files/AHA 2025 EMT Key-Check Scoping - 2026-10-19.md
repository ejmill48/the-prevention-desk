# AHA 2025 EMT Key-Check Scoping — 2026-10-19

**What this is.** The EX-W watch-row scoping for the AHA Guidelines 2025 (published Oct 22, 2025): which items in the EMT bank (150) touch facts the 2025 guidelines could have changed, and whether each item's key/rationale appears affected. **This is a scoping, not a re-keying.** No key was changed, and none may be changed on the strength of this record: any real key change is Eric's accuracy pass with an SME recommendation, per the flags-not-guesses law. Flag classes: **KEY-AFFECTED?** (the key or its teaching appears to conflict with 2025 — Eric's pass decides) · **RATIONALE-ONLY** (key stands; explanation text is stale) · **CLEAR** (no conflict found).

## Result

| Bank | Items | KEY-AFFECTED? | RATIONALE-ONLY | CLEAR |
|---|---|---|---|---|
| EMT (emt-001…emt-150) | 150 | **1 — emt-062** | 0 | 149 |
| FF-I (ff1-001…ff1-150), light pass | 150 | 0 | 0 | 150 (no AHA-governed items exist in the bank — §6) |

## 1 — Method

1. **The 2025 changes were taken from AHA's own summaries**, pulled Oct 19, 2026: AHA's 2025-guidelines highlights (international.heart.org) and AHA's newsroom release on the pediatric/neonatal guidelines (newsroom.heart.org). Secondary summaries were used only as corroboration, never as the basis for a flag.
2. **Candidate census:** keyword sweep of the full bank (CPR/compressions 24 hits · ventilation/BVM 17 · peds/infant 27 · stroke 20 · FBAO 7 · AED 9 · ACS/aspirin 9 · naloxone/opioid 8 · anaphylaxis/epi 5 · SpO₂/oxygen items individually), then **every candidate item read in full** — stem, options, key (including `correctOrder` / `answerIndices` for order and multi items), explanation, citation — and read against the 2025 change list. Keyword counts alone decided nothing.
3. **Bank file state (observed, not altered):** at scoping time the live `webapp/data/questions/emt.json` held 6 synthetic TEI test fixtures (another lane's in-progress work); the full 150-item bank was read from its preserved copy `emt.json.tei-audit-bak` (150 items, emt-001…emt-150). This scoping changed no bank file. The FF-I bank (`ff1.json`, 150 items) was intact and read directly.

## 2 — What AHA 2025 actually changed (AHA's own summaries)

1. **FBAO, conscious adults and children:** alternate **5 back blows + 5 abdominal thrusts**, repeated until the object is expelled or the person becomes unresponsive. (Earlier guidance for children was abdominal thrusts only; the alternating cycle is the 2025 sequence for adults and children.)
2. **FBAO, infants:** alternate **5 back blows + 5 chest thrusts, using the heel of one hand** for the chest thrusts.
3. **Infant CPR compressions:** two-thumb encircling-hands **or** heel-of-one-hand; **the two-finger technique was eliminated** (insufficient depth) — AHA newsroom, verbatim in substance.
4. **Opioid overdose:** a new algorithm, including public-access naloxone guidance. (Provider care remains ventilation-first; naloxone does not outrank ventilation.)
5. **One unified Chain of Survival** for all ages and settings (plus a separate newborn chain of care).
6. **Neonatal:** deferred cord clamping ≥60 seconds (was ≥30), ventilation rate broadened to 30–60/min, compression site = lower sternum.
7. **Post-ROSC temperature control** ≥36 hours — hospital-level care.
8. **Teaching point:** children as young as 12 can be taught effective CPR/AED use.
9. **Unchanged at EMT altitude:** adult rate 100–120/min and depth 2–2.4 in · ratios 30:2 single-rescuer / 15:2 two-rescuer pediatric · immediate resumption of compressions after a shock · rescue breathing 1 breath every 6 seconds (adult, with a pulse) · post-ROSC SpO₂ target 90–98% (the band the bank already carries — §4) · aspirin in ACS · epinephrine-first anaphylaxis care.

An early secondary-source conflict on infant compression technique (one summary still teaching two-finger for a lone rescuer) was **resolved against AHA's own newsroom** (change 3 above) rather than carried: AHA eliminated the two-finger technique. It has no bank surface in any case (§5).

## 3 — The flag: emt-062 — KEY-AFFECTED?

**Item:** emt-062 (Airway domain). Scenario: conscious adult, complete airway obstruction, cannot speak or cough.
**Key:** *"Deliver abdominal thrusts until the object is expelled or he becomes unresponsive."*
**What 2025 says:** the sequence is **alternating cycles of 5 back blows and 5 abdominal thrusts** (change 1). Abdominal thrusts are half the sequence, not the treatment.
**Why it's flagged, precisely:**
- The key names abdominal thrusts alone as the complete treatment. As a single best answer it teaches the pre-2025 single-maneuver sequence.
- The explanation compounds it: it frames abdominal thrusts as *"the treatment for a complete obstruction in a conscious adult"* and dismisses the back-blow distractor as *"spending the window"* — but under 2025, back blows are the **first** maneuver of the cycle, not a delay.
- The item's citation already claims *"AHA Guidelines (2025)"* — the citation is ahead of the content.
- The bank contradicts itself: sibling item **emt-143** (order-type, FBAO progression) keys encourage-cough → back blows → abdominal thrusts → CPR and its explanation explicitly teaches *"the current guideline cycle"* of back blows alternating with thrusts, naming the thrusts-first order as wrong. One of the two items is teaching the wrong sequence; per AHA 2025, it's emt-062.

**Disposition:** Eric's accuracy pass, with the SME recommendation recorded here for that pass: re-key/re-stem emt-062 to the alternating 5-back-blows / 5-abdominal-thrusts cycle (or re-stem so abdominal thrusts are asked as one component), and rewrite the explanation's back-blow dismissal. **No change made by this scoping.**

## 4 — Checked individually, CLEAR (the items nearest the 2025 changes)

- **FBAO set:** emt-143 (order item — keys and teaches the 2025 alternating cycle; CLEAR, and the bank's internal proof for the emt-062 flag) · emt-080 (infant — key: cycles of 5 back blows + 5 chest thrusts; matches 2025; the item specifies no hand technique, so change 2's heel-of-one-hand detail and change 3 have nothing to conflict with — advisory only: if a future edit adds technique detail, it must be heel-of-one-hand, never two fingers) · emt-105 (effective cough → encourage coughing, no intervention; unchanged) · emt-002, emt-006 (airway basics; not 2025 facts).
- **Opioid set:** emt-029 (ventilate first; naloxone as part of care, never outranking ventilation — matches change 4) · emt-008 (BVM over NRB in OD) · emt-074 (post-naloxone recovery position, breathing adequate) · emt-051, emt-060, emt-088, emt-109 (scene safety / adjuncts / consent / rule-outs — not changed facts).
- **CPR core:** emt-011 (100–120/min, 2–2.4 in) · emt-061 (30:2 single rescuer) · emt-019 (15:2 two-rescuer child) · emt-050 and emt-137 (BLS sequence; simultaneous pulse/breathing check ≤10 s) · emt-018 (compressions immediately post-shock) · emt-110 (compressor rotation ~2 min, pause <10 s) · emt-005 (rescue breathing every 6 s) · emt-102 (infant brachial pulse check) · emt-111 (newborn: PPV first at HR <100 — change 6 does not touch this fact) · emt-146 (delivery order: dry/warm/stimulate before cord clamping — an order, not the 60-second duration change 6 introduced) · emt-015, emt-016, emt-039, emt-098, emt-122, emt-139, emt-142 (death recognition, DNR, START, lightning, impaled object, chest seal, AED sequence — none key a 2025-changed fact).
- **AED set:** emt-012 (adult pads on a child rather than delay — 2025 encourages AED use in children; adult pads acceptable when pediatric pads/attenuator unavailable) · emt-076 (nitro patch removal before pad placement).
- **SpO₂ / post-ROSC:** **emt-014 is the bank's historical SpO₂ item** — it now keys *"titrating oxygen to an SpO₂ of about 90–98%"* post-ROSC, i.e. the one historical key change (94–98% → 90–98%) is present and correct under 2025. CLEAR. Also emt-059 (titrated cannula in ACS), emt-121 (no supplemental O₂ at 97% in stroke), emt-064, emt-081 (titration-consistent).
- **ACS set:** emt-010 (chewable aspirin 162–325 mg) · emt-013, emt-066, emt-120 (nitroglycerin contraindications — BP floor, PDE5 interaction) · emt-119 (aspirin withheld in active GI bleed) · emt-063, emt-114 (OPQRST; ALS intercept). No 2025 change touches these EMT-scope facts.
- **Anaphylaxis set:** emt-027 (IM epinephrine first, lateral thigh) · emt-065 (second dose at ~5–15 min) · emt-118 (0.15 mg junior auto-injector, 15–30 kg) · emt-077. Epinephrine-first care was not changed by 2025.
- **Stroke set:** emt-147 (multi: glucose check, last-known-well, NPO, rapid stroke-center transport — aspirin correctly *not* keyed) · emt-026, emt-067, emt-121 and the remaining assessment/transport items from the 20-hit census — EMT stroke care (recognize, LKW, glucose, protect, transport fast) was not changed by the 2025 CPR/ECC guidelines.
- **Ventilation set:** emt-009, emt-101, emt-113, emt-132 (BVM seal/volume discipline, respiratory failure, tracheostomy) · emt-031 (hypothermic arrest: gentle handling, CPR, transport — change 7 is post-ROSC hospital temperature control, a different fact; nothing keyed conflicts).

All remaining bank items (the balance of the 150) touch no fact in the §2 change list — trauma, medical, operations, pharmacology-scope, and assessment items whose governing sources are the National EMS Education Standards / NREMT test plan rather than AHA CPR/ECC.

## 5 — 2025 changes with NO bank surface (checked, so the absence is on record)

- **Unified Chain of Survival (change 5):** the phrase and concept appear nowhere in the bank (full-text search: zero hits) — nothing to re-key.
- **Infant compression hand technique / two-finger elimination (change 3):** no item keys or mentions a hand technique ("thumb" appears nowhere in the bank; no stem, option, or explanation specifies two-finger, two-thumb, or heel-of-hand compressions).
- **Post-ROSC temperature control ≥36 h (change 7):** no item keys temperature management after ROSC; the bank's temperature items are environmental (heat stroke, hypothermia) and shock care.
- **Neonatal specifics (change 6):** no item keys cord-clamping duration, the 30–60/min ventilation rate, or compression site (emt-111/146 checked individually, §4).
- **Children ≥12 teaching point (change 8):** no item.

## 6 — FF-I bank (light pass)

`ff1.json`, 150 items, read by targeted sweep (CPR · AED · defibrillation · compressions · choking/FBAO · thrusts · naloxone · Heimlich · tourniquet · first aid · rescue breathing · recovery position): **zero hits**. A broader bleeding/shock sweep returned three items — ff1-065 (water hammer "shock wave"), ff1-127 and ff1-133 (shock-loaded rope) — all fireground senses of the word, verified by reading. **The FF-I bank contains no CPR/first-aid-adjacent items, so AHA 2025 has no surface there. CLEAR, with the method stated.**

## 7 — Dispositions

1. **emt-062 → Eric's accuracy pass queue** (KEY-AFFECTED?, §3), with the SME recommendation recorded there. Nothing else in either bank requires a pass on AHA-2025 grounds.
2. **Register:** STD-07 annotated with this scoping (149/150 CLEAR · emt-062 flagged) — the row's status is unchanged; the annotation carries the flag so the register never claims a clean 2025 alignment the bank doesn't yet have.
3. **Out of this scoping's scope, noted once:** the glossary and tutor corpus were not swept for FBAO/technique language; if they teach choking care anywhere, they deserve the same one-item check emt-062 failed. Flagged here as a follow-on candidate, not silently dropped.

## Sources (pulled Oct 19, 2026)

- AHA — "2025 CPR Guidelines: Top Highlights" (international.heart.org): FBAO alternating cycles (adults/children; infants with heel-of-one-hand chest thrusts) · opioid algorithm + public-access naloxone · unified Chain of Survival · children ≥12 teaching point. https://international.heart.org/en/news-and-events/2025/oct-cpr-guidelines-top-highlights
- AHA Newsroom — "Updated CPR guidelines released for pediatric and neonatal emergency care and resuscitation" (newsroom.heart.org): infant compression techniques (two-thumb encircling or one-hand; two-finger eliminated) · newborn chain of care · deferred cord clamping ≥60 s. https://newsroom.heart.org/news/updated-cpr-guidelines-released-for-pediatric-and-neonatal-emergency-care-and-resuscitation
- Banks read: `webapp/data/questions/emt.json.tei-audit-bak` (150 items — see §1.3) · `webapp/data/questions/ff1.json` (150 items).

---

## 8 — ADDENDUM (2026-10-19, later): choking-care consistency beyond the EMT bank — the §7.3 follow-on

**Scope executed:** every surface named in §7.3 plus the rest of the teaching estate — tutor corpus chunks · glossary (all surfaces) · EMT teaching-game designs FG-21…FG-28 · Lab airway/oxygen content (source + all mirrors) · sample packs/teasers · static/app EMT study text · the QOTD pools · flashcards · practicals. **Method:** full-text census on the term set (choking · foreign body · FBAO · back blow · abdominal thrust · chest thrust · Heimlich), then every hit read in context; a tree-wide carrier census on emt-062's stem ("clutching his throat") fixed the propagation set exactly. **Flags only — nothing was changed.** Verdicts are against AHA 2025 change 1/2 (§2): conscious adult/child = alternating 5 back blows + 5 abdominal thrusts; infant = 5 back blows + 5 chest thrusts.

### 8.1 — CONTRADICTS (2 surfaces — both are emt-062 propagated, not new teachings)

1. **Tutor corpus — `webapp/data/tutor/corpus.json`, chunk `q:emt-062`** (kind=question, depth=packet, sourceId=emt-062). The chunk embeds the item verbatim, including: *"Correct answer: Deliver abdominal thrusts until the object is expelled or he becomes unresponsive"* and the rationale *"the treatment is abdominal thrusts, repeated until the object clears or he goes unresponsive… A single back blow and a minute of watching (D) spends the window while his brain gets no oxygen."* — under the citation *"National EMS Education Standards — Foreign body airway obstruction; AHA Guidelines (2025)."* The tutor grounds its answers in this corpus, so the thrusts-only sequence and the back-blow dismissal are live tutor teaching, wearing a 2025 citation. **CONTRADICTS.**
2. **QOTD pool — `files/site/qotd-pool.js` and `files/app/qotd-pool.js`** (the two pools are content-identical, 426,355 chars each). emt-062 sits in the pool as a daily-question entry with `"a": 1` keying *"Deliver abdominal thrusts until the object is expelled or he becomes unresponsive"* and the identical rationale + AHA (2025) citation. On the day the rotation (N=480, STEP=89) serves it, the Desk's one daily question teaches the pre-2025 sequence on every surface at once. **CONTRADICTS.**

**Propagation mechanics (for the fix pass, whenever Eric's pass rules):** both carriers are *derived* from the bank — the corpus chunk carries a `bankHash` of the item and the pool is generated — so re-keying emt-062 in the bank alone does **not** cure them; the corpus chunk and both pool copies must be re-derived/regenerated in the same pass, and the two pools must stay twins. This addendum changes none of them.

### 8.2 — The source instance, for completeness

**Sample-pack master — `files/sample-pack/Free Sample Pack NREMT EMT v1 - DRAFT.md`, Q62 (lines 816–824):** emt-062 verbatim, Answer B, same rationale, same citation. This file is the composed-bank master document (internal PACK_MASTER class) — it is emt-062's own source text, already flagged in §3, not a separate surface. The customer-facing free sample rendered for the static site (`files/site/emt.html`, the 15-question `spemtQ` set) does **not** include it (stem/key/rationale counts = 0). Filed here so the master's carrier status is on record: any future sample/teaser extraction that pulls Q62 pulls the contradiction with it.

### 8.3 — CONSISTENT (teach 2025 correctly, or name both maneuvers with no wrong sequence)

- **Tutor corpus `q:emt-143`** — the alternating cycle verbatim (encourage cough → 5 back blows → 5 abdominal thrusts → CPR → look before ventilations), *"current AHA guidance cycles five back blows (3) with five abdominal thrusts (5)."* · **`q:emt-080`** — infant: *"Cycles of 5 firm back blows followed by 5 chest thrusts… five and five, repeated."* · **`q:emt-105`** — effective cough: encourage and monitor; *"Thrusts and back blows (B, D) are for the obstruction that has gone silent and severe"* — both maneuvers named together, no sequence asserted.
- **QOTD pools** — the emt-080 (infant 5+5) and emt-105 entries, identical text to the corpus chunks. CONSISTENT.
- **Static pack page `files/site/emt-pack.html` (lines 499–508)** — W2-15 (= emt-143) rendered in full with the alternating-cycle rationale and the *AHA Guidelines (2025)* reference. CONSISTENT.
- **Sample-pack master** — W2-15 (lines 2072–2080), Q80 infant (lines 1050–1057), and the partial-obstruction item (lines 1407–1413, encourage the effective cough) all teach the 2025 forms. CONSISTENT.

### 8.4 — NO-TEACHING-MENTION (FBAO terms present, no choking-care sequence taught)

- **The croup item (emt-006), in every rendering** — tutor chunk `q:emt-006` · QOTD pools · static `emt.html` sample · app `files/app/diagdata.js` · a `files/site/flashcards.html` card: "abdominal thrusts" appears only as a wrong-answer distractor and in the rationale line *"Abdominal thrusts are for a foreign body, which does not fit the fever-and-bark picture."* No sequence is stated.
- **The snoring/tongue item** — "A complete foreign body obstruction" as a distractor option (static `emt.html` · `diagdata.js` · QOTD pools · mirrored at `webapp/lib/lab-data.ts` L718). The teaching is tongue/positioning.
- **emt-075 (arrest after a choking episode)** — tutor chunk `q:emt-075` · QOTD pools · sample-pack Q75: teaches asphyxial pediatric arrest and ventilation weight; no FBAO maneuver.
- **Lab airway/oxygen content** — source `hidden_files/build-tooling/gen_lab.py`, mirrors `files/site/lab-data.js`, `webapp/lib/lab-data.ts`, `files/app/data.js` (LAB blobs): the airway pack is anatomy only — right-mainstem item (*"An aspirated foreign body most often lands in the right mainstem bronchus because it is wider, shorter, and straighter than the left"*), epiglottis, tracheal rings, snoring = tongue; the file's only "thrust" is the **jaw thrust** (gen_lab.py L1074/L1078, unconscious-airway anatomy). The oxygen pack and The Oxygen Path Gate Circuit region carry zero FBAO matches. No maneuver teaching anywhere in the Lab.
- **Glossary** — `webapp/data/glossary.json` + `files/site/glossary.html`: **zero** choking/FBAO terms; the single "obstruct" hit in each is *"unobstructed"* inside the Means of Egress definition (building egress, Exam 66/67). The glossary is silent on FBAO.
- **Flashcards data `files/site/flashcards.js`** — zero matches. **Practicals data `files/site/practicals-data.js`** — zero matches.
- **EMT teaching games FG-21…FG-28** — `hidden_files/EMT Teaching Games Batch - Digestion - 2026-10-18.md`: zero choking/FBAO/thrust mentions; the airway-adjacent assets it inventories are the Anatomy Lab airway labeling pack (anatomy only, above) and The Oxygen Path (no FBAO content). The FG-28 record mentions "foreign body" only as a cause in a lung-sound differential table — no care taught.
- **Design documents** — AI Scenarios Exploration (FBAO named only as an AI-hallucination risk, explicitly deferring to *"the current AHA sequence we key to"*) · Moonshot MS-9 ("a choking call" as a film premise). No teaching in either.

### 8.5 — Not surfaces (checked, dispositioned, not counted)

Internal records and tooling that mention FBAO without teaching it to a student: **EMT Expansion Wave 2 Report** (documents W2-15's drafting history in the *correct* 2025 terms — *"cycles of 5 back blows + 5 abdominal thrusts"*; its flag line *"some EMT course texts still teach abdominal thrusts alone"* is about external texts) · `import_banks.py` L93 (docstring referencing the W2-15 ruling) · `tei-audit.mjs` L324 (a grading check against emt-143, the consistent item) · `webapp/.devdb-tutor.json` (runtime dev store — mirrors served corpus content; it inherits whatever the corpus serves and is not a source). The live bank file `webapp/data/questions/emt.json` is the fifth carrier of emt-062's stem — it is the item itself, §3's flag, out of this addendum's scope.

### 8.6 — Disposition

**NOT CLEAR — one contradiction, three carriers.** The thrusts-only teaching exists in exactly one item (emt-062, §3) and reaches students through exactly two derived surfaces beyond the bank: the **tutor corpus chunk `q:emt-062`** and the **QOTD pool entry (both pool twins)**. Everything else in the estate is consistent or silent — census: tutor corpus 623 chunks (6 FBAO chunks: 1 contradicts, 3 consistent, 2 no-teaching) · QOTD pool 480 entries (5 FBAO entries: 1 contradicts, 2 consistent, 2 no-teaching) · glossary 2 files (0 terms) · Lab source + 3 mirrors (anatomy only) · FG-21…28 designs (0 mentions) · sample/teaser renderings (static sample excludes emt-062; pack page carries only the consistent W2-15). **Eric-pass item, extended:** the emt-062 pass item (§7.1) now expressly covers its two derived carriers — the SME recommendation is unchanged (re-key/re-stem to the alternating 5-back-blows / 5-abdominal-thrusts cycle and rewrite the back-blow dismissal) **plus** re-derivation of the corpus chunk and both QOTD pools in the same pass. One clarification for that pass, so the record is never misread: Eric's Oct 17, 2026 Wave 2 ruling "KEY STANDS" covered the W2-15 flag — W2-15 is emt-143, the *consistent* item. No ruling covers emt-062.
