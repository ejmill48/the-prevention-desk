# FI-II Timed Bank — Provenance Record

**Written:** Oct 17, 2026 (Foundation L0 fix loop, F-04; ticket SECTION-INS-8 record half).
**Subject:** `webapp/data/questions/fi2-timed.json` (50 items, ids `fi2-timed-001…050`) and its static twin dataset `TBANK`.

## Source

The timed bank's canonical source is the static **TBANK** dataset: `files/site/timed-bank.js`, with a byte-identical copy at `files/app/bank.js` (9,163 bytes each; the app copy is stubbed out of the baked app by the F3 vault bake — TBANK ships to signed-in app users inside the member envelope). The bank is an independent terse-format FI-II set (short stems, short options, one-line notes) authored for the timed Exam System / Exam Sim. It is **not** drawn from the FI-II master bank: stem agreement with the master is negligible (5/50 stems even loosely similar; the tested facts overlap, the items do not). It has no markdown master. Domain scheme is its own five-domain Exam 67 scheme — Administration · General Provisions · Occupancies · Regulated Materials · Systems — preserved as authored (alignment with the master bank's domain names is ticket SECTION-INS-3, not part of the F-03 repair).

## The import defect (as found, Oct 17, 2026)

- The webapp JSON was present since the baseline commit `76bf1ef` and was **excluded from `import_banks.py`** — the only bank the regeneration never refreshed (the mechanism that guaranteed the defect's survival; Foundation Review NEW-5).
- **Option order diverged:** webapp options were reshuffled relative to TBANK on **41/50** items. Stem sets identical 50/50, option sets identical 50/50, **correct-answer TEXT identical 50/50** — each copy was internally consistent, but the stored key balance differed (webapp 14/27/8/1 vs TBANK 13/13/12/12) and index-grading against the other copy's order would have mis-keyed 41/50. No record of the reshuffle event existed before this file.
- **Citations never populated:** `citation: null` on 50/50. The TBANK note string (`n`) merges fact + citation ("30 minutes — 2021 IFC §3504.2.1."); the webapp import copied that string whole into `explanation` and never split the citation out — a parse failure, not missing source data (for the items whose notes carry a reference at all).

## The F-03 repair (Oct 17, 2026)

`import_banks.py` now imports the timed bank from TBANK on every run:

- **Canonical order = TBANK's** (balance 13/13/12/12, the qa.py-guarded distribution). Post-repair census: stem agreement 50/50, option-order identity 50/50, correct-answer-text agreement 50/50 vs TBANK; the JSON is byte-stable across consecutive re-imports.
- **Citation split:** a deterministic extractor splits the code reference out of the note where one is present (em-dash suffix, bare-section notes, chapter references, embedded references; bare IFC/IBC normalized to the bank's governing 2021 editions). **Result: 20/50 citations populated; 30/50 remain `citation: null`.**
- **The 30 remaining nulls are honest, not an oversight:** those TBANK notes state no code reference at all (e.g. "18 inches in most arrangements.", "Pull, Aim, Squeeze, Sweep.", "Group R-3."). Populating them means *authoring* pinpoint citations — SME work under Eric's accuracy gate (flags-not-guesses law), deposited as a follow-up in the evolution backlog (Foundation fix loop, Oct 17, 2026). No citation was invented, borrowed from a master-bank item, or inferred beyond the note's own text.
- `reviewStatus` derives from the gate record like every bank (F-05): the timed bank reads `verified` — shipped launch-corpus bank, no VERIFY flags, balance-guarded. The citation-null remainder is a completeness gap, not a review-state question, and is recorded as such in `gate_record.json`.

## Verification pointers

- Census + idempotence proof: `hidden_files/Foundation Fix Loop - Results - 2026-10-17.md` (F-03 line + rig item 9, which reports the cit-null sub-check as FAIL at 30/50 against the dossier's 0/50 expectation — the failing check is named there, not softened).
- Importer header comment in `import_banks.py` cites this file.
