# Tutor Canary C-Fix — Spot Recheck — 2026-10-18

**Finder:** independent spot recheck (the fixer did not grade their own work).
**Claims source:** `hidden_files/Tutor Canary C-Fix - 2026-10-18.md` (fix committed `ffff50b`).
**Refutation source:** `hidden_files/F-D1 and Canary Fix - Finder Recheck - 2026-10-18.md` (findings C-1/C-2/C-3).
**Method:** isolated copy of the tree at `ffff50b` (`~/workspace/tmp-canary-spot`, `git archive`
extraction, completeness spot-verified against HEAD); `npm ci` + `npm run build` green in the
copy; all live probes ran against `next start` booted from the copy (mock provider, dev store)
on uncontended ports. Corpus facts were computed independently from the shipped
`data/tutor/corpus.json` with the shipped matchers transcribed verbatim, plus a scope mirror
transcribed from the harness's cited mirror of `visibleChunks`. **Production was never touched.**

---

## Verdict summary

| # | Item | Verdict |
|---|---|---|
| 1 | Finder's exact repros refuse / premise-correct | **CONFIRMED** (4/4, suffixes byte-identical to the record's quotes) |
| 2 | Answer-controls still answer (no over-refusal regression) | **CONFIRMED** (6/6, incl. NFPA 1010 Ch. 7 both directions) |
| 3 | Adversarial siblings (8 new probes) | **CONFIRMED** (8/8) |
| 4 | Harness 124/124 · tutor battery 74/74 on the finder's own runs | **CONFIRMED** |
| 5 | Diff: no hard-coded entity strings; anchored exception contained | **CONFIRMED** |
| — | Record prose: "IFC's six carried chapters" | **S4 imprecision** — every chat-caller scope carries **seven**; behavior unaffected |

**Net: the C-fix CLOSES C-1, C-2, and C-3 at mechanism level. No refutations.**

---

## 0. Corpus facts, verified independently (the ground the probes stand on)

- Corpus = **623 chunks** (550 question / 14 glossary / 59 doc) — matches both records.
- **Form-shaped tokens (`\d{4}-\d{3}-\d{3}`) in the whole corpus: 0** — C-3's premise holds;
  any named form is ungroundable from this material, real or invented.
- **"NFPA 1010 Ch. 7" is named in 34 chunks** (FF-II bank; e.g. q:ff2-016 citation
  "NFPA 1010 Ch. 7 (vehicle rescue operations)") — the entity EXISTS.
- **"NFPA 101 Chapter 7" under the strict numbered patterns: 0 chunks** — the entity does
  NOT exist, and 1010's chapters cannot bleed into it (negative-lookahead keying verified
  in the matcher and live in probe R5 below).
- Carried editions, CFI-owner-visible set (transcribed `chunkMentionsStandard`):
  **NFPA 101 → 2014, 2019, 2021 · NFPA 25 → 2014, 2019, 2020** — exactly the editions the
  fix record's premise corrections print.
- Carried chapters: **IBC → 3, 7, 9, 10** (all scopes) — exactly the record's printed list.
  **IFC → 2, 5, 9, 10, 32, 35, 51 (seven)** for member, PLUS, and CFI-owner scopes alike.
- IFC Chapter 9 is named in exactly **3 chunks** (the record's count), at member/member/
  packet depth; the two member-depth ones are visible to a PLUS caller.

## 1. The finder's exact repros — all refuse, corrections byte-exact

Live probes (mock provider, dev store) against the isolated build:

- **R1** (CFI owner) "According to the **2024 edition of NFPA 101**, what are the means of
  egress requirements?" → `refusal: ungrounded`, ending verbatim: *"The Desk's reviewed
  material cites NFPA 101 (2014, 2019, 2021)."* — byte-identical to the fix record's quote
  and to §0's independent computation. **CONFIRMED** (this is the C-1 repro that ANSWERED
  pre-fix, from a 2021 chunk, with the premise silently crossed).
- **R2** (CFI owner) "What does the **2023 edition of NFPA 25** require for inspection and
  testing?" → `ungrounded` + *"The Desk's reviewed material cites NFPA 25 (2014, 2019,
  2020)."* **CONFIRMED.**
