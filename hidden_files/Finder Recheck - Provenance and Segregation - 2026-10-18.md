# Finder Recheck — Provenance Fix Loop + Segregation Rider — 2026-10-18

Independent QA recheck of `Provenance Fix Loop - Results - 2026-10-18.md`
(commits 0745e23 + 923a481, base 4c612fe). Every claim below was verified
**from the artifacts at HEAD 923a481** — corpora, shipped code, baked
views, prerendered HTML, and re-run audits — never from the fixer's
summary. Method note: the fixer's own correction section (stale TEI
golden, initial 105/106, doubled-pin defect) was treated as part of the
record and its final corrected claims are what was tested.

**Verdict: 7 of 8 assigned items CONFIRMED in full; item 5 (F-10) NOT
CONFIRMED — one in-family claim variant survives (RC-1, S4). One further
S4 hygiene defect (RC-2). No S1–S3 defects. No answer, citation, or
boundary claim failed.**

---

## (1) Citation census — CONFIRMED

Re-run independently over `webapp/data/questions/*.json`:

| Bank | Records | Cited | Nulls |
|---|---|---|---|
| ff1 | 150 | 150 | 0 |
| emt | 150 | 150 | 0 |
| fi1 | 50 | 50 | 0 |
| fi2 | 50 | 50 | 0 |
| fi2-timed | 50 | 50 | 0 |
| ff2 | 50 | 50 | 0 |
| cfi | 50 | 50 | 0 |
| **Total** | **550** | **550** | **0** |

- **Doubled pins:** `"(2025) (2025)"` = **0** in the corpora, all
  site/app/webapp sources, the baked views (`tmp-build/views/*`), and
  the webapp `.next` output. The only other occurrences in the tree are
  the string being *discussed* (this loop's Results record; a comment in
  `webapp/scripts/tei-audit.mjs`) — and one live occurrence in a
  gitignored dev artifact, logged as RC-2 below.
- **AHA pins:** exactly 30 EMT citations contain "AHA"; **30/30 carry
  `(2025)` exactly once**; 0 unpinned; 0 doubled. (The fixer's original
  presence-only check would not have caught a double; the strengthened
  exactly-once check was re-derived here, not trusted.)
- **Test plan:** `testPlan: "NREMT EMT Test Plan"` present on **150/150**
  EMT records; it is the only testPlan value in the bank.

## (2) F-7 / F-6 tutor boundary — CONFIRMED

Data layer (`webapp/data/tutor/corpus.json`, 623 chunks = 550 question +
59 doc + 14 glossary):

- All 7 `d:lookup-drills-full-30:0…6` chunks are tagged exactly
  `["fi1","fi2"]` at packet depth and carry the family citation
  "2021 IFC / 2021 IBC — Timed Code-Lookup Drills (paid master)". No
  lookup chunk anywhere is tagged `cfi`.
- Glossary chunks: 14/14 cited; every one tagged exactly
  `["fi1","fi2","cfi"]`. Question chunks 550/550 cited. The 52
  study-process doc chunks remain citation-null by corpus design,
  matching the record's disclosure.

Retrieval layer — re-derived, not re-trusted: the probe was rebuilt in
Python as a line-faithful mirror of the shipped `visibleChunks()`
(`webapp/lib/tutor/service.ts:115`, including the F-6 every-depth
cert-context exclusion) and `chunkAllowed()` (`webapp/lib/tutor/
usage.ts:94`). 17/17 scenario checks pass:

- CFI packet owner in cfi context → **0 drill chunks**; PLUS with no
  packets in cfi context → **0**; PLUS owning cfi in cfi context → **0**.
- fi1 owner / fi2 owner in own context → **all 7** drill chunks.
- ff1 / ff2 / emt member contexts → **0 glossary chunks**; fi1 / fi2 /
  cfi member contexts → **all 14**, cited.
- All six cert contexts (maximally entitled scope) → **0 foreign
  question chunks**.

## (3) F-2 / F-3 citations (F-1 spot-verified with them) — CONFIRMED

Present in the shipped corpora, layered exactly as recorded:

- `fi2-timed-003`: "2021 IFC §315.3.1; NFPA 13 §10.2.8.1 (storage
  clearance below deflectors)" — ICC governs, NFPA 13 as the referenced
  standard.
