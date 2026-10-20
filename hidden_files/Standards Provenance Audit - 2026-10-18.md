# Standards Provenance Audit — The Prevention Desk

**Date:** 2026-10-18 · **Auditor:** Standards Provenance Audit (read-only pass; no files edited, no builds run)
**Rule audited against:** Eric's standards rule, Oct 18, 2026 — *"Fire should be held to IFSTA standards. ICC fire inspectors, ICC standards. NFPA certified fire inspector — NFPA standards."* Formalized as the two-layer map: **the governing authority decides the answer; the study text teaches toward it.** Firefighter I/II + Driver/Operator = IFSTA teaching line (Essentials 8th ed.; PADO for D/O) keyed to NFPA 1010 JPRs, with WA SFMO practical packets printing their own basis (NFPA 1001, 2019) unblurred. ICC Fire Inspector I/II (Exams 66/67) = 2021 IFC/IBC govern, IFSTA FICE 9th ed. is ICC's own listed study text. NFPA CFI (1030 Ch. 7) + CFI-I pipeline (1031 legacy) = NFPA standards govern (NFPA 1/13/25/72/101 per blueprint). EMT = NREMT test-plan domains + current clinical guidelines. HazMat = NFPA 470 + current ERG.

## Sampling method

- **Full citation census (not a sample):** every one of the 550 question records across all seven bank files (`cfi`, `emt`, `ff1`, `ff2`, `fi1`, `fi2`, `fi2-timed`) had its citation field machine-checked for presence and governing-authority match.
- **Stratified deep reads** on top of the census: items read in full (stem, key, explanation, citation) across every domain of every bank — FF-I (organization, fire behavior, construction, SCBA, ladders, water supply, ventilation, overhaul, forcible entry, HazMat interface), FF-II (command, foam, extrication, pre-incident planning, cause/origin, hose testing, hydraulics), EMT clinical cluster (all AHA-bearing items plus CPR/resuscitation, oxygen, stroke, hemorrhage samples), CFI (all IFSTA-bearing and all multi-standard items), ICC (all NFPA-bearing and all IFSTA-bearing items).
- **Glossary:** 14/14 entries read in full. **PR-3 drafts:** 4/4 files read in full. **Tutor corpus:** full manifest census (623 chunks) plus a read of the boundary code (`grounding.ts`, `service.ts`, `guard.ts`, `usage.ts`). **Lab:** full structure/pairing census of `webapp/lib/lab-data.ts` and its generator, with content spot-reads. **Public claims:** `webapp/lib/certs.ts`, home/FAQ copy, About, Products, cert pages, HazMat and Driver/Operator pages.

## Verdicts at a glance

| Desk / surface | Verdict |
|---|---|
| Firefighter I bank (150) | **PROVENANCE CLEAN** |
| Firefighter II bank (50) | **PROVENANCE CLEAN** |
| Driver/Operator (no bank yet; public copy + Lab-K) | **PROVENANCE CLEAN** (Lab traceability under F-8) |
| ICC Fire Inspector I bank (50) | **PROVENANCE CLEAN** |
| ICC Fire Inspector II — main bank (50) | **PROVENANCE CLEAN** |
| ICC Fire Inspector II — timed bank (50) | **FINDINGS** (F-1, F-2) |
| NFPA CFI-I bank (50) | **FINDINGS** (F-3 — traceability, not contamination) |
| EMT bank (150) | **FINDINGS** (F-9 — minor traceability only; no wrong or superseded keys found) |
| HazMat Awareness — PR-3 Practicals drafts | **PROVENANCE CLEAN** (draft, gated; 7 pre-existing disclosed flags carried) |
| Lab packs (cross-desk) | **FINDINGS** (F-8) |
| Glossary | **FINDINGS** (F-4, F-5; citation-null also in F-6) |
| Tutor corpus boundaries | **FINDINGS** (F-6, F-7) |
| Customer-facing provenance claims | **FINDINGS** (F-10 — one overbroad claim family; the rest of the copy separates ICC/NFPA unusually well) |

