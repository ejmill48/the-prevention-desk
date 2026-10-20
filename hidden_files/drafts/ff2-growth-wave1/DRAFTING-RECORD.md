# DRAFT — UNPUBLISHED — AWAITS ERIC'S ACCURACY PASS.

# DRAFTING RECORD — FF-II Growth Wave 1 (50 → 100), Lane 3

**Date:** 2026-10-19 · **Status:** Draft only. No live bank, corpus, tutor, or surface was touched. No commits made. Integration is gated on Eric's accuracy pass (reserved gate for new banks).

## 1. Format evidence — where the canonical FF-II bank lives

- **Canonical master (source of truth):** `files/sample-pack/Free Sample Pack Firefighter II v1 - DRAFT.md` — 50 questions, Q1–Q50. This is the file `~/workspace/tmp-build/import_banks.py` maps to cert `ff2` (`BANKS['ff2']`), importing from `files/sample-pack/` into `webapp/data/questions/ff2.json`.
- **Derived live JSON:** `webapp/data/questions/ff2.json` — 50 items, all `reviewStatus: verified`, 0 flagged.
- **NOT the bank:** `~/workspace/tmp-build/packdata/ff2.json` — the 15-question sample pack (uses a `why` key instead of `explanation`); used only as a contrast check, never as a source.
- **House format mirrored exactly:**
  - Master MD: `## Area N — <name> (5 questions)` → `### <subsection>` (2 subsections per Area, split 3+2 or 2+3) → `**Qn.** <stem>` → `- A.` … `- D.` → `**Answer: X**` → `**Why:** <rationale>` → `*Citation: <citation>*`.
  - Derived JSON record keys, in importer order: `id, cert, domain, subsection, stem, options, answerIndex, explanation, citation, flagged, reviewStatus`. Draft JSON uses the identical key set; intended IDs continue the sequence (`ff2-051`–`ff2-100`), `cert: ff2`, `flagged: false`, and `reviewStatus: "pending"` (live bank is `"verified"` — the draft must not claim that status before Eric's pass).
  - Rationale ("Why") style: 2–4 sentences, instructor voice — why the key is right, why the plausible wrong answers fail, and the fireground consequence. Every draft rationale follows that shape.
  - Citation style: NFPA 1010 at Chapter 7 / §7.2 / §7.3 / §7.5 level with a topic parenthetical, plus the live bank's companion-standard families (NFPA 11, 1006, 220, 921, 1930, 10). The live master's own review summary states this is its verified citation level and that no finer §7.x pinpoint is asserted; this wave asserts none either.

## 2. Domain taxonomy (verbatim) and distribution

Taxonomy is the live bank's ten Areas, copied character-for-character from its `## Area` headings / JSON `domain` values:

| Area (verbatim) | Existing 50 | New draft 50 | Combined (if passed) |
|---|---|---|---|
| Area 1 — Incident Management & Acting Officer Basics | 5 | 5 | 10 |
| Area 2 — Flammable Liquids & Gases Fire Control | 5 | 5 | 10 |
| Area 3 — Foam Operations | 5 | 5 | 10 |
| Area 4 — Vehicle Extrication & Technical Rescue Support | 5 | 5 | 10 |
| Area 5 — Pre-incident Planning & Surveys | 5 | 5 | 10 |
| Area 6 — Fire Cause & Origin Awareness | 5 | 5 | 10 |
| Area 7 — Hose Testing & Maintenance Records | 5 | 5 | 10 |
| Area 8 — Fire Safety Inspections & Public Education Support | 5 | 5 | 10 |
| Area 9 — Water Supply & Hydraulics Basics | 5 | 5 | 10 |
| Area 10 — Communications, Reports & Documentation | 5 | 5 | 10 |
| **Total** | **50** | **50** | **100** |

The live bank is flat (5 per Area — its own header "Distribution" line confirms), so the wave mirrors the flat blueprint distribution rather than inventing weights. New subsections are new angles inside the same Areas (e.g., Area 1 adds safety-officer authority, IAP content, unified command, staging/resource status; Area 9 adds PDP arithmetic with all inputs given in the stem, length-vs-flow friction-loss distinction, relay pumping, pitot measurement, water hammer).

## 3. Key balance

| Key | Existing 50 (per live master review summary, re-counted from JSON) | New draft 50 |
|---|---|---|
| A | 13 | 13 |
| B | 12 | 12 |
| C | 13 | 13 |
| D | 12 | 12 |

Method: correct options were authored first, then placed by a seeded-shuffled target sequence with exactly the live bank's 13/12/13/12 counts, so the wave's key profile matches the bank it would join. Verified by count after generation.

## 4. Dedupe method

1. **Topical map first:** every existing item's tested fact was listed per Area before drafting; each new item was assigned a fact/decision not tested in the live 50 (50 distinct new angles).
2. **Automated check after drafting** (script run against `webapp/data/questions/ff2.json`):
   - Exact stem collisions with the existing 50: **0**.
   - Token-set Jaccard similarity (stopwords removed) of each new stem against all 50 existing stems: **mean 0.141, max 0.368**.
   - Within-wave max stem Jaccard: **0.185** (ff2-051 vs ff2-052 — shared Area 1 setting, different decisions).
3. **Manual review of the highest pairs:**
   - ff2-081 (coupling *slipping* under test pressure = failure) vs live Q32 (length *bursts* at test pressure): same disposition family, different named failure criterion — slipping couplings are a distinct service-test failure mode; retained as a distinct item, flagged here for Eric's eye.
   - ff2-094 (pitot = velocity pressure → flow calculation) vs live Q44 (residual pressure definition): same flow-test setting, different measured quantity and different keyed fact; stem reworded after the similarity pass to remove a shared opening phrase.
   - ff2-086 (re-inspection/follow-up) vs live Q36 (blocked exit found on inspection): different step of the inspection cycle; retained.

## 5. Citations and UNVERIFIED count

- **UNVERIFIED citations: 0.** Every draft citation sits at the live bank's own verified level (NFPA 1010 Ch. 7 / §7.2 / §7.3 / §7.5 + topic parenthetical) or in a companion-standard family the live bank already cites for the same Area (NFPA 11 foam, NFPA 1006 rescue support, NFPA 220 construction, NFPA 921 investigation, NFPA 1930 hose). No pinpoint section was invented; no new citation family was introduced. Per-item list: `SOURCES.md`.
- The one worked-numbers item (ff2-091, pump discharge pressure 100 + 40 + 25 = 165 psi) gives every input in its stem, so its key is arithmetic, not an asserted external figure.
- 0 UNVERIFIED does **not** mean verified: all 50 items are `reviewStatus: "pending"` and the entire wave awaits Eric's accuracy pass, per the reserved gate.

## 6. Files written (the only changes made)

All under `hidden_files/drafts/ff2-growth-wave1/` (new directory, new files only, no commits):

- `DRAFT-ff2-growth-50.md` — the 50 items in exact master MD format (Q51–Q100), ready for Eric's pass in the form he already reviews.
- `DRAFT-ff2-growth-50.json` — the same 50 in exact derived-bank JSON format. Line 1 is the draft header as a `//` comment; strip line 1 and the remainder parses as the bank-format list (verified by parse check: 50 items, exact key set, 4 options each, answerIndex in range).
- `SOURCES.md` — per-item citation list and method.
- `DRAFTING-RECORD.md` — this file.

**Zero live files changed:** no edits to the master, the webapp JSON, the corpus, the tutor, or any surface; `git status` of the main tree was snapshotted before drafting (tree was already dirty from other lanes' in-flight work) and no path outside `hidden_files/drafts/ff2-growth-wave1/` was written by this lane.
