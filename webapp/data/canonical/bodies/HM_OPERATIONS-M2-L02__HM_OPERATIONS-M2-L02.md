# HM_OPERATIONS-M2-L02 — Absorption, Vapor Dispersion & Remote Shutoffs

**Status:** Curriculum development: COMPLETE DRAFT | Instructional approval: PENDING SME — NOT GRANTED | Technical integration: NOT INTEGRATED | Public launch: NOT AUTHORIZED (`CLOSURE_ACTIVE` / `RC1 HOLD` / `$0` spend / `scoredSimulationEligible: false`)
**Academy:** HazMat Operations | **Authority Pin:** `NFPA 470 (2022) Ch. 7 & 9 / IFSTA HMFR 6th Ed. (2022) / DOT ERG 2024`
**Track / Hold Flag:** Standard SME Hold — PENDING SME — NOT GRANTED
**Building Orientation Standard:** Side A = Front / Address, Side B = Left, Side C = Back, Side D = Right.

## 1. Advanced Operational Principles
**Absorption** binds spilled liquid onto a solid matrix (pads, socks, vermiculite, diatomaceous earth) to prevent migration and simplify recovery—**never** use flammable organic sorbents (sawdust/peat) on strong oxidizers or nitric acid (spontaneous ignition!). **Vapor Dispersion** uses wide-angle water fog (never straight stream into volatile liquids!) to push non-water-reactive vapor clouds safely upward/away from ignition sources—confirm **water reactivity** first in the ERG! **Remote Shutoffs** isolate flow from the cold/safe zone (e.g., red emergency fuel-island kill switch, pipeline SCADA shutoff, electrical main disconnect) stopping ongoing supply without entering the spill.

## 2. Equipment Identification & Functionality
- **Polypropylene Oil-Only vs. Universal Sorbent Pads:** Oil-only pads repel water (float on creeks for hydrocarbon skimming); universal/chemical pads absorb acids, bases, and solvents.
- **Wide-Angle Fog Nozzle (100°–120° pattern):** Creates gentle air movement for vapor dispersion without splashing liquid onto responders.
- **Compatibility / Reactivity Reference Sheet (ERG):** Confirms product does not react violently with water or organic absorbents before deployment.

## 3. Worked Calculations & Practical Examples
**Sorbent Capacity Planning Example:**
- **Spill:** `20 gallons` of diesel fuel (`~150 lb`) pooling on asphalt before a curb.
- **Typical Standard Pad Rating:** `18–25 oz` per pad (`~0.16 gal/pad` average real-world pickup; universal bale of 100 pads ≈ `15–20 gal` rated).
- **Plan:** Ring the curb FIRST with hydrophobic booms (`10 ft` socks) to stop migration, deploy **1.25–1.5 bales (`~125–150 pads`)** inward from edges, collect into lined recovery drums as **regulated waste**.

## 4. Realistic Decision-Making Exercise
A trucking pallet drops a leaking jug of **concentrated hydrogen peroxide / strong oxidizer** onto a wooden loading dock covered in **sawdust** from shipping crates. **Decision Point:** **DO NOT** sweep sawdust onto the spill (spontaneous fire/explosion risk!). Evacuate area, confirm compatibility, use **inert mineral/sand** or water flooding only as directed by ERG guide.

## 5. Interactive Inspection & Emergency Response Scenario
**Defensive Tactic Compatibility Gate:**
- Pick matching sorbent (`Oil-Only` / `Inert Mineral` / `Universal Chem`) and decide `Water Fog OK?` vs `DO NOT APPLY WATER` across 4 spills (`Diesel on creek`, `Sulfuric acid`, `Sodium metal`, `Propane vapor cloud`).

## 6. Substantive Practice Questions & Individual Option Rationales (A–D)
**Q1 (`HM_OPERATIONS-M2-L02-Q01`):** Why must combustible organic absorbents (such as sawdust) NEVER be used to absorb a spilled strong oxidizer?
- A. Sawdust dissolves concrete — *Concrete is unaffected by sawdust.*
- B. Oxidizers supply oxygen and can trigger spontaneous ignition or violent fire with combustible material **(Correct)** — *Correct. Strong oxidizers + organic fuel = severe fire/explosion hazard.*
- C. Sawdust costs too much per bag — *Not a safety reason.*
- D. It makes the floor slippery for forklifts — *Minor compared to spontaneous ignition.*
**Q2 (`HM_OPERATIONS-M2-L02-Q02`):** Which sorbent type is specifically engineered to float on water and selectively pick up petroleum fuels on a creek?
- A. Hydrophobic (oil-only) polypropylene pads/booms **(Correct)** — *Correct. Oil-only sorbents repel water while absorbing floating hydrocarbons.*
- B. Untreated cardboard boxes — *Sinks and worsens debris.*
- C. Water-soluble paper towels — *Disintegrates immediately.*
- D. Rock salt — *Does not absorb fuel.*
**Q3 (`HM_OPERATIONS-M2-L02-Q03`):** Before using a fog nozzle for vapor dispersion on an unknown white mist, what critical check comes first?
- A. Confirm water reactivity in the ERG (never spray water on water-reactive chemicals) **(Correct)** — *Correct. Water-reactive materials (e.g., chlorine trifluoride, oleum, alkali metals) violently worsen with water.*
- B. Switch the nozzle to narrow straight stream — *Straight streams splash liquid and entrain air unevenly.*
- C. Turn off all upwind radios — *Violates command communication.*
- D. Stand directly inside the vapor cloud — *Exposes responders to toxic/asphyxiant atmospheres.*