**Total findings: 10.** No bank item was found whose *key* rests on the wrong governing authority. Every finding is a provenance/traceability defect — a missing, incomplete, or mislabeled citation, or a corpus boundary that lets one desk's authority ground another desk's answers.

---

## Findings

### F-1 — FI-II timed bank: six items ship with `citation: null`
- **Items:** `fi2-timed-009` (P.A.S.S.), `fi2-timed-031` ("shall" = mandatory), `fi2-timed-032` (AHJ = local enforcing official), `fi2-timed-033` (first complaint step: verify and document), `fi2-timed-036` (inspection records written, dated, retained), `fi2-timed-038` (inspector accepts nothing of value).
- **Problem:** These are the only six null citations in the entire 550-record corpus (census-verified: every other bank is 100% cited). The keys themselves are correct and authority-neutral; the defect is that provenance is absent — a customer cannot trace the answer to the governing source, and the tutor inherits the same null (see F-6/F-7 pattern).
- **Fix:** Add the governing citation to each: the applicable 2021 IFC provision where one exists (e.g., IFC Ch. 1 scope/administration and §202 definitions for 031/032), otherwise the ICC-listed teaching citation (IFSTA FICE 9th ed., administration/procedure/ethics material) for 009/033/036/038. Do not leave any timed-bank citation null.

### F-2 — FI-II timed bank: `fi2-timed-003` cited only to NFPA 13; governing ICC layer missing
- **Item:** `fi2-timed-003` — storage clearance below sprinkler deflectors, key 18 in. Citation reads only *"NFPA 13 (storage clearance below deflectors)."*
- **Problem:** The key is right and NFPA 13 sits inside the ICC sprinkler framework by reference, so this is **not** contamination — but under the two-layer rule an ICC item may not rest on the referenced standard alone; the citation must also name the governing ICC sprinkler provision. Contrast `fi2-timed-027` (hood suppression, semiannual), which does it correctly: *"NFPA 17A / NFPA 96 via 2021 IFC §904."*
- **Fix:** Re-cite `fi2-timed-003` in the `fi2-timed-027` pattern — governing 2021 IFC sprinkler/storage provision first, NFPA 13 as the referenced standard behind it. (Verify the exact IFC subsection at fix time; this audit does not invent one.)

### F-3 — CFI-I bank: three items cite only the study text, no governing NFPA anchor
- **Items:** `cfi-010` (inspection arrival/introduction), `cfi-011` (reinspection file-review preparation), `cfi-012` (gifts/professional ethics). Each cites **only** *IFSTA, Fire Inspection and Code Enforcement, 8th ed.*
- **Problem:** Traceability, not contamination — the keys are generic professional practice and no ICC provision decides them. But on the NFPA desk the study text is the teaching layer; each item should also carry its governing NFPA 1031 JPR citation, the way `cfi-001` correctly pairs NFPA 1031 §4.2.1 with the same IFSTA text.
- **Fix:** Add the applicable NFPA 1031 (2014) JPR citation to all three items, keeping IFSTA FICE 8th ed. as the secondary teaching citation.

### F-4 — Glossary: "ITM" labeled to the wrong desk's authority
- **Entry:** `ITM` — tested label reads **"CFI-I · IFC Chapter 9."**
- **Problem:** The label puts an ICC chapter on the NFPA desk. For CFI-I, the substantive ITM authorities are the NFPA standards — NFPA 25 (water-based systems), NFPA 72 (alarms), NFPA 10 (extinguishers). IFC Chapter 9 is the ICC route to the same systems. As printed, the glossary blurs exactly the line Eric's rule draws.
- **Fix:** Re-label to the NFPA authorities (e.g., "CFI-I · NFPA 25 / 72 / 10"), or split the label by desk the way the entry's own definition (alarms, sprinklers, extinguishers) already implies.

### F-5 — Glossary: "Deflector Clearance" dual label overstates the ICC source
- **Entry:** `Deflector Clearance` — tested label reads **"CFI-I · NFPA 13 / IFC Chapter 32."**
- **Problem:** The 18-inch clearance rule itself lives in NFPA 13. IFC Chapter 32 governs high-piled storage — context where the rule bites, not a co-governing source for the general definition as printed.
- **Fix:** Label NFPA 13 as the governing source; demote IFC Ch. 32 to a context note ("applied in high-piled storage, IFC Ch. 32") or drop it from the tested label.

