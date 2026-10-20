# PR-1 Accuracy Smells — Research Results — 2026-10-18

*Verification lane for the four accuracy smells flagged (not adjudicated) by the Panel-After-Build Gate walk on PR-1 (`Panel-After-Build Gate - PR-1 - 2026-10-18.md`, §6). Per Eric's hunt rule, each smell was researched to a verified fact against a primary source before any verdict. Surfaces read at HEAD `833d548`. Nothing was edited — this file is the only write.*

**Verdicts at a glance**

| # | Flag | Verdict | Owner of any fix |
|---|---|---|---|
| 1 | HMA 2 Step 2 small-spill parenthetical | **CORRECT-TO** — figures right, framing wrong (omits "release"; truncates the large-spill definition) | Eric (passed sheet text) |
| 2 | Test Day "FIRST TEST and RE-TEST columns" | **STANDS** — verified on the WA form itself (one spelling note: the form prints "RETEST") | Manager (Desk copy) — optional micro-fix |
| 3 | Both sheets' "map one-to-one" edition-note phrase | **CORRECT-TO** — the JPR parallel is real and verified; "one-to-one" overstates it into identity | Eric (passed sheet text) |
| 4 | HazMat desk page CFRI eligibility sentence | **STANDS** — accurate against NFPA's own eligibility text and NFPA 1030 §6.1.3.2 | Manager (Desk copy) — optional completion only |

---

## 1. HMA 2, Step 2 — "(small: 55 gallons / 208 liters or less; large: more)"

**Flagged line (verbatim, HMA 2 Step 2):** "…the downwind protective action distance for your spill size (small: 55 gallons / 208 liters or less; large: more) and your time of day…"

**Primary source — ERG 2024, "How to Use Table 1 – Initial Isolation and Protective Action Distances," pp. 287–288, step (3)** (read in the official ERG 2024 PDF, HHS CHEMM-hosted copy of the PHMSA book):

> "Determine if the incident involves a SMALL or LARGE spill and if it is DAY or NIGHT. **A SMALL SPILL consists of a release of 208 liters (55 US gallons) or less.** This generally corresponds to a spill from a single small package (for example, a drum), a small cylinder, or a small leak from a large package. **A LARGE SPILL consists of a release of more than 208 liters (55 US gallons).** This usually involves a spill from a large package, or multiple spills from many small packages."

**Findings:**
- The figures are right: 55 gal / 208 L is the book's threshold (consistent with the PR-3 tie-break's verified "≤55 gal," ERG p. 288).
- **The framing is wrong in the way the panel's Recruit suspected.** The book measures **the release** — what came out — and then *generally corresponds* that to a package/leak type (single small package · small cylinder · small leak from a large package). The Desk's parenthetical drops the operative word "release," leaving a bare quantity a student can misread as container size or container capacity. The book's test is neither: it is the amount released.
- **"large: more" truncates the book's definition** (a release of *more than* 208 L / 55 gal, usually from a large package or multiple spills from many small packages).
- **Liquids vs. solids: ERG 2024's Table 1 definition carries no split.** It states a single volume threshold; Table 1 lists toxic-inhalation materials (gases/liquids). The "660 lb (300 kg) for solids" figure circulating in training decks is **not** in ERG 2024's definition and must not be imported as the book's text.
- **Station stakes:** WA's own Skill Sheet 2, Step 5 (packet, form 3000-420-066 (2/20)) grades the candidate on exactly this: *"Use DOT ERG to identify and describe difference between large and small spills."* A student who quotes the Desk's shorthand at the station has a number but not the distinction the evaluator is scoring.