## 7. Meaningful Flashcards (Spaced-Repetition Ready)
1. **Front:** Oil-only vs. Universal sorbent? | **Back:** Oil-only repels water (for creeks/ponds); Universal absorbs both water and chemicals.
2. **Front:** Sawdust + oxidizer rule? | **Back:** NEVER—risk of spontaneous ignition/explosion.
3. **Front:** First check before vapor-dispersion water fog? | **Back:** Confirm chemical is NOT water-reactive in ERG 2024.
4. **Front:** Remote shutoff advantage? | **Back:** Stops continued spill volume safely from outside the hazard zone.
5. **Front:** Used sorbent disposal status? | **Back:** Takes on the hazard class of the spilled liquid—treat as regulated waste.

## 8. Detailed Visual Instruction & Graphic Specifications
**Graphic ID:** `SVG-HMO-M2-L02-SORB`
- Three-row visual matrix: **Oil-Only Booms** (blue creek surface), **Inert Mineral/Sand** (oxidizer warning triangle), and **Wide Fog Curtain** (120° spray pushing non-reactive vapor away from ignition source).

## 9. Narration-Ready Script & Captions Cues
`[00:00–00:18]` *Visual: Oil boom skimming creek.* "Match your defensive tool to the chemistry—because the wrong absorbent turns a small spill into a roaring fire."
`[00:18–00:42]` *Visual: Sawdust X on oxidizer + fog nozzle.* "Oil-only booms float on water. Inert sand handles oxidizers—never sawdust. Check water reactivity before opening a fog curtain, and always hit the remote shutoff first to stop feeding the leak."
`[00:42–00:52]` *Visual: Recovery drum lid.* "Once soaked, every pad carries the hazard of the spill."

## 10. Native Mobile Learning Activities (Offline Android Pack)
**Compatibility Match Game (Offline):** Match 6 chemical spills to safe sorbent + `Water OK?` toggle before timer runs out.

## 11. Playable LIMITLESS Scenario Requirements (Unreal Engine 5.8) & Nine-Lane Mapping
**UE 5.8 Scenario (`VFS-01/hmo-absorption-shutoff`):**
- **Environment:** Fuel-station island diesel spill flowing toward creek culvert.
- **Player Objective:** Trigger cold-zone emergency kill switch first, deploy hydrophobic boom across culvert, place pads inward from spill edge.

### Nine-Lane Production Mapping
- **Website lesson integration:** Canonical route `/academies/hm_operations/m2-l02`; render all 11 sections, collapsible A–D rationales, formula callout, and persistent `scoredSimulationEligible: false` badge.
- **Native Android learning:** Offline bundle `offline-packs/hm_operations/hm_operations-m2-l02` with font scaling, dark/night shift theme, bookmarking, and local practice log.
- **Offline study:** Downloadable Markdown + JSON quiz payload with SHA-256 integrity manifest; zero network dependency for reading or flashcards.
- **Equipment graphics:** Dedicated vector/SVG diagram per Section 8 with Side A–D markers and alt-text transcripts.
- **Narration & captions:** Word-for-word WebVTT caption track synchronized to Section 9 script timestamps (max 42 chars/line, 2 lines).
- **Interactive video:** Branching pause checkpoints tied to Sections 4 and 5 decision gates.
- **Practical simulations:** Unscored formative lab aligned to `scoredSimulationEligible: false`.
- **LIMITLESS gameplay:** Unreal Engine 5.8 scenario blueprint parameters defined above (no automatic production merge; Miller C: disk alert honored).
- **Career Passport practice records:** Log completion timestamp, quiz accuracy, and replay-guard idempotency key (`session28b` reconciled contract — never overwrite hardened Increment 04 store).