### F-6 — Tutor corpus: glossary chunks carry no citation and are tagged to all six certs
- **Chunks:** all 14 `g:*` glossary chunks in `webapp/data/tutor/corpus.json` — `certs: ['fi1','fi2','cfi','ff1','ff2','emt']`, depth `member`, `citation: null`.
- **Problem:** These are inspector-family terms (IBC Ch. 10 occupant load, IFC Ch. 35 hot work, IFC §3504 fire watch…). Because `visibleChunks` does not apply the cert-context exclusion to non-question member chunks, and `chunkAllowed` passes a chunk if it matches **any** cert in its list, ICC/NFPA inspector definitions can ground tutor answers in FF and EMT contexts, with no citation attached for the answer to show.
- **Fix:** Tag glossary chunks to the inspector family only (fi1/fi2/cfi), and populate each chunk's citation from the glossary entry's tested label — after F-4/F-5 correct those labels.

### F-7 — Tutor corpus: paid ICC lookup-drill chunks are tagged to the CFI desk ⚠ worst finding
- **Chunks:** `d:lookup-drills-full-30:0` through `:6` — content built explicitly on **2021 IFC/IBC** lookup drills — tagged `certs: ['fi1','fi2','cfi']`, depth `packet`, `citation: null`.
- **Problem:** This is the audit's one true cross-authority boundary breach. A CFI owner satisfies the any-cert allowance in `chunkAllowed`, so ICC code-drill material can be retrieved as grounding for a CFI-context tutor answer at paid depth — ICC provisions teaching toward an NFPA credential whose answers are supposed to be decided by NFPA 1/13/25/72/101. It is a boundary risk, not a proven wrong answer: the grounding validator only accepts citations present in retrieved chunks, and these chunks carry none, which narrows (but does not eliminate) the chance of an ICC section being asserted in a CFI answer.
- **Fix:** Remove `cfi` from these chunks' cert tags (keep fi1/fi2), or split the drill set by governing authority with a separately authored NFPA-standards drill set for the CFI desk. Do not reframe ICC drills as CFI governing material.

### F-8 — Lab packs: no structured provenance; closers untraced (one exception)
- **Surface:** `webapp/lib/lab-data.ts` (14 Lab units: ladder, SCBA, hose/nozzles, PPE, skeleton, airway, Oxygen Path circuit, Pump Panel, Aerial, Mobile Water Supply + water-shuttle sequencer, 3 Radio Reports scenarios).
- **Problem:** The Lab data model has **no citation/provenance field at all**. Provenance exists only as prose pairlines — and those are uneven: Driver/Operator packs name their WA SFMO packet forms (3000-420-113 / -231 / -227; the sequencer names packet §§10.2.1–10.2.3), and FF/EMT packs name the skill-sheet or station they pair to, but no pack names its governing standard (NFPA 1010 / NFPA 470 / NREMT–AHA) in the data. Pack closers are authored inline with no item IDs and no citations, so they cannot be traced to a bank item or an authority. The single exception proves the standard is achievable: the Oxygen Path circuit's closer is drawn **verbatim from the live EMT bank** (`emt-002, emt-003, emt-005, emt-008, emt-009`, enforced by the generator). Note also Eric's reserved accuracy passes on the Lab batches are still owed — provenance-clean would not equal content-passed, and this finding is about traceability only.
- **Fix:** Add a `citation`/provenance field to the Lab data model (governing standard + JPR/competency per pack), give every closer item either a bank ID or an explicit authority citation, and extend the Oxygen Path verbatim-from-bank rule (or an equivalent citation rule) to all closers.

