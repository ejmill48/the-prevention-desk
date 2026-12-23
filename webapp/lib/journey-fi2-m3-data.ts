// FI-II Module 3 journey slice — bodies from Division custody
// (hidden_files/journey-slice-fi2-m3, module pin MATCH, Dec 21, 2026).
// Objectives: Division draft, PLI PASS, Eric SME PASS Dec 21, 2026 21:09 PST
// (objectives). LESSONS: VERIFIED-COMPLETE Dec 22, 2026 — PLI 402nd cure
// re-grade PASS ×3 (cured set 825af1b8…/dd0d2fd0…/4ce0baf9…, §5004.2.2.3
// containment cure in L03) + Eric lesson-grain SME pass Dec 22, 2026
// 16:12 PST. Estate count 9/152. Record: FI2-M3 PROMOTION - PLI RECORD
// 9 OF 152 (PLI) - 2026-12-22.md.
export const FI2_M3_LESSONS = [
 {
  "id": "FI2-M3-L01",
  "title": "2021 IFC Ch. 50 Hazard Classes & MAQ Tables",
  "body": "# ICC Fire Inspector II Flagship Academy — Module 3: Hazardous Materials Control Areas & MAQ Thresholds\n\n**Pinned Code Authority:** 2021 International Fire Code (IFC) Chapter 50 & 2021 International Building Code (IBC) Chapters 3–4 — strictly separated from NFPA standards.\n\n---\n\n## 3.1 The Control Area Concept\nA **control area** is a building space bounded by fire-resistance-rated barriers and horizontal assemblies (`2021 IFC Sec. 5003.8.3 / IBC Sec. 414.2 [UNVERIFIED]`) in which hazardous materials may be stored, dispensed, or used up to the **Maximum Allowable Quantity (MAQ)** without reclassifying the building into a **Group H (High-Hazard)** occupancy.\n\n",
  "practiceItemCount": 104,
  "objectivesState": "Objectives SME-passed (Eric, Dec 21, 2026) · lesson VERIFIED-COMPLETE (PLI cure re-grade PASS, 402nd + Eric lesson-grain SME pass, Dec 22, 2026)",
  "objectives": [
   "Define a control area and state its function in an inspection: a building space bounded by fire-resistance-rated barriers and horizontal assemblies (§5003.8.3 / IBC §414.2 [UNVERIFIED]) in which hazardous materials may be stored, dispensed, or used up to the Maximum Allowable Quantity (MAQ) without reclassifying the building into a Group H occupancy.",
   "Pull the base MAQ for a material from the MAQ table (Table 5003.1.1(1) [UNVERIFIED]) by its exact hazard class (e.g., Class IB/IC flammable liquids, corrosives, oxidizers) and physical state — storage vs. use-closed vs. use-open — naming the table line used; the method is the objective, and no table numeral is asserted as verified.",
   "Audit the aggregate quantity of each hazard class inside a single control area as the unit of comparison against that class's MAQ, before any modifier is considered."
  ]
 },
 {
  "id": "FI2-M3-L02",
  "title": "Control Area Aggregation, Cabinet/Sprinkler Modifiers & Group H Triggers",
  "body": "## 3.2 MAQ Computation & Modifiers\nFor each hazard class (such as Class IB/IC flammable liquids, corrosives, or oxidizers), inspectors audit aggregate quantities inside a single control area:\n- **Base MAQ:** Pulled from `2021 IFC Table 5003.1.1(1) [UNVERIFIED]` for the exact hazard class and physical state (storage vs. use-closed vs. use-open).\n- **Approved Increases (Concept — verify exact footnotes `d` and `e` in `2021 IFC Table 5003.1.1(1) [UNVERIFIED]`):**\n  - Automatic sprinkler protection meeting adopted criteria may permit a **100% increase (×2)** for eligible materials.\n  - Storage inside approved flammable liquid storage cabinets, exhausted enclosures, or listed gas cabinets may permit a **100% increase (×2)**; where both apply and are allowed by footnote, the combined factor is **×4**.\n- **Floor-Level Reductions:** Above or below grade, both the permitted number of control areas and the percentage of MAQ per control area step down progressively (`2021 IFC Table 5003.8.3.2 [UNVERIFIED]`).\n\n### Worked Example 3A — Industrial Coatings Room (Side D Control Area Audit)\nA ground-floor industrial tenant stores **185 gallons** of Class IB/IC solvent-based coatings in sealed 5-gallon steel pails inside an open pallet rack on Side D. Assume an illustrative base storage MAQ of **60 gallons** (`[UNVERIFIED — verify exact Table 5003.1.1(1) line for Class IB vs IC combination]`) in a fully sprinklered building:\n1. **Current Condition (Sprinklered, NO approved flammable cabinets):**\n   - Adjusted MAQ = `60 gal × 2.0 =` **120.0 gallons**.\n   - Utilization = `185 ÷ 120 × 100 =` **154.17%** (`EXCEEDS MAQ by 65 gallons`).\n   - **Code Implication:** Triggers **Group H** requirements unless brought within control-area compliance.\n2. **Compliant Mitigation Path A — Approved Flammable Liquid Cabinets:**\n   - Moving containers into listed flammable storage cabinets (where footnote permits cumulative increase): Adjusted MAQ = `60 gal × 2.0 × 2.0 =` **240.0 gallons**.\n   - Utilization = `185 ÷ 240 × 100 =` **77.08%** (`COMPLIANT` within single ground-floor control area, provided incompatible oxidizers/corrosives are properly separated).\n3. **Compliant Mitigation Path B — Inventory Reduction or Second Rated Control Area:**\n   - Reduce on-site Class IB/IC stock to $\\le 120$ gallons, OR divide inventory across two properly fire-barrier-separated control areas on the ground floor (`[UNVERIFIED — verify 1-hour barrier rating under Table 5003.8.3.2]`).\n\n",
  "practiceItemCount": 6,
  "objectivesState": "Objectives SME-passed (Eric, Dec 21, 2026) · lesson VERIFIED-COMPLETE (PLI cure re-grade PASS, 402nd + Eric lesson-grain SME pass, Dec 22, 2026)",
  "objectives": [
   "Apply the approved-increase method in the body's order: determine whether automatic sprinkler protection meeting adopted criteria applies, whether storage sits inside approved flammable liquid storage cabinets, exhausted enclosures, or listed gas cabinets, and combine the increases only where the table footnotes permit (footnotes d/e [UNVERIFIED]); then apply the floor-level step-downs — above or below grade, both the permitted number of control areas and the percentage of MAQ per control area reduce progressively (Table 5003.8.3.2 [UNVERIFIED]). The factors and percentages are the body's stated form [UNVERIFIED]; the objective is the method and its order, not any factor asserted as verified.",
   "Compute utilization for a worked inventory in the body's Example 3A form — aggregate quantity ÷ adjusted MAQ × 100 — and judge whether the condition exceeds the adjusted MAQ, using the example's own figures labeled as the body labels them: 185 gal of Class IB/IC coatings against an illustrative 60-gal base [UNVERIFIED — not a table value].",
   "Formulate the compliant paths when an audit exceeds the adjusted MAQ, in the body's form: move containers into listed flammable storage cabinets where the footnote permits the cumulative increase (Path A), or reduce on-site stock to within the adjusted MAQ, or divide the inventory across properly fire-barrier-separated control areas (Path B) — and state the consequence of remaining over: Group H requirements trigger unless the condition is brought within control-area compliance."
  ]
 },
 {
  "id": "FI2-M3-L03",
  "title": "Secondary Containment, Ventilation & Incompatible Separation",
  "body": "## 3.3 Mandatory Companion Field Checks\n- **Safety Data Sheets (SDS):** Current SDS binder or immediate digital access available for all stored chemicals (`2021 IFC Sec. 5003.4 [UNVERIFIED]`).\n- **Incompatible Materials:** Separate acids from bases, oxidizers from flammables, and water-reactives from wet-pipe areas by approved distance, noncombustible partitions, or separate cabinets (`2021 IFC Sec. 5003.9.8 [UNVERIFIED]`).\n- **Spill Control & Secondary Containment:** Verify berms, diked pallets, or recessed floors where individual container or aggregate liquid quantities trigger spill/containment rules (`2021 IFC Sec. 5004.2 [UNVERIFIED]`).\n",
  "practiceItemCount": 0,
  "objectivesState": "Objectives SME-passed (Eric, Dec 21, 2026) · lesson VERIFIED-COMPLETE (PLI cure re-grade PASS, 402nd + Eric lesson-grain SME pass, Dec 22, 2026)",
  "objectives": [
   "Verify that a current SDS binder or immediate digital access is available for every chemical stored in the control area (§5003.4 [UNVERIFIED]).",
   "Separate incompatible materials by an approved means the body names — approved distance, noncombustible partitions, or separate cabinets (§5003.9.8 [UNVERIFIED]) — across the body's named pairs: acids from bases, oxidizers from flammables, and water-reactives from wet-pipe areas.",
   "Verify spill control and secondary containment — berms, diked pallets, or recessed floors (§5004.2 [UNVERIFIED]) — where individual container or aggregate liquid quantities trigger the containment rules; the trigger thresholds themselves are not stated in the body and stand PENDING (gap note below)."
  ]
 }
];
