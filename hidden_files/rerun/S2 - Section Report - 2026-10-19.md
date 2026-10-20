# S2 — Banks & Accuracy — Section Report — 2026-10-19

**Program:** Full Re-Run Program (charter `hidden_files/Full Re-Run Program - 2026-10-19.md`)
**Owning team:** Material Review Manager + the 8 Certification Managers (charters §3/§5)
**Fresh-eyes reviewer:** QA Manager — finder-recheck lane (countersign pending, §6)
**HEAD censused:** `d62d738` (Full Re-Run Program charter commit)
**Method:** census from bank sources at HEAD (`webapp/data/questions/*.json`), live surfaces, and the Currency Register — not from prior reports. No key was changed by this pass; no suspected wrong key was found.

---

## 1. Live bank census — 550 / 550 cited, 0 null

| Bank | File | Items | Cited | Null citations | Flagged |
|---|---|---:|---:|---:|---:|
| FF-I | `ff1.json` | 150 | 150 | 0 | 0 |
| EMT | `emt.json` | 150 | 150 | 0 | 0 |
| FI-I | `fi1.json` | 50 | 50 | 0 | 0 |
| FI-II | `fi2.json` | 50 | 50 | 0 | 0 |
| FF-II | `ff2.json` | 50 | 50 | 0 | 0 |
| CFI-I | `cfi.json` | 50 | 50 | 0 | 0 |
| FI-II timed | `fi2-timed.json` | 50 | 50 | 0 | 0 |
| **Total** | | **550** | **550** | **0** | **0** |

Integrity checks on the same census: 550 unique stems, 0 duplicate IDs (within or across banks), 0 stem overlap between FI-II and FI-II timed, EMT TEI = 20 items all carrying a key (`answerIndices`/`correctOrder`, `answerIndex` −1 by design), 0 citations naming AHA more than once.

## 2. Key-change ledger — complete and closed

The standing record is the Currency Register (STD-07) plus the cure records; both known key changes were re-verified **in the estate at HEAD**, not from their records:

- **emt-014** — keyed option at HEAD: *"Supporting her ventilations and titrating oxygen to an SpO₂ of about 90–98%"* (`answerIndex` 0); explanation states the current AHA post-ROSC target 90–98%. The historical 94–98% → 90–98% change (AHA 2025) is present and correct.
- **emt-062** — cured text is what the estate carries at HEAD: keyed option (`answerIndex` 1, unchanged) reads *"Alternate cycles of 5 back blows and 5 abdominal thrusts until the object is expelled or he becomes unresponsive"*; explanation teaches the 2025 sequence and is consistent with emt-143. Cured text present in all four carriers (bank `emt.json` · tutor corpus `q:emt-062` · both QOTD pools, 1 hit each); the old key text (*"Deliver abdominal thrusts until…"*) returns **0 hits** in every live carrier.
- **STD-07** in `files/Currency Register.md` reads `VERIFIED (flag closed 2026-10-19)`, with the original flag text preserved and the `[FLAG CLOSED 2026-10-19: …]` annotation appended citing Eric's Oct 19 ruling and the cure record (`hidden_files/EMT-062 Cure Pass - Results - 2026-10-19.md`) — history preserved, not overwritten.

## 3. Timed bank — three copies agree 50/50

`files/site/timed-bank.js` ≡ `files/app/bank.js` (parsed arrays byte-equivalent, 0 diffs) and both agree with `webapp/data/questions/fi2-timed.json` on **stem / option order / key for 50/50 items** (0 mismatches). The prior lane's refutation of an alleged slot defect stands; the clean state holds at HEAD and was not re-opened.

## 4. Edition state

- **FI-I Edition Tab (2021/2024)** — present and gating as built on all three surfaces: static `files/site/fi1.html` (tab + Delta Brief + standing notice in the baked page), webapp `components/EditionTab.tsx`, app (`demo.html` + `PDEdition` in `app.js`). Gating unchanged: the tab is a study target, never a paywall; no entitlement reads the edition.
- **Delta Brief presence** — rendered in place in the 2024 panel on the static page and in the webapp component, including the verbatim notice *"2024-specific study material lands in the first post-launch wave…"*.
- **Exam 66 delta audit still accurate at HEAD** — bank walk re-confirmed: 48 unaffected / 2 citation-only / 0 fact-changed. The 2 citation-only items still carry their 2021 citations in the 2021 bank, correctly unmoved: fi1-022 = `2021 IFC §1010.2.9` (2024 pin §1010.2.8 noted in the Brief only), fi1-030 = `2021 IFC §304.3.3` (5-ft key confirmed).
- **GAP-06 / GAP-07 honestly carried** — Currency Register rows GAP-06 (Exam 67 2024 edition) and GAP-07 (2024 Exam 66 blueprint %) both read **UNVERIFIED**. Surface sweep: no live surface states or implies a 2024 Exam 67 (FI-II surfaces print 2021 IFC/IBC only) and no surface prints 2024 blueprint percentages for FI-I (the 2024 tab/Brief print no percentages; 18/48/17/17 appears only as the 2021 split). No finding.