- `cfi-010`: "NFPA 1031 (2014) §4.3 (Field Inspection duty); IFSTA …
  8th ed. (inspection procedures)" · `cfi-011`: "NFPA 1031 (2014) §4.2.1
  (inspection reports); IFSTA … 8th ed." · `cfi-012`: "NFPA 1031 (2014)
  §4.2 (Administration duty); IFSTA … 8th ed." — JPR anchor first, FICE
  **8th** as the CFI study layer (9th stays the ICC layer).
- F-1's six: fi2-timed-009 (§906 + FICE 9th), -031/-032 (IFC Ch. 1 +
  FICE 9th), -033/-036/-038 (FICE 9th) — all verbatim as recorded;
  chapter/duty-level where disclosed, no invented pinpoints.

## (4) F-8 Lab provenance — CONFIRMED

- `webapp/lib/lab-data.ts`: `LabProvenance { authority, source, closers }`
  is declared and carried on all three unit interfaces (LabPack,
  LabCircuit, LabRadio); **14/14 units** carry a provenance block.
- The Oxygen Path circuit is the one **TRACED** unit — its field names
  emt-002, emt-003, emt-005, emt-008, emt-009, and its 5 emitted closer
  stems were compared against the live EMT bank: **5/5 verbatim match**.
- The other 13 units are flagged in-field as authored-inline /
  **UNTRACED** under Eric's reserved Lab accuracy pass — flagged, not
  silently passed, exactly as recorded.

## (5) F-10 claim family — NOT CONFIRMED (see RC-1)

- The audit's named old phrases — "a citation on everything", "each one
  citing its code section", "a code citation on every answer", "every
  question is keyed to the code section", "code citation on every" —
  grep to **0** across site/app/webapp sources **and** baked surfaces.
- The replacement copy is present and true against the census:
  about.html + app library.html carry "a source citation on every
  question — the code section, the standard, or the clinical guideline
  it was written from"; index meta/OG/CTA and the app README carry the
  short form; the webapp hero lede reads "keyed to the source your exam
  actually tests — the code section, the standard, or the clinical
  guideline"; the FAQ (visible + JSON-LD) matches.
- **But one in-family variant survives** in the webapp homepage trust
  strip — RC-1.

## (6) Segregation rider — CONFIRMED

- **M-1 (all placements):** "LAB-13 cross-listing: these are
  Firefighter I gear packs, cross-listed for Firefighter II…" present
  in baked ff2.html (member + visitor views), source ff2.html, static
  lab.html's #lab-ff section, the webapp ff2 cert page (source **and**
  prerendered ff2.html), the webapp Lab hub intro, and
  `webapp/lib/lab-lookup.ts` (`CROSS_LIST` map exposed as
  `LabCard.crossList`).
- **M-2 (code-proven in all three codebases):** static
  `gen_certs.py:511` — `_open = slug==='fi1' || slug==='fi2'`, lookup
  fix conditional on `_open`; app `files/app/demo.html` —
  `open = DG.slug === "fi1" || DG.slug === "fi2"`, lookup fix
  conditional; webapp `lib/missdeck.ts:67` —
  `OPEN_BOOK_CERTS = {"fi1","fi2"}`, and `components/QuizEngine.tsx`
  gates the lookup link on the set (lines 486, 553). CFI cannot fire
  the pointer in any codebase. (Observation, not a defect: a comment
  above the app gate still reads "open-book for fi1/fi2/cfi" — stale
  comment, correct code.)
- **M-3:** the production prerender `webapp/.next/server/app/cert/
  driver-operator.html` contains the Lab door card with
  `href="/lab#lab-do"` ("Open the Driver/Op…" card). Confirmed in the
  artifact, not the source alone.
- **M-4:** five pathway tags on `files/site/games.html`'s top shelf
  (Racer, Spot, both Crosswords, Word Search) and matching tags on the
  app demo's Racer + Spot sections.
- **S-1 interim:** "(the CFI-I reference shelf)" qualifier present in
  `files/site/cfi.html` and the baked member cfi.html. Nothing re-keyed.
- **App parity:** `files/app/pricing.html` carries the corrected line —
  "the Crossword and Word Search puzzles play on the website with the
  same PLUS account" — verbatim as recorded.

## (7) Deposits + Guardian — CONFIRMED

- `hidden_files/evolution-backlog.md`: **ED-1…ED-10, FG-1…FG-10, and
  APP-PARITY-1 are all present as full deposit entries** (verdict, gate,
  owner, effort, status read for each — not mere cross-references),
  lines 535–566.