### F-9 — EMT bank: clinical citations don't pin the guideline edition; test plan unnamed in item citations (minor)
- **Scope:** All 150 EMT items are cited (140 to the National EMS Education Standards; 30 also to AHA guidance). No item was found keyed to superseded clinical guidance — spot-verified current: post-ROSC SpO₂ ≈ 90–98% (`emt-014`, explanation explicitly flags it as the current AHA target), adult rescue breaths every 6 s (`emt-005`), compressions 100–120/min at 2–2.4 in (`emt-011`), two-rescuer child CPR 15:2 (`emt-019`), titrated rather than automatic high-flow oxygen (`emt-059`), and the BVM multi-select (`emt-132`) keys the hyperventilation option as the *wrong* answer. The bank's domains do match the current NREMT test-plan domains, and product copy says so.
- **Problem (traceability only):** Item citations read "AHA Guidelines" with no edition/year, so currency cannot be verified from the citation itself — the same edition-discipline gap the PR-3 flags police on the HazMat desk. And no item citation names the NREMT test plan, so the test-plan layer of Eric's EMT map is documented only in product copy, not in the bank's own provenance.
- **Fix:** Pin the edition in clinical citations (e.g., "AHA Guidelines for CPR & ECC (2025)") at the next EMT citation pass, and add the NREMT test-plan domain to each item's citation or metadata.

### F-10 — Public claims: the universal-citation claim family overstates what the corpus currently proves
- **Claims:** About — *"a citation on everything"*; FAQ/home — *"each one citing its code section" / "original questions written to the official exam blueprints… with a section citation"*; site/app footers and index — *"a code citation on every answer," "every question is keyed to the code section your exam actually tests."*
- **Problem:** Two mismatches. (1) F-1's six null citations falsify "on everything / on every answer" today. (2) "Code section" misdescribes the EMT bank, whose citations are education-standards topics and AHA guidance, not code sections — the claim blurs which authority governs the EMT desk. The rest of the public copy is **clean and often exemplary**: `certs.ts` and the cert pages separate the current NFPA CFI (1030) facts from the legacy CFI-I product with an explicit pipeline note; the Practicals copy prints the WA SFMO NFPA 1001 (2019) packet basis and the NFPA 1010 (2024) framework side by side and says the Desk "never blurs them"; the Driver/Operator page does the same for NFPA 1002/PADO 3rd ed. vs. NFPA 1010/PADO 4th ed.; FI-I/FI-II facts correctly name 2021 IFC/IBC + IFSTA FICE 9th ed.
- **Fix:** After F-1 is fixed, reword the family to what is true on every desk: *"every question carries a source citation — the code section, the standard, or the clinical guideline it was written from."* Until F-1 lands, the universal wording should not ship.

---

## Desk-by-desk detail (clean desks — evidence)

**Firefighter I (150) — CLEAN.** Census: 150/150 cite NFPA 1010. Secondary standards appear only alongside a 1010 JPR anchor (e.g., `ff1-076` hydrant flow colors: NFPA 1010 §6.3 + NFPA 291 — and the explanation itself warns NFPA 291 marking is recommended practice, not universal). HazMat-interface items (`ff1-135`, `ff1-140`) stay anchored to NFPA 1010 awareness competencies with NFPA 470/ERG as the referenced layer. No item keyed outside the IFSTA/JPR line was found.

**Firefighter II (50) — CLEAN.** 50/50 cite NFPA 1010; topic standards (NFPA 11 foam, NFPA 1006, NFPA 1930 hose testing) always paired with the Ch. 7 JPR anchor.

**Driver/Operator — CLEAN.** No bank exists yet (desk honestly labeled "in development," no prices). Public copy is the model the map asks for: WA SFMO packet basis (NFPA 1002 lineage, PADO 3rd ed.) and the current national basis (NFPA 1010 Ch. 11–17, PADO 4th ed.) printed as two true-at-once facts, never blurred. Lab-K packs pair to named WA SFMO packet forms. (Lab data traceability: F-8.)

**ICC Fire Inspector I (50) — CLEAN.** 43/50 carry ICC/IFC/IBC citations; the IFSTA FICE 9th-ed. citations sit on the opening administration/procedure items, which is correct — FICE 9th ed. is ICC's own listed study text, the teaching layer. The one NFPA-bearing item, `fi1-017` (extinguisher monthly inspection), cites **2021 IFC §906.2 (referencing NFPA 10)** — an ICC-adopted reference, not contamination. `fi2-050`-equivalent risk does not arise here.