## 5. Per-desk provenance spot-census

Citation families at HEAD match each desk's ruled provenance (cite the standard, never reproduce its text):

| Desk | Citation basis at HEAD | Printed two-layer naming |
|---|---|---|
| FF-I / FF-II | NFPA 1010 (149/150 FF-I; FF-II Ch. 7 + referenced NFPA 11 etc.) | FF-I page: *"NFPA 1010 (2024)"* + *"WA certification keyed to NFPA 1001 (2019)"*; body and Practicals state both layers, never blurred. FF-II same pattern (Ch. 7). |
| D/O (no bank yet, by design) | — | Page prints *"WA examined basis: NFPA 1002 (2017)"* / *"Desk design basis: NFPA 1010 (2024)"* (STD-04). |
| FI-I / FI-II / timed | 2021 IFC / 2021 IBC / IFSTA FICE 9th ed. | Pages print 2021 editions; FI-I carries the Edition Tab (§4). |
| CFI-I | NFPA 1031 (2014) family (19/50 lead) + NFPA 1/101/13/25 | Shelf labeled CFI-I pipeline/retesters; current CFI (NFPA 1030) printed separately as in-build — never blurred. |
| EMT | National EMS Education Standards (139) + AHA Guidelines (2025) pins | NREMT/NHTSA + AHA basis; AHA pinned exactly once per citation (0 doubles). |
| HazMat (practicals, no paid bank) | NFPA 470 + ERG 2024 | Test-day/practicals print WA packet layer NFPA 1072 (2017) Ch. 4, form 3000-420-066 (2/20), beside the Desk's NFPA 470 layer (STD-01/02/03). |

**Tutor-corpus freshness gate (question chunks)** — wired and passing:
- Gate exists in the pipeline: `corpus_freshness.mjs` (fail-closed) is step 6c in `build_all.py`, immediately after `import_banks`, in both the tooling copy (`hidden_files/build-tooling/`) and the build copy (`~/workspace/tmp-build/`).
- Run isolated by this section (read-only, no concurrent build): **exit 0 — "550 question chunks verified against the current banks — all bankHash values match, no orphans, no gaps."** Corpus manifest at HEAD: 623 chunks (550 question + 14 glossary + 59 doc), `flaggedExcluded` 0, consistent with §1.

## 6. Findings

| # | Severity | Finding | Fix state |
|---|---|---|---|
| — | — | None. All censuses at expected counts; ledger closed; timed copies in agreement; GAP-06/GAP-07 carried as UNVERIFIED with no surface printing them as settled. | n/a — no fix in this pass, nothing committed beyond this report |

**Counts: S1 = 0 · S2 = 0 · S3 = 0 · S4 = 0.**

## 7. Sign-off

Signed: **Material Review Manager** — S2 owning team (Material Review + the 8 Certification Managers), 2026-10-19.

Fresh-eyes countersign (QA Manager — finder-recheck lane): **COUNTERSIGNED, QA Manager (finder-recheck lane)** — 2026-10-19. Independently re-verified with my own censuses (not the report's): (1) full recount from bank sources — EMT bank 150 items / 150 cited / 0 null / 0 flagged / 0 duplicate IDs, and all seven banks totalling 550/550 cited, 0 null, 0 flagged; (2) emt-014 keyed text at HEAD carries the 90–98% post-ROSC band (answerIndex 0, explanation states the AHA 90–98% target); emt-062 cured text ("Alternate cycles of 5 back blows and 5 abdominal thrusts…", answerIndex 1) re-read in two carriers — bank `emt.json` and tutor corpus chunk `q:emt-062` — plus both QOTD pools (1 hit each), old text ("Deliver abdominal thrusts until…") 0 hits in every carrier checked; STD-07 reads FLAG CLOSED 2026-10-19 with the original flag text preserved; (3) timed bank re-compared across all three copies (`files/site/timed-bank.js`, `files/app/bank.js`, `webapp/data/questions/fi2-timed.json`) — stem / option order / key agreement 50/50, 0 mismatches (full census, exceeding the 10-item minimum); (4) surface grep — no surface prints a 2024 Exam 67 edition or the 2024 Exam 66 blueprint split as settled; Exam 67 mentions are exam-name/2021-basis only, 18/48/17/17 appears only as the 2021 split, and Currency Register GAP-06/GAP-07 both read UNVERIFIED; provenance two-layer naming spot-confirmed (FF pages: NFPA 1010 (2024) + NFPA 1001 (2019); D/O page: NFPA 1002 (2017) + NFPA 1010 (2024)); (5) freshness gate re-run in isolation (`corpus_freshness.mjs`, read-only, no concurrent build) — exit 0, "550 question chunks verified against the current banks — all bankHash values match, no orphans, no gaps." No claim failed recheck; zero findings concurred.