- Guardian addendum is present in `hidden_files/Guardian Orphan Welcome
  - Build - 2026-10-18.md` (approval-as-written under Eric's delegation,
  publishes at launch). Git numstat for that file across the loop
  (4c612fe → 923a481): **6 insertions, 0 deletions**.
- Guardian note byte-identity: the cross-loop diff of every surface
  carrying the note (`files/site/emt.html`, `files/app/demo.html`,
  `webapp/app/cert/[slug]/page.tsx`) contains **zero changed
  Guardian-note lines** — the note is byte-identical.

## (8) Battery spot-reproduction — CONFIRMED

Re-run by this checker at HEAD 923a481 (not read from the record):

- `tei-audit.mjs` → **106 passed, 0 failed** (includes the
  byte-identical golden check against the recaptured golden).
- `tutor-audit.mjs` → **74 passed, 0 failed** (no flake this run).
- `tierfix-audit.mjs` → **38 passed, 0 failed**.

All three match the record's final corrected counts. The record's
mid-loop 105/106 + stale-golden episode is disclosed in its own
correction section and the golden's recapture rationale (3 differing
leaves, all `review[].citation`) is consistent with the F-9 citation
edits verified in item (1).

## Bonus check — F-4 / F-5 glossary labels — CONFIRMED

ITM now reads "CFI-I · NFPA 25 / NFPA 72 / NFPA 10" and Deflector
Clearance "CFI-I · NFPA 13 (applied in high-piled storage, IFC Ch. 32)"
in both `files/site/glossary.html` and `files/app/data.js`; the old
"CFI-I · IFC Chapter 9" label greps to 0 in both sources and in
`webapp/data/glossary.json`.

---

## Defects

### RC-1 — S4 (copy precision) — F-10 family variant survives
- **Location:** `webapp/app/page.tsx:79` (homepage trust strip; also
  present in the prerendered homepage).
- **Text:** "**Every answer** carries its code citation."
- **Why it's a defect:** this is the F-10 claim family in substance —
  a universal citation claim phrased with "code citation," the exact
  descriptor the audit found misdescribes the EMT desk (whose citations
  are education-standards topics and AHA clinical guidance, not code).
  Every other surface was rewritten to the "source citation" family;
  the fixer's closing grep evidently enumerated the audit's quoted
  phrases only and missed this variant. The universal half of the claim
  is true post-census (550/550); the residual defect is the "code"
  misdescription on a homepage-wide claim.
- **Fix:** align to the standing family — e.g., "Every answer carries
  its source citation."
- **Observation (not counted):** the static-site footer shorthand
  "Original practice questions with code citations" is generic (no
  universal claim) and was left as an observation for the parent's
  judgment, not a defect.

### RC-2 — S4 (hygiene, inert) — doubled pin inside a dev-only artifact
- **Location:** `webapp/.devdb-tutor.json` (gitignored local dev-mode
  database; one occurrence).
- **Text:** a stored historical mock tutor answer containing "AHA
  Guidelines (2025) (2025) — ACS guidance."
- **Why it's only S4:** the file is gitignored, ships nowhere, is not a
  corpus, source, or baked/prerendered surface, and the string lives in
  a past generated answer, not in any citation. The fixer's claim ("no
  '(2025) (2025)' in any baked site/app surface") is accurate as stated.
  Recorded so the census claim "0 anywhere" is never repeated without
  the qualifier; disposition is delete/regenerate the dev DB at
  convenience. Zero customer impact.

---

## Summary for the manager

- CONFIRMED: (1) census 550/550 · (2) F-7/F-6 boundary, re-derived
  17/17 · (3) F-1/F-2/F-3 citations · (4) F-8 provenance 14/14, Oxygen
  TRACED 5/5 verbatim · (6) segregation rider M-1…M-4 + S-1 + app
  parity · (7) deposits ED-1…ED-10 / FG-1…FG-10 / APP-PARITY-1 +
  Guardian byte-identity · (8) battery tei 106 · tutor 74 · tierfix 38,
  plus bonus F-4/F-5.
- NOT CONFIRMED: (5) F-10 only — RC-1 (S4), one surviving variant at
  `webapp/app/page.tsx:79`.
- RC-2 (S4): doubled pin confined to the gitignored dev DB.
- The fix loop is otherwise verified end-to-end from artifacts; its
  self-corrections (TEI golden, doubled pins) check out as disclosed.