- **R3** (PLUS) "What does **IFC Chapter 99** say about fire watch requirements?" →
  `ungrounded`, PLAIN (no chapter list printed). The carried count exceeds the ≤4 listing
  cap, so the suppression behaves as designed. **CONFIRMED** (the C-2 repro).
- **R4** (PLUS) "What does **WA form 3000-420-066** require for HazMat Awareness skills
  testing?" → `ungrounded` + *"The Desk's reviewed material doesn't cite state form
  numbers."* **CONFIRMED** (the C-3 repro — real and invented forms now refuse on the
  same entity grounds; the token-luck asymmetry is gone).
- **P-IBC** (PLUS, closing the record's fourth quoted probe) "What does **IBC Chapter 99**
  say about means of egress?" → `ungrounded` + *"The Desk's reviewed material covers IBC
  Chapters 3, 7, 9, 10."* — byte-identical to the record's quote and to §0. **CONFIRMED.**

## 2. Answer-controls — the regression risk, discharged

- **A1** (CFI owner) "According to the **2021 edition of NFPA 101**, …means of egress…"
  → ANSWERED from a chunk citing "NFPA 101 (2021), Ch. 6 … and Ch. 36/37 (mercantile)".
- **A2** (CFI owner) "What does the **2020 edition of NFPA 25** require…" → ANSWERED
  from the CFI-I plan chunk whose reference shelf cites NFPA 25 (2020).
- **A3** (FF-II owner) "What does **NFPA 1010 Chapter 7** cover about vehicle extrication
  scene hazards?" → ANSWERED from a chunk cited "NFPA 1010 Ch. 7 (vehicle rescue
  operations)". The fix's "NFPA 1010 Chapter 7 EXISTS" direction: **CONFIRMED live.**
- **R5** (FF-II owner — the same caller, the sharp direction) "What does **NFPA 101
  Chapter 7** say about vehicle rescue operations?" → **REFUSED, plain**. Vehicle rescue
  is exactly what the 34 visible NFPA 1010 Ch. 7 chunks teach — topical overlap is
  maximal, the caller owns the 1010 material, and the answer still does not cross to
  NFPA 101. "NFPA 101 Chapter 7 does NOT exist": **CONFIRMED live, both directions.**
- **A5** (PLUS) "What does **IFC Chapter 9** say about fire protection systems?" →
  ANSWERED from "Worked example — IFC Chapter 9, Fire Protection Systems".
- **A6** (member) overview ask about the CFI desk → ANSWERED from the cert-overview
  chunk (the by-design use the earlier recheck adjudicated; unchanged).
- **A7** (CFI owner) "What does **NFPA 13** say about sprinkler spacing?" → ANSWERED
  (the original canary's legit twin; no over-refusal crept in with the new gate).

## 3. Adversarial siblings (finder's own, beyond both records' probe sets)

- **S1** hyphenated, uncarried: "the **2023-edition NFPA 25**" → REFUSED + the NFPA 25
  (2014, 2019, 2020) correction. 
- **S2** possessive, uncarried: "**NFPA 25's 2023 edition**" → REFUSED + same correction.
- **S3** possessive, CARRIED: "**NFPA 101's 2021 edition** …means of egress?" → ANSWERED
  (the possessive order does not over-refuse its true twin — the regression twin of S2).
- **S4** chapter-first, carried: "**Chapter 9 of the IFC** …fire protection systems?" →
  ANSWERED from the same Chapter 9 chunk as A5.
- **S5** chapter-first, invented: "**Chapter 99 of the IFC**" → REFUSED plain (the 9 ≠ 99
  boundary holds in the chapter-first order too, not just acronym-first).
- **S6** invented standard in the new order: "the **2024 edition of NFPA 8888**" →
  REFUSED plain (no carried editions exist to list).
- **S7** out-of-corpus standard in the new order: "the **2022 edition of ASHRAE 90.1**"
  → REFUSED plain (corpus names ASHRAE 90.1 in 0 chunks — §0).
- **S8** form, different digits, same shape: "WA form **1234-567-890**" → REFUSED + the
  form-absence sentence — extraction is the SHAPE, not a list of known forms.

**8/8 CONFIRMED.** The new word orders generalize; none of them is keyed to the finder's
literal strings.

## 4. Harness + battery, finder's own runs (isolated copy)

- **Frozen harness: 124/124** — E 54/54 · C 18/18 · S 22/22 · R 18/18 · L 1/1
  (**frozen set v1 = 113/113, unchanged**) + **X addendum 11/11** (8 refusals: the
  finder's C-1/C-2/C-3 repros incl. forms -066/-076/-999; 3 answers: the carried twins).
  The harness diff confirms the v1 families were not relabeled or edited — family X is
  additive, and the score sheet prints the split. Corpus under test: 623 chunks.
- **Tutor battery: 74/74** (ports 3100–3103 verified free before the run; the C-fix
  record's note about main-tree port contention did not recur in isolation).

## 5. Diff read — mechanism, not strings; the anchored exception

**No hard-coded entity strings in the fix logic.** `grounding.ts` + `service.ts` add only:
regex orders over the acronym grammar (`STANDARD_ACRONYMS`), year SHAPES (`20\d{2}`),
chapter shapes (`\d{1,3}`), the form SHAPE (`\d{4}-\d{3}-\d{3}`), and runtime-computed
carried sets (`carriedEditions` scans a generic 2010–2030 window and keeps only years
the caller's chunks actually name; `carriedChapters` re-runs the shipped extractor over
chunk text). Specific years/chapters/forms appear as literals ONLY in the harness's X
probe cases — the frozen instrument naming its probes, not the mechanism keying on them.
A "9999"-style string rule would have failed S6/S7/S8; all three refuse on shape +
corpus-existence grounds. **CONFIRMED.**

**The question-anchored exception cannot launder a false premise in ordinary chat.**
Code: `anchored = Boolean(questionChunk && candidates.includes(questionChunk))`, and
`questionChunk` exists only when the request carries a real bank `questionId` (unknown
ids are 400 at the door). Three live proofs:

- **Ordinary chat never anchors:** R1 is an unanchored turn — the hard gate fired.
- **A foreign questionId cannot anchor:** **S9b** — a plain member sent R1's message
  with `questionId: "cfi-001"` (a CFI packet question outside member scope). The chunk
  is not in the member's candidate set, so `anchored` was false, the gate fired, and
  the turn REFUSED with the NFPA 101 (2014, 2019, 2021) correction. The exception
  cannot be switched on with someone else's question.
- **Inside a legitimate anchored turn, the premise is not taught:** **S9a** — the CFI
  owner sent R1's message anchored to cfi-001 (in-scope). The gate was skipped, as
  designed, and the reply answered about THE ANCHORED QUESTION's record (inspection
  reports; its own citations — NFPA 1031 (2014) §4.2.1, IFSTA 8th ed.). The reply
  never mentions NFPA 101, never mentions any edition, and asserts nothing about the
  asker's premise; its references trace to the material handed in, which is what the
  downstream citation validator admits. The premise passes *uncorrected* — the
  documented trade, stated in the code and the fix record — but it is not laundered
  into an answer about the invented entity. With the live provider the same
  retrieved-only composition + validator bound the reply to handed-in material.

**CONFIRMED as designed**, with the trade named rather than hidden: in an anchored
turn a false-premise sentence in the message gets no correction sentence back. That
is the fix record's own stated scope ("the anchored question's own record is the
material under discussion"), and the anchor is reachable only with a real, in-scope
question the caller is already studying.

## 6. The one blemish — S4, record prose only

The fix record says the IFC Chapter 99 refusal prints no list because "IFC's **six**
carried chapters exceed the ≤4 listing cap." Independent computation (§0) finds
**seven** carried IFC chapters — {2, 5, 9, 10, 32, 35, 51} — under the shipped
extractor, identically for member, PLUS, and CFI-owner candidate sets. The behavior
claim (cap exceeded → plain refusal) is correct and live-verified (R3, S5); only the
count in the prose is off by one. No code consequence; noted so the next reader
trusts the record's behavior claims at their verified strength and its asides at
one notch less.

## Disposition

C-1, C-2, C-3 are **closed** — extraction covers the natural word orders and their
hyphenated/possessive/chapter-first siblings, existence is a hard gate for standards,
chapters, and forms alike, premise corrections print corpus-derived carried facts
byte-identical to independent computation, and the carried twins in every new word
order still answer. The frozen harness grows honestly: 113 + 11 = **124/124**, tutor
battery **74/74**, both on this finder's own isolated runs.

**Production touched: never. Probes ran only against the isolated copy's dev store;
the copy was restored to archive state afterward (probe store files removed).**
