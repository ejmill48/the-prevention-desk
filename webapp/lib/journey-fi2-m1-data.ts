// FI-II Module 1 journey slice — bodies from Division Increment 3 custody
// (hidden_files/journey-slice-fi2-m1, Batch 2 pins 4/4 MATCH, Dec 21, 2026).
// Objectives: Division seated-objectives draft bd51e94e…, PLI review PASS,
// Eric SME PASS Dec 21, 2026 19:13 PST (objectives). LESSONS: VERIFIED-
// COMPLETE Dec 22, 2026 — L01 cured (module_01_CURED.md, 5,002 B,
// 77ca3315…, 2-line diff) + PLI re-grade PASS; L02/L03 verified-complete
// per Division + PLI. Estate count 3/152. L01/L02 bodies re-seated from
// the cured module file, Dec 22, 2026.
export const FI2_M1_LESSONS = [
 {
  "id": "FI2-M1-L01",
  "title": "Net vs. Gross Floor Area & Occupant Load Totals",
  "body": "# ICC Fire Inspector II Flagship Academy \u2014 Module 1: Complex Means of Egress & Occupant Load Engineering\n\n**Pinned Code Authority:** 2021 International Fire Code (IFC) & 2021 International Building Code (IBC) \u2014 strictly separated from NFPA standards.\n**Verification Discipline:** Exact section/table numbers and local amendments are explicitly tagged `[UNVERIFIED]` until verified against your adopted jurisdiction's licensed 2021 ICC volumes.\n\n---\n\n## 1.1 Why Edition Pinning Matters Before Measuring a Single Wall\nA Fire Inspector II never relies on memory alone when auditing complex egress. Occupant load factors, sprinkler exceptions, and corridor capacity rules shift between code cycles (for example, 2018 \u2192 2021 \u2192 2024). Before stepping onto a floor plate, confirm the jurisdiction's adopted code year (here pinned to **2021 IFC / IBC**) and verify whether the inspection covers new construction, tenant improvement, or existing maintenance conditions.\n\n## 1.2 Net vs. Gross Floor Area & Multi-Space Occupant Load Computation\nEvery space inside a complex occupancy is evaluated according to its actual functional use, not just the tenant's business name:\n1. **Net Floor Area** excludes fixed walls, structural shafts, permanent corridors, restrooms, and mechanical rooms\u2014commonly applied to concentrated or unconcentrated assembly seating (`2021 IFC/IBC Ch. 2 & Table 1004.5 [UNVERIFIED]`).\n2. **Gross Floor Area** includes interior partition thickness and accessory circulation within the outer walls\u2014commonly applied to commercial kitchens, storage rooms, and business offices (`2021 IFC/IBC Table 1004.5 [UNVERIFIED]`).\n3. **PRACTICE CONVENTION (not code text):** Fractional occupants per space are rounded UP when computing required egress capacity as a practice convention; no Ch. 10 code text stating an always-round-UP rule is cited for this convention, and a specific table rule, where one applies, governs.\n\n### Worked Example 1A \u2014 Cascade Banquet Hall & Catering Suite (72 ft \u00d7 54 ft footprint = 3,888 sq ft main hall + 300 sq ft rear stock)\nAssume a remodeled, fully sprinklered assembly suite divided into three functional zones:\n- **Main Banquet Floor (unconcentrated tables & chairs):** `3,240 sq ft net \u00f7 15 sq ft/occupant [UNVERIFIED]` = **216 occupants** (exact).\n- **Commercial Catering Kitchen:** `648 sq ft gross \u00f7 200 sq ft/occupant [UNVERIFIED]` = `3.24` \u2192 rounds up to **4 occupants**.\n- **Back-of-House Storage:** `300 sq ft gross \u00f7 300 sq ft/occupant [UNVERIFIED]` = **1 occupant**.\n- **Combined Suite Occupant Load:** `216 + 4 + 1 =` **221 occupants**.\n",
  "practiceItemCount": 3,
  "objectives": [
   "Confirm, before beginning a complex-egress audit, the jurisdiction's adopted code edition (pinned here to 2021 IFC / IBC) and the inspection type \u2014 new construction, tenant improvement, or existing maintenance conditions.",
   "Distinguish net floor area from gross floor area, and classify each space by its actual functional use \u2014 not the tenant's business name \u2014 when selecting the area basis for its occupant-load computation.",
   "Compute a multi-space occupant load by dividing each space's floor area by its occupant load factor (Table 1004.5 [UNVERIFIED]), rounding fractional occupants up per space, and summing the per-space loads \u2014 in the body's worked form, 216 + 4 + 1 = 221 occupants."
  ],
  "objectivesState": "Objectives SME-passed (Eric, Dec 21, 2026) \u00b7 lesson VERIFIED-COMPLETE (Division cure + PLI re-grade PASS, Dec 22, 2026)"
 },
 {
  "id": "FI2-M1-L02",
  "title": "Exit Count & Diagonal Separation",
  "body": "## 1.3 Exit Count & Diagonal Separation Geometry (1/2 vs. 1/3 Diagonal Rule)\nWhen a space requires two exits (triggered by occupant load or common-path travel limits under `2021 IFC/IBC Ch. 10 [UNVERIFIED]`), those exits must be separated so a single localized fire cannot block both paths simultaneously:\n$$D = \\sqrt{L^2 + W^2}$$\n- **Unsprinklered spaces:** minimum separation $\\ge \\frac{1}{2} D$ (`2021 IFC/IBC Sec. 1007.1.1 [UNVERIFIED]`).\n- **Fully sprinklered spaces (NFPA 13 system per IFC 903.3.1.1 or 903.3.1.2):** minimum separation $\\ge \\frac{1}{3} D$ (`2021 IFC/IBC Sec. 1007.1.1 [UNVERIFIED]`).\n\n### Worked Example 1B \u2014 Diagnosing a Field Remoteness Violation\nThe Cascade Banquet Hall interior room measures **72 ft along Side A/C** and **54 ft along Side B/D**:\n1. **Diagonal:** $D = \\sqrt{72^2 + 54^2} = \\sqrt{5184 + 2916} = \\sqrt{8100} =$ **90.0 ft**.\n2. **Unsprinklered requirement (1/2 D):** $90.0 \\div 2 =$ **45.0 ft** minimum separation.\n3. **Sprinklered requirement (1/3 D):** $90.0 \\div 3 =$ **30.0 ft** minimum separation.\n4. **Field Observation:** Both double-leaf exit doors on Side C are measured **18.0 ft** apart (edge-to-edge closest points).\n5. **Determination:** **NON-COMPLIANT.** Even with full automatic sprinkler protection, the doors fall **12.0 ft short** (`30.0 - 18.0 = 12.0 ft`) of the 30.0 ft minimum separation.\n",
  "practiceItemCount": 10,
  "objectives": [
   "Determine when a space requires two exits, by occupant load or common-path travel limits (2021 IFC/IBC Ch. 10 [UNVERIFIED]).",
   "Calculate the maximum diagonal of a rectangular space, D = \u221a(L\u00b2 + W\u00b2).",
   "Apply the minimum exit-separation rule \u2014 at least 1/2 the diagonal unsprinklered, at least 1/3 the diagonal where fully sprinklered (\u00a71007.1.1 [UNVERIFIED]) \u2014 and judge a measured separation compliant or non-compliant, quantifying any shortfall."
  ],
  "objectivesState": "Objectives SME-passed (Eric, Dec 21, 2026) \u00b7 lesson VERIFIED-COMPLETE (Division cure + PLI re-grade PASS, Dec 22, 2026)"
 },
 {
  "id": "FI2-M1-L03",
  "title": "Capacity & Width Checklist",
  "body": "## 1.4 Egress Door Width Capacity Check\nUsing the standard non-stairway level component width factor (`0.2 in./occupant` baseline \u2014 check `2021 IFC Sec. 1005.3.2 [UNVERIFIED]` for sprinkler/voice-alarm exceptions):\n- **Required Clear Egress Width:** `221 occupants \u00d7 0.2 in./occupant =` **44.2 inches**.\n- **Provided Clear Width (Two 32-inch clear leaf openings):** `32 + 32 =` **64.0 inches** (surplus `+19.8 inches`).\n- **Inspector II Insight:** Passing total width (`64.0 in. >= 44.2 in.`) does **NOT** cure a remoteness/diagonal separation failure (`18.0 ft < 30.0 ft`) or an obstructed Side C exterior exit discharge! Each egress requirement must pass independently.\n\n## 1.5 Field Decision Checklist\n- Measure actual clear door leaf width (stop-to-face of door open 90\u00b0), not nominal door slab width.\n- Walk outside Side C to verify the exit discharge leads continuously to a public way without pallets, dumpsters, or locked perimeter gates.\n- Never apply NFPA 101 occupancy factors inside an ICC 2021 IFC/IBC inspection report.\n",
  "practiceItemCount": 6,
  "objectives": [
   "Calculate required clear egress width by multiplying the occupant load by the level-component width factor (0.2 in./occupant baseline, \u00a71005.3.2 [UNVERIFIED]) and compare the result against the provided clear width.",
   "Explain why each egress requirement \u2014 width capacity, exit remoteness/separation, and exit discharge \u2014 must pass independently: a passing total width does not cure a separation failure or an obstructed discharge.",
   "Perform the field decision checks: measure actual clear door-leaf width stop-to-face with the door open 90\u00b0 (never nominal slab width); verify the exit discharge leads continuously to a public way, unobstructed; and keep NFPA 101 occupancy factors out of an ICC 2021 IFC/IBC inspection report."
  ],
  "objectivesState": "Objectives SME-passed (Eric, Dec 21, 2026) \u00b7 lesson VERIFIED-COMPLETE (Division cure + PLI re-grade PASS, Dec 22, 2026)"
 }
] as const;