**ICC Fire Inspector II, main bank (50) — CLEAN.** 49/50 cite 2021 IFC/IBC. The exception, `fi2-050` (complaint investigation/enforcement procedure), cites IFSTA FICE 9th ed. — teaching layer for procedure, no authority swap. All timed-bank findings are confined to the timed file (F-1, F-2).

**NFPA CFI-I (50) — FINDINGS (F-3).** 47/50 carry an NFPA or NFPA-program citation (NFPA 1031 (2014), NFPA 1 (2021), 13 (2019), 25 (2020), 72 (2019), 101 (2021), 10, 30, and NFPA's CFI-I Program Overview 2025). **No ICC/IFC/IBC citation appears anywhere in the bank** — no CFI item is keyed to ICC code. Verified-clean examples: `cfi-001` (1031 §4.2.1 + IFSTA), `cfi-016` (NFPA 13 §10.2.8.1 + NFPA 1 Ch. 13), `cfi-031` (NFPA 1 Ch. 60 + IFSTA). Only F-3's three teaching-text-only citations mar the desk.

**EMT (150) — FINDINGS (F-9, minor).** No superseded clinical key found; see F-9 for the currency spot-checks and the edition-pinning fix. The one OSHA-bearing item (`emt-090`, bloodborne-pathogen eye exposure) keys to the exposure-control plan under the National EMS Education Standards + OSHA principles — appropriate authority, not contamination.

**HazMat Awareness / PR-3 Practicals — CLEAN (draft, gated).** HMA-1 cites NFPA 470 §5.2.1 and §5.4.1; HMA-2 cites §5.3.1. Both sheets print the edition layers unblurred — current WA SFMO packet keyed to NFPA 470 (2022), earlier packet to NFPA 1072 (2017) Ch. 4, same two stations. The ERG Lookup Drill is built on the ERG's published organization only and reproduces no ERG page text; its chlorine UN1017 small-spill row was verified at drafting against ERG 2024 via NOAA CAMEO (isolate 200 ft; protect 0.2 mi day / 0.9 mi night; small spill ≤55 gal / 208 L). The seven drafting flags (F-1…F-7 in the PR-3 manifest — blank UN1005 figures, print-ERG confirmations, JPR cites resting on the dossier's packet record, no WA HMA packet form number, the 2024-vs-"2020 or 2024" ERG edition call, and one evacuate-vs-shelter phrasing held for Eric's SME ruling) are **disclosed verification gates, not hidden contamination**. PR-3 remains draft-only with zero live-surface presence and cannot land before Eric's accuracy pass. No new findings.

**Tutor corpus — FINDINGS (F-6, F-7).** Otherwise sound: 550 question chunks inherit the bank citations verbatim, question chunks are filtered by cert context and entitlement depth, and cert teaching chunks derive from `certs.ts`. The 52 generic doc chunks tagged to all six certs are study-process/exam-day material — not authority content, not contamination. The two boundary defects are F-6 (glossary) and F-7 (lookup drills).

---

## Worst item found

**F-7 — the paid ICC lookup-drill chunks (`d:lookup-drills-full-30:0`–`:6`) tagged `cfi` at packet depth.** It is the only place in the audited tree where one governing authority's material is wired to ground another credential's answers: 2021 IFC/IBC drill content retrievable as CFI tutor grounding, with no citation attached. It outranks the six null citations (F-1) — those are *absent* provenance on correct keys; F-7 is *crossed* provenance at the exact ICC/NFPA line Eric's rule draws. Worst single bank item: `fi2-timed-003` (F-2), an ICC timed item whose only printed authority is NFPA 13.

## Bottom line

The corpus's keys are disciplined: **zero items found keyed to the wrong governing authority** across 550 records, the full glossary, the Lab content, and the PR-3 drafts. The Desk's provenance problems are all in the *paperwork layer* — six missing citations, one incomplete citation, three teaching-text-only citations, two glossary labels, two tutor boundary tags, an un-instrumented Lab data model, unpinned EMT guideline editions, and one overbroad public claim family. All ten findings are fixable without re-keying a single answer.