**VERDICT: CORRECT-TO** (Eric's pass — passed sheet text):

> Replace: `(small: 55 gallons / 208 liters or less; large: more)`
> With: `(small spill: a release of 55 gallons / 208 liters or less — generally a single small package, a small cylinder, or a small leak from a large package; large spill: a release of more than that)`

**Surfaces carrying the line:** generator `gen_practicals.py` (tmp-build, line 186) → `files/site/practicals-data.js` (PRACDATA, HMA 2) · `files/app/data.js` (PRACP, HMA 2) · `webapp/lib/practicals-data.ts:114` · draft master `files/practicals/drafts/HMA-2 - Initiate Protective Actions - DRAFT.md:26`.

**Related instance, same compression, same batch (flagged for the same pass, not a separate verdict):** the ERG drill's Round C card C1 prompt reads "Small spill (55 gal / 208 L or less)" (draft: "small spill (≤55 gal / 208 L)"). The figure is right; if Eric adopts the framing fix, the drill prompt should take the same "release" framing — e.g., "Small spill — a release of 55 gal / 208 L or less."

---

## 2. Test Day — "every step is a pass or a fail, printed on the sheet in FIRST TEST and RE-TEST columns"

**Flagged line (verbatim, Test Day, "The shape of the day"):** "Each station is scored step by step against the published skill sheet: every step is a pass or a fail, printed on the sheet in FIRST TEST and RE-TEST columns, and the evaluator works the sheet in front of you." A second passage on the same page: "The published sheet carries a RE-TEST column beside the FIRST TEST column…"

**Primary source — the WA packet itself:** *Skill Sheets — Hazardous Materials Awareness, NFPA 1072 Ch. 4 (2017 Ed.)*, Washington State Patrol, Fire Protection Bureau, **form 3000-420-066 (2/20)** — the exact PDF both sheets link to (wsp.wa.gov), downloaded and read in full for this check. **Both** skill sheets (Skill Sheet 1 = HMA 1; Skill Sheet 2 = HMA 2) print, beside the TASK STEPS column, a two-attempt header row:

> **FIRST TEST** — Pass · Fail | **RETEST** — Pass · Fail

— with a Pass/Fail pair for every numbered step, an "Overall Skill Sheet Score" row, "Retest Approved by" and a Retest Evaluator signature block in the footer. The Desk's own dossier record (`files/Practicals - Process Dossiers and Section Design - 2026-10-17.md`, lines 35/48/168) records the same format, but this verdict rests on the form itself, not the dossier.

**VERDICT: STANDS.** The claim about the form's physical layout is true: per-step Pass/Fail printed under FIRST TEST and RETEST column groups, on both sheets.

**One spelling-precision note (manager's Desk copy — Test Day is not a passed sheet):** the form spells the column **RETEST**, one word; the Desk prints "RE-TEST." Optional micro-fix, for exactness when naming the form's columns:
- "…printed on the sheet in FIRST TEST and **RETEST** columns…"
- "The published sheet carries a **RETEST** column beside the FIRST TEST column…"

**Surfaces carrying the line:** `files/site/hazmat-awareness-test-day.html:23` (+ the retest passage at :31) · `webapp/app/cert/hazmat-awareness/test-day/page.tsx:34` and `:72`. The app carries no Test Day text of its own.

---

## 3. Both sheets' edition notes — "whose JPRs map one-to-one onto the packet's"

**Flagged line (verbatim, both edition notes):** HMA 1 — "This sheet is written to the current standard, NFPA 470 (2022), Chapter 5 (§5.2.1 · §5.4.1), whose JPRs map one-to-one onto the packet's." HMA 2 — the same clause at "(§5.3.1)."

**Verification — the parallel is real:**
- **NFPA 470 (2022), published table of contents** (standards listings of the standard itself): Chapter 5 is titled *"Professional Qualifications for Hazardous Materials/WMD Awareness Level Personnel (NFPA 1072)"* and contains exactly three JPR sections: **5.2 Recognition and Identification · 5.3 Initiate Protective Actions · 5.4 Notification**. The Pro Board's NFPA 470 Ch. 5 accreditation matrix confirms exactly three JPRs — 5.2.1, 5.3.1, 5.4.1 (5.4.1: "Initiate required notifications at a hazardous materials/WMD incident… so that the notification process is initiated and the necessary information is communicated").
- **The packet (primary, read in full):** NFPA 1072 (2017) Ch. 4 carries the same three JPRs — **4.2.1/4.4.1** (cover matrix: "Recognition, Identification, and Notification") and **4.3.1** ("Initiate Protective Actions").
- The pairing is exact and in the same order with parallel numbering: **5.2.1 ↔ 4.2.1 · 5.3.1 ↔ 4.3.1 · 5.4.1 ↔ 4.4.1** — recognition/identification, protective actions, notification. NFPA 470 Ch. 5 is, by its own title, the NFPA 1072 pro-qual chapter carried into the consolidated standard.

**Why it still doesn't stand as printed:** "map one-to-one," unqualified, asserts an *identity* — and two things are not identical. (1) The 470 JPR statements were redrafted in the consolidation; their wording and requisite knowledge/skills detail differ from 1072's, and the Desk prints no crosswalk a reader could check (the panel Captain's test: "if there's a crosswalk, the claim is earned; if it's a summary judgment, soften it"). (2) Washington grades from its own sheets — 8 steps on HMA 1, 5 on HMA 2 — not from either standard's JPR text; the sheets already say so ("Your state's packet governs where it differs from this sheet"). The verified, defensible claim is the **parallel**, and it is strong enough stated plainly.

**VERDICT: CORRECT-TO** (Eric's pass — passed sheet text; the same replacement string fits both notes verbatim):

> Replace: `whose JPRs map one-to-one onto the packet's`
> With: `whose three Awareness JPRs parallel the packet's — the same duties, in the same order (recognition and identification · protective actions · notification)`

**Surfaces carrying the line:** generator `gen_practicals.py` (lines 73, 81) → `files/site/practicals-data.js` (both notes) · `files/app/data.js` (PRACM HMA 1 note + PRACP HMA 2 note) · `webapp/lib/practicals-data.ts:22` (HMA 1) and `:99` (HMA 2) · draft masters `files/practicals/drafts/HMA-1 … - DRAFT.md` and `HMA-2 … - DRAFT.md` edition notes.

**Implementation note for the manager (not an edit made here):** the generator's fail-closed ship gate (`gen_practicals.py:426`) currently *requires* the string "map one-to-one" to be present in each note. If Eric accepts the correction, the gate string must be updated in the same change or the build will fail closed on the corrected text — by design.

---

## 4. HazMat Awareness desk page — the CFRI eligibility sentence

**Flagged line (verbatim):**
- Static site (`files/site/hazmat-awareness.html:28`, "Who needs it" card): "Every firefighter recruit — HazMat Awareness is part of the certification stack academies build into Firefighter I. It is also an eligibility building block beyond the fireground: **NFPA 470 §5.2 HazMat/WMD awareness is an eligibility input for NFPA's Certified First Responder Inspector (CFRI).**"
- Webapp variant (`webapp/app/cert/hazmat-awareness/page.tsx:80`): "NFPA 470 §5.2 are an eligibility input for NFPA CFRI."
- The app does not carry the sentence.

**Primary sources:**
1. **NFPA, *CFRI Program Overview V1, 2026*, "Eligibility Requirements" (p. 4)** — verbatim: *"A candidate for the CFRI certification must have a high school diploma or the equivalent and training on recognizing and identifying hazardous materials/WMD before being allowed to sit for the exam."*
2. **NFPA 1030 (2024), §6.1.3.2** (per NFPA's TerraView record of the standard): the first responder inspector candidate *"shall meet the job performance requirements of Section 5.2 of NFPA 470."* The standard itself names NFPA 470 §5.2 — the exact section the Desk cites — as a candidate requirement for the credential.
3. **Practice corroboration:** NH Fire Academy's NFPA 1030 First Responder Inspector course lists as prerequisites "Hazardous Materials Awareness, fulfilled by one of the following: NFPA 470 Hazardous Materials Awareness Level Responder · AWR160 WMD/Terrorism Awareness for Emergency Responders · Any course meeting the requirements of 29 CFR 1910.120(q)(6)(i)" — plus a high school diploma or equivalent.
4. **Record cross-check (same NFPA overview):** the CFRI facts of record verify — 73 multiple-choice questions · 3-hour limit · open book · practicum of ten activities (3 Administrative / 1 Legal / 6 Field Inspection) per NFPA 1030 Ch. 6.

**VERDICT: STANDS — accurate.** Hazmat/WMD recognition-and-identification training is one of CFRI's two eligibility inputs (the other is the diploma/equivalent), and NFPA 1030 grounds it in NFPA 470 §5.2 by section number. "An eligibility input" claims exactly that and no more. The sentence is mildly *incomplete* only in that it doesn't enumerate the diploma co-requirement — which it never purports to do — so no correction is required for accuracy.

**Optional precision upgrade (manager's Desk copy, not required):** "CFRI eligibility takes two inputs: a high school diploma or equivalent, and training in recognizing and identifying hazardous materials/WMD — NFPA 1030 points candidates at the NFPA 470 §5.2 competencies." Separately, the webapp variant's grammar ("§5.2 are an eligibility input") is a copy-edit item, not an accuracy defect.

---

## Routing summary

- **To Eric's next accuracy pass (passed sheet/drill text):** Item 1 (HMA 2 Step 2 parenthetical — exact replacement above; plus the drill C1 prompt's related shorthand) · Item 3 (both edition notes — one replacement string, both notes; the generator's ship-gate string rides with the change).
- **Manager's Desk copy (no Eric gate):** Item 2 (stands; optional RETEST spelling micro-fix, two passages × two surfaces) · Item 4 (stands; optional two-input completion + webapp grammar copy-edit).
- **No item was unverifiable.** Every verdict rests on a primary source read for this check: the ERG 2024 book itself, the WA packet PDF the sheets link to, NFPA 470's published contents + the Pro Board accreditation matrix, and NFPA's CFRI Program Overview + NFPA 1030 §6.1.3.2.
