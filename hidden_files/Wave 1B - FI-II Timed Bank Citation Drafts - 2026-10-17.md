# Wave 1B — FI-II Timed Bank Citation Drafts (WAVE1-CITE) — 2026-10-17

**Disposition — INTEGRATED Oct 18, 2026 (Recommendations Execution).** Eric delegated the questions packets on Oct 18, 2026 ("do your recommendation for the questions"); under that delegation all 24 drafts below were integrated **exactly as drafted** at the TBANK source (`files/site/timed-bank.js` + its app twin): the 15 TRACED at the Draft-citation column's text (flagged sub-pinpoints were NOT adopted — the citation stands at the level the draft states), the 9 FAMILY-TRACED at family level (the draft's named anchor: §906.3 · §912 · §907.8 · §903.4 · §904 via NFPA 17A/96 · Ch. 50 · Ch. 53 ×2 · NFPA 13), and the 6 STAYS NULL items remain `citation: null` permanently. `fi2-timed.json` now carries 44/50 citations; the import path (import_banks.py, extended with the two family-form split patterns) keeps them on every re-import. Eric's item-level reversal stays open; nothing is deployed and the integration is reversible pre-launch. Record: `hidden_files/Recommendations Execution - Results - 2026-10-18.md`.

**Status at drafting: DRAFTS ONLY — zero bank edits made or authorized by this dossier.** Every draft below waits for Eric's accuracy pass; on his approval the integration is a separate, later edit. Produced under the Foundation (L0) Fix Loop disclosure: the FI-II timed bank (`webapp/data/questions/fi2-timed.json`, 50 items) shipped with 30 of 50 items carrying `citation: null`; the source bank's own notes state no code reference was recorded for them, so **no citation may be invented** — each draft below is traced only from the item's own stem/rationale plus the bank's verified reference set (2021 IFC / 2021 IBC / IFSTA FICE 9th ed. structure, the same set the bank's 20 populated citations use: all 20 are "2021 IFC §…" / "2021 IBC §…" form).

**Method + honesty grades.** Each item gets one of three grades:
- **TRACED** — a pinpoint draft is offered, with the reasoning shown and a confidence level. Pinpoints marked "confirm" still need the SME/Eric pass to verify against the printed code before integration.
- **FAMILY-TRACED** — the governing section family is certain but the honest pinpoint is not; the draft is written at family level and the pinpoint is explicitly SME work. Integrating a guessed pinpoint would be inventing a citation.
- **STAYS NULL** — the item tests practice, terminology, or a mnemonic with **no governing code section**. The honest citation is none; the SME may optionally attach an IFSTA FICE 9th-ed. text reference if house form ever allows non-code citations, but a code cite must never be fabricated for these.

**Counts: 24 drafts offered (15 TRACED + 9 FAMILY-TRACED) · 6 STAYS NULL.** Items: 003, 006, 007, 008, 009, 013, 014, 015, 016, 017, 018, 019, 020, 024, 027, 028, 029, 030, 031, 032, 033, 036, 037, 038, 039, 040, 043, 044, 045, 046.

---

## TRACED — pinpoint drafts (15)

| Item | Stem (short) | Keyed rule (from rationale) | Draft citation | Reasoning | Confidence |
|---|---|---|---|---|---|
| fi2-timed-006 | Extinguisher visual checks frequency | Monthly visuals; annual maintenance | **2021 IFC §906.2** | IFC §906 covers portable extinguishers; §906.2 is the inspection/maintenance provision that adopts NFPA 10, whose §7.2 sets the monthly inspection. The rule the item keys lives exactly there. | High |
| fi2-timed-007 | Max travel distance to a Class A extinguisher | 75 feet | **2021 IFC Table 906.3(1)** | Table 906.3(1) is the extinguisher size/distribution table; its Class A row sets the 75-ft maximum travel distance. | High |
| fi2-timed-013 | Warehouse = which occupancy group | Group S (Storage) | **2021 IBC §311** | IBC Ch. 3 classifies occupancies; §311 is Storage Group S. Chapter/section certain; SME may narrow to §311.1 at integration. | High (section) |
| fi2-timed-014 | Office building group | Group B (Business) | **2021 IBC §304.1** | §304.1 is Business Group B's defining section and lists offices. | High |
| fi2-timed-015 | Single-family home group | Group R-3 | **2021 IBC §310 (R-3)** — pinpoint §310.3 to confirm | §310 is Residential Group R; one- and two-family dwellings sit in R-3. Section certain, sub-pinpoint flagged for confirm. | Medium-high |
| fi2-timed-016 | Theater with fixed seats | Group A-1 | **2021 IBC §303 (A-1)** — pinpoint to confirm | §303 is Assembly Group A; A-1 covers theaters with fixed seating. Sub-pinpoint (303.1 vs 303.2 layout) flagged for confirm. | Medium-high |
| fi2-timed-017 | Restaurant group | Group A-2 | **2021 IBC §303 (A-2)** — pinpoint to confirm | A-2 covers food/drink consumption occupancies (restaurants). Same pinpoint caveat as 016. | Medium-high |
| fi2-timed-018 | School classroom building | Group E (Educational) | **2021 IBC §305.1** | §305.1 is Educational Group E's defining section. | Medium-high |
| fi2-timed-019 | Apartments group | Group R-2 | **2021 IBC §310 (R-2)** — pinpoint to confirm | §310 Residential; apartment houses are the R-2 archetype. Sub-pinpoint flagged. | Medium |
| fi2-timed-020 | Motor vehicle repair garage | Group S-1 | **2021 IBC §311 (S-1)** — pinpoint §311.2 to confirm | §311.2's S-1 moderate-hazard storage list includes motor vehicle repair garages. | Medium-high |
| fi2-timed-028 | Painted sprinkler head | Replaced — never cleaned and reused | **2021 IFC §901.6** | §901.6 is the fire-protection-systems inspection/testing/maintenance provision (work per referenced standards); NFPA 25, invoked through it, requires replacement of painted/corroded sprinklers. | Medium |
| fi2-timed-037 | Violation notice contents | Cite the section; set the timeframe | **2021 IFC §109.3** — pinpoint to confirm | IFC Ch. 1 §109 is Violations; §109.3 addresses the notice of violation (content + correction time). Section family certain; sub-pinpoint flagged. | Medium |
| fi2-timed-039 | Existing buildings under the fire code | IFC reaches existing buildings for maintenance of safety features | **2021 IFC §102** | §102 is Applicability; its provisions apply the code to existing buildings/conditions for maintenance of fire safety features. | Medium |
| fi2-timed-040 | IFC is primarily which type of code | Operations/maintenance of existing conditions | **2021 IFC §101.2** | §101.2 is Scope — the IFC's scope statement is exactly the maintenance/operations framing the item keys. | Medium |
| fi2-timed-046 | Safety can maximum size | 5 gallons | **2021 IFC §202 (definition: Safety Can)** | The capacity cap lives in the Ch. 2 definition of "safety can," not an operative section. SME to confirm the definition's exact capacity wording against the keyed 5 gallons at integration. | Medium-high |

## FAMILY-TRACED — family certain, pinpoint is SME work (9)

| Item | Stem (short) | Keyed rule | Family draft | Reasoning / what the SME must pin |
|---|---|---|---|---|
| fi2-timed-003 | Storage below sprinkler deflectors | ≥18 inches | **NFPA 13 — clearance to storage below deflectors** | The 18-in. rule is a referenced-standard rule (NFPA 13 storage-clearance), not an IFC operative section. Rule certain; the edition-correct pinpoint (2022 NFPA 13 storage chapter) is SME work — do not integrate a guessed section number. |
| fi2-timed-008 | Commercial cooking extinguisher class | Class K | **2021 IFC §906.3 family** | Class K placement/travel rules for cooking hazards live in the §906.3 distribution family; the exact sub-section carrying Class K is SME-confirm. |
| fi2-timed-024 | FDC requirement | Readily accessible and identifiable | **2021 IFC §912 family** | §912 is Fire Department Connections; access (§912.3) and identification/signage (§912.4) split the item's two halves — SME picks the pinpoint or carries both. |
| fi2-timed-027 | Kitchen hood suppression inspection interval | Semiannual service | **NFPA 17A / NFPA 96 semiannual servicing, invoked via 2021 IFC Ch. 9 (§904 family)** | The semiannual interval is set by the referenced standards for kitchen extinguishing systems, not printed as an IFC interval. Family honest; pinpoint SME. |
| fi2-timed-029 | Fire alarm ITM records | Kept on the premises for the AHJ | **2021 IFC §907.8 family** | §907.8 covers fire alarm inspection/testing/maintenance incl. records; the records sub-pinpoint is SME-confirm. |
| fi2-timed-030 | Waterflow switch purpose | Alarm initiation on water flow | **2021 IFC §903.4 family** | §903.4 covers sprinkler system supervision/monitoring incl. waterflow alarm initiation; sub-pinpoint SME-confirm. |
| fi2-timed-043 | SDS provides | Chemical hazard information | **2021 IFC Ch. 50 family (SDS availability)** | IFC hazmat chapters require SDS availability; the operative pinpoint (general-provisions section) is SME-confirm. OSHA 29 CFR 1910.1200 is the SDS's home standard — SME decides which anchor prints. |
| fi2-timed-044 | O₂ / fuel-gas cylinder separation | 20 ft, or 5-ft rated barrier | **2021 IFC Ch. 53 family (compressed-gas storage separation)** | The 20-ft / 5-ft-barrier rule is the classic oxidizer/fuel-gas separation; its home is NFPA 51 as adopted through the Ch. 53 family. Pinpoint SME. |
| fi2-timed-045 | Cylinder valve caps | On when not connected for use | **2021 IFC Ch. 53 family (container protection)** | Cap-in-place-when-not-in-use is a compressed-gas container-protection rule (CGA/NFPA 55 lineage) carried in the Ch. 53 family. Pinpoint SME. |

## STAYS NULL — no governing code section (6) — SME-authoring-needed list

| Item | Stem (short) | Why it stays null |
|---|---|---|
| fi2-timed-009 | P.A.S.S. stands for | A training mnemonic (Pull, Aim, Squeeze, Sweep). No code section creates it; it is taught by IFSTA FICE / NFPA 10 training material. A code cite here would be fabricated. |
| fi2-timed-031 | In code language, "shall" means | A drafting-convention item (mandatory language). The convention is explained in code front matter and taught by FICE; no operative section defines it for citation purposes. |
| fi2-timed-032 | The local enforcing official is the | Keyed answer is the term "Authority Having Jurisdiction" — NFPA-vocabulary (defined in NFPA 1/101), while the IFC's own actor is the "fire code official." Citing an IFC section for the AHJ term would misstate the source. SME option: if house form ever accepts NFPA definition cites, NFPA 1's AHJ definition is the honest anchor; otherwise null. |
| fi2-timed-033 | First step on a complaint | Inspection practice/procedure (document first) — FICE administrative-practice teaching, not a code rule. |
| fi2-timed-036 | Records of inspections should be | Record-keeping practice doctrine ("written records are the inspection's proof"). A candidate anchor exists in the fire code official's Ch. 1 duties, but no pinpoint was honestly traceable from the item alone — SME to confirm a pinpoint or keep null. |
| fi2-timed-038 | Ethics: gifts from inspected businesses | Professional-ethics doctrine, not a code section. FICE ethics teaching. |

---

**Integration note (for the later, Eric-gated pass):** bank form today is a flat string (e.g., "2021 IFC §3504.2.1"). TRACED drafts integrate as written once Eric passes them; FAMILY-TRACED drafts integrate only after the SME supplies the pinpoint; STAYS NULL items keep `citation: null` permanently unless Eric rules a text-citation form (e.g., "IFSTA FICE 9th ed.") acceptable — that form decision is his, recorded here as an open question, not assumed.
