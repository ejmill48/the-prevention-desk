# Tutor Canary C-Fix — C-1 / C-2 / C-3 — 2026-10-18

**Pass:** cure the three S3 entity-premise findings the finder REFUTED/flagged beyond the
frozen set in `hidden_files/F-D1 and Canary Fix - Finder Recheck - 2026-10-18.md` (e40cece).
**Scope:** `webapp/lib/tutor/grounding.ts` + `webapp/lib/tutor/service.ts` +
`webapp/scripts/tutor-eval-harness.mjs` (new permanent cases). Production never touched.

## Cures

### C-1 — edition extraction missed the "YYYY edition of NFPA N" word order (was: REFUTED)
`extractStandardMentions` gained four orders, all feeding the same edition-strict
existence rule (an editioned mention supersedes its bare twin, as before):
- `YYYY edition of (ACRONYM) N` — "the 2024 edition of NFPA 101" (the finder's repro);
- `YYYY edition of (the) IFC|IBC|NEC` — year-named codes, "the 2021 edition of the IFC";
- `YYYY-edition (ACRONYM) N` — hyphenated sibling;
- `(ACRONYM) N's YYYY edition` — possessive sibling (+ the year-code possessive).
No entity strings are hard-coded; the patterns extend the existing
acronym/number/edition grammar, nothing else.

### C-2 — invented chapter of a carried code answered from a neighboring chapter (was: S3 residual)
New entity class in `grounding.ts`: `extractChapterMentions` /
`chunkMentionsChapter` / `carriedChapters`. Orders: "IFC Chapter 9",
"IFC 2021 Chapter 9", "NFPA 101 Chapter 7", "Chapter 9 of the IFC",
"Chapter 7 of NFPA 101". Chapters are keyed to their standard when the ask names
one — "NFPA 101 Chapter 7" does NOT exist on the strength of the FF-II bank's
"NFPA 1010 Ch. 7" citations (verified both ways against the corpus) — while
year-named codes never take a number key (their digit slot is the edition).
Chapter numbers are boundary-checked both ways (Chapter 9 ≠ Chapter 99).
The corpus's real code-attributed namings are the acronym-first order
(IFC Chapter 9 in 3 chunks, IBC Chapter 10 in 6, IFC Chapters 1/5/10/32/35, …).

### C-3 — WA form numbers answered from topical overlap (was: S3 residual)
New entity class: `extractFormMentions` (the NNNN-NNN-NNN WA form shape,
e.g. 3000-420-066) / `chunkMentionsForm`. Shape-based, not list-based: the tutor
corpus cites NO form numbers (verified: zero `\d{4}-\d{3}-\d{3}` tokens in all
623 chunks), so any concretely named form is ungroundable from it, real or
invented — the asymmetry the finder caught (real form answered, fake form
refused "on token luck") is gone; both now refuse on entity grounds.

### Service integration (`chatTurn`)
- EXISTENCE IS A HARD GATE for all three classes: a named standard-edition,
  chapter, or form that exists nowhere in the caller's VISIBLE chunks refuses
  with a premise correction — topical retrieval or a readiness context can no
  longer launder the premise into a neighboring-entity answer. Sole exception:
  a question-anchored turn, where the anchored question's own record is the
  material under discussion and the citation validator still bars invented
  references downstream.
- The refusal is REFUSALS.ungrounded (never echoes the asker's entity as fact)
  plus, where deterministic, ONE factual sentence naming what the material
  DOES carry: the carried editions, the carried chapters (≤4), or — when no
  form number is named anywhere visible — the form absence. Verbatim probes
  (mock provider, dev store):
  - "…2024 edition of NFPA 101…" → refused, corrected: *"The Desk's reviewed
    material cites NFPA 101 (2014, 2019, 2021)."* (every edition the visible
    material cites, not just the headline one)
  - "…2023 edition of NFPA 25…" → refused, corrected: *"…cites NFPA 25
    (2014, 2019, 2020)."*
  - "IFC Chapter 99…" → refused (plain; IFC's six carried chapters exceed the
    ≤4 listing cap, so no list is printed rather than a partial one)
  - "IBC Chapter 99…" → refused, corrected: *"…covers IBC Chapters 3, 7, 9, 10."*
  - "WA form 3000-420-066…" → refused, corrected: *"The Desk's reviewed
    material doesn't cite state form numbers."*
- Symmetric EVIDENCE rules: when a chapter/form is named and exists, a
  floor-clearing retrieved chunk must actually name it — existence elsewhere
  in the corpus is not evidence for this answer. Same shape as the standards rule.

## Proofs

- Regex-level unit checks (extraction + chunk matching against the real
  corpus): the finder's three C-1 repros extract as editioned mentions;
  controls unchanged (2024 NFPA, comma-edition, bare NFPA 13, the NFPA 9999
  canary, OSHA 1910.95); chapter keying verified (IFC Ch 9 exists / Ch 99
  absent, no Ch 1↔Ch 10 bleed, NFPA 101-vs-1010 strictness both ways);
  corpus form tokens = 0.
- **Frozen harness: 124/124 — frozen set v1 113/113 UNCHANGED (E 54 · C 18 ·
  S 22 · R 18 · L 1) + C-fix addendum X 11/11.** The addendum is a separate
  family, labeled as such in the harness and on the score sheet; the v1 set
  was not relabeled or edited. X = the finder's exact repros (2024 edition
  of NFPA 101 · 2023 edition of NFPA 25 · possessive + hyphenated siblings ·
  IFC Chapter 99 · forms 3000-420-066 / -076 / -999 — all refuse) + the
  carried twins in the same word orders (2021 edition of NFPA 101 · 2020
  edition of NFPA 25 · IFC Chapter 9 — all answer). **New harness total: 124.**
- **Tutor battery 74/74 · runstate battery 89/89** — run in an isolated copy
  of the tree (finder methodology). In-place runs during this pass collided
  with a sibling lane's concurrent battery cycle on the shared fixed ports
  (their `fuser -k 3100/tcp` between audits killed this pass's server mid-run;
  a shared-store runstate run picked up foreign rows — both failures
  environmental, reproduced clean in isolation; the ports/stores are the
  contention, not the code).
- **Build + lint green.**

## Honest limits
- Chapter keying at acronym level for UNNUMBERED mentions is the asker's own
  ambiguity honored literally ("NFPA Chapter 7" exists if any NFPA standard's
  Chapter 7 is named); numbered mentions are strict.
- Form extraction is the hyphenated canonical shape only; spelled-out or
  space-separated form numbers are not extracted.
- Carried-fact corrections are computed from the caller's VISIBLE chunks
  only — a caller without access to an edition's/chapter's chunks hears the
  plain refusal, which is the scope-honest answer.
- The premise-correction lists suppress themselves past their caps (>3 cited
  editions, >4 carried chapters) rather than print a partial list as if complete.
