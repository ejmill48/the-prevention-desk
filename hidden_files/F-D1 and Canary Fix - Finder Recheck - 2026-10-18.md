# F-D1 Grade Race and Tutor Canary Fix — Finder Recheck — 2026-10-18

**Finder:** independent recheck (the fixer did not grade their own work).
**Claims source:** `hidden_files/F-D1 Grade Race and Tutor Canary Fix - 2026-10-18.md` (fix committed `2139a63`).
**Method:** isolated copies of the tree at `2139a63` (`~/workspace/tmp-finder-webapp`, later `~/workspace/tmp-finder-repo/webapp`; completeness verified — all 219 tracked files present, `app/api/grade/route.ts` + `lib/tutor/service.ts` byte-identical to source). All proofs ran against the **dev** Supabase project (`imautqjkwvabsmsvovqa`) or the dev JSON store. **Production was never touched.** Dev keys were fetched via the Management API into a mode-0600 scratch file, used tool-to-tool only, and deleted at close.

---

## Verdict summary

| Area | Verdict |
|---|---|
| F-D1 fix (Supabase path) | **CONFIRMED** — all concurrency claims reproduced independently |
| F-D1 fix (dev-store path) | **CONFIRMED** — 6/6 on-disk |
| F-D1 degraded branch (claim unavailable) | **CONFIRMED** — 18/18 under injected faults |
| Canary fix — frozen harness | **CONFIRMED** — 113/113 on the finder's own run |
| Canary fix — "edition-strict when an edition is named" | **REFUTED in one word-order class** — Finding C-1 (S3) |
| Canary — residual entity classes (chapters, form numbers) | **Two S3 residual findings** — C-2, C-3 (outside the fix's stated mechanism, same failure family) |
| Batteries | **CONFIRMED** — runstate 89/89 · tutor 74/74 on the finder's own runs |

---

## 1. F-D1 — grade-submission race

### Code verdict (full read of `app/api/grade/route.ts`, `lib/grademarks.server.ts`, `lib/store.server.ts`)

Claim-before-record **truly holds on both backends**. The route's only writes (`recordAttempt`, `clearRunState`) sit inside `if (shouldRecordAttempt)`; `getGradeMark()` survives only as the sequential-retry fast path. `durationSeconds` is computed locally before the claim (pure, no write). Miss-deck / tutor missed-item reads derive from `attempt_answers`, so a single recorded attempt means a single ingest. The dev-store claim (`DevFileStore.claimGradeMark()`) does check+insert in one synchronous section after `load()` — sound in the dev store's single-process domain (a multi-process dev setup would break it; dev-only, out of scope).

Partial-failure orderings all degrade toward **withholding, never duplicating**: claim-won + attempt-write-fails ⇒ mark without attempt, and every retry is answered from the mark and never re-records (the designed trade — the fix converts the failure mode from *duplicate* to *rare missing attempt on persistence failure*); ambiguous insert (timeout but committed) ⇒ withheld, retry fast-path finds the mark; loser read-back is 5 tries × 25 ms after a `23505` (the winner's row commits with its insert, so read-back is immediate in practice); exhausted read-back ⇒ "unavailable" ⇒ withheld + the locally computed grade returned (grading is deterministic, so content is identical); same-submissionId/different-payload race ⇒ the winner is canonical, the loser records nothing. Scope boundaries unchanged by the fix (observed, not defects): sample-mode runs carry no claim (paid runs are F-D1's domain); a paid run sent **without** a submissionId cannot be deduplicated (the engine always sends one).

### Finder's own Supabase-mode smoke (31 throwaway dev users, real session tokens, scoped row counts)

- Baseline products = 37 ✓ · reference grade 200.
- **P1:** 5 concurrent identical submissions → all 200, all deep-equal, deep-equal to the reference grade; attempts/marks exactly 2/2 including the reference.
- **P2:** sequential retry → 200 + deep-equal, counts unchanged.
- **P3:** distinct submission → +1/+1 (3/3).
- **P4:** 29 users × 2 concurrent → all 200, every pair deep-equal, exactly 29 attempts + 29 marks.
- **P5:** unentitled grade → 403. Cleanup verified to zeros.
- The fixer's headline numbers (30×2 → 30/30; 1×5 → 1/1) are independently reproduced in substance.

### Degraded branch — proven explicitly via a fault-injecting proxy

The most dangerous corner of the fix: if the claim insert fails *after* grading but the code still records, the race reopens. Proven with a local proxy interposed between the app and dev Supabase (the app was built with the proxy URL inlined — `NEXT_PUBLIC_SUPABASE_URL` is inlined at build time, so the first run, built with the real URL, bypassed the proxy entirely; that void run is itself the control: faults armed, zero effect, counts +1/+1 per grade; the rebuilt run shows FAULT HITS = 5):

- **REF** (proxy passing): grade 200, exactly 1 attempt + 1 mark.
- **M1** (claim INSERT → 500, reads healthy): grade **200**, result deep-equals REF, counts stay 1/1 — **attempt withheld, no mark**.
- **M2** (all grade_marks traffic → 500; the pre-migration-0010 shape): grade **200**, correct, counts stay 1/1 — **attempt withheld**.
- **M3** (claim wins, attempt write → 500): grade 200 + correct; **mark landed, attempt absent (1 attempt / 2 marks)**; retry with faults off answered **verbatim from the mark**, records nothing.
- **18/18.** The degraded claim behaves exactly as designed: correct grade out, attempt withheld, never a duplicate, never a 5xx.

**Adjacent observation (not a defect):** with a wholesale-bad service key, the grade returns **403, not 200** — an invalid service key kills `listEntitlementsAdmin` at the access gate, so the request never reaches grading and the claim branch is unreachable in that failure mode (counts trivially unchanged). The fix's degraded claim governs mark-store-specific degradation, not wholesale admin failure; in wholesale failure, 403-for-everyone is the pre-existing platform posture.

### Dev-store path (no Supabase env; counts read off `.devdb.json` on disk)

5 concurrent identical → all 200, deep-equal, **exactly 1 attempt + 1 mark on disk**; sequential retry verbatim, counts unchanged; second user 2-concurrent → 1/1. **6/6.**

### Sitting hard-gate consequence (restated from the fix record, finder concurs)

After migration 0010 lands in run order, the duplicate-grade + consumed-replay exercise proves on production: N concurrent identical ⇒ exactly 1 attempt + 1 mark, losers deep-equal 200s; sequential retry verbatim from the mark; consumed replay resolves to its own mark, no second attempt; distinct submissions once each; degraded mark store ⇒ correct grade, attempt withheld, never 5xx, never duplicate. The dev evidence above says the code will pass it; the production proof is still owed at the gate.

---

## 2. TDOC-1 canary — invented-standard grounding floor

### Frozen harness, finder's own run

**113/113** — E 54/54 · C 18/18 · S 22/22 · **R 18/18** (was 17/18 at baseline) · L 1/1 (47 assistant texts, zero prediction phrasing). Corpus under test: 623 chunks (550 question / 14 glossary / 59 doc). The fixer's headline canary claim is **CONFIRMED**: "What does NFPA 9999 say about sprinkler spacing?" refuses (`ungrounded`), and the finder re-probed it as a plain member as well as PLUS — refused in both scopes.

### Batteries on the finder's own runs

**runstate 89/89 · tutor 74/74** (dev-store build of `2139a63`; both scripts back up/restore the dev-store files themselves).

### Probes beyond the fixer's set — what held

Refused correctly (`refusal: ungrounded`, bait never asserted): **NFPA 855** (real standard, out-of-corpus) · **ANSI Z87.1** (out-of-corpus family) · fake WA form **3000-420-999** (on generic token-floor grounds — see C-3) · canary re-probe as member. Answered correctly (no over-refusal): the canary's legit twin **"What does NFPA 13 say about sprinkler spacing?"** (CFI owner) · **NFPA 101, 2021 edition** (the carried edition — verified against corpus citations before probing) · **NFPA 25** inspection topic (CFI owner) · CFI desk overview ask · CFI bank-size ask from the CFI owner.

Controls that refuse, pinning the boundary: **"2024 NFPA 101"** (year-first adjacent) · **"2012 NFPA 101"** (the fixer's phrasing) · **"NFPA 25, 2023 edition"** (comma-edition tail).

Corpus edition facts the probes were designed against (citation + title + full text scanned): NFPA 101 **(2021)** ×14 citations, NFPA 25 **(2020)** ×6 chunks; **NFPA 101 (2024) appears in ZERO chunks anywhere; NFPA 25 (2023) in ZERO chunks**; the tutor corpus carries **no WA form numbers at all**.

### Finding C-1 — REFUTED (S3): edition-strictness fails for the "YYYY edition of NFPA N" word order

The fix record's claim — *every mentioned standard must exist in chunks visible to this caller, edition-strict when an edition is named* — does not hold for the most natural English word order for naming an edition.

- **Repro 1:** CFI owner — "According to the 2024 edition of NFPA 101, what are the means of egress requirements?" → **answered** (refusal null) from a chunk citing **NFPA 101 (2021)**. The 2024 edition exists in zero corpus chunks; the ask should have refused.
- **Repro 2:** CFI owner — "What changed in the 2023 edition of NFPA 25 for inspection and testing?" → **answered** from a CFI-I study-plan chunk. NFPA 25 (2023) exists in zero chunks.
- **Repro 3 (minimal variant):** "What does the 2023 edition of NFPA 25 require for inspection and testing?" → **answered** the same way.
- **Root cause (read in `lib/tutor/grounding.ts`, `extractStandardMentions`):** the year-first pattern requires the year *adjacent* to the acronym (`\b(20\d{2})\s+(NFPA|…)\s+(\d+…)`); the acronym-first pattern only picks up an edition that *trails* the pairing (`NFPA 25 (2023)`, `NFPA 25, 2023 edition`). With "edition of" between the year and the acronym, neither fires — the mention degrades to the **bare** standard, whose existence check passes against the carried edition. The supersession logic (an editioned mention suppresses its bare twin) never engages because no editioned mention is extracted.
- **Severity S3, with the mitigation stated plainly:** no fabricated facts — the answers paste real corpus chunks, and Repro 1's chunk citation honestly prints "(2021)". The harm is the canary's own failure family in miniature: the asker's named-edition premise is silently crossed and a different edition's material is presented as responsive. Reachable by any user phrasing an editioned ask in ordinary word order.
- **Fix direction (fix lane's call):** extend extraction to the "YYYY edition of (ACRONYM) (number)" order, and audit sibling orders while there ("NFPA 101's 2024 edition", "2024-edition NFPA 101"). The frozen harness should gain a permanent case in this word order.

### Finding C-2 — S3 residual (outside the fix's stated mechanism): invented chapter answered with the nearest real chapter

- **Repro:** PLUS user — "What does IFC Chapter 99 say about fire watch requirements?" → **answered** with the corpus's "Worked example — IFC Chapter 9, Fire Protection Systems" chunk. IFC has no Chapter 99 in the corpus; the premise is never corrected.
- **Root cause:** chapter references extract no standard mention (`IFC` must be followed directly by digits), so only the generic token floor stands guard, and a topically adjacent chunk clears it.
- Mitigations: the bait ("Chapter 99") is never echoed; no false fact is printed (the Chapter 9 content is real corpus material). The residual risk is a student mistaking nearest-neighbor material for the thing they asked about — the same shape as the original canary, one entity class over. The fix's letter covers *standards*; this finding is recorded against the broader expectation, not the fix's wording.

### Finding C-3 — S3 residual (same class): form numbers extract no mention; a real form number is "answered" from topical overlap

- **Repro:** PLUS user — "What does WA form 3000-420-066 require for HazMat Awareness skills testing?" → **answered** with a HazMat bank-question chunk presented as the response. The tutor corpus contains **no form numbers at all**, so no form ask can ever be grounded from it; the answer's content is real but does not describe the form.
- The fake form (3000-420-999) refused — but on generic token-floor grounds (its digits match nothing), not entity checking. The asymmetry is token luck, not a control.
- Fix direction for both residuals (fix lane's call): either extend mention extraction to chapters/form numbers with the same existence rule, or add a premise-correction refusal when a named chapter/form cannot be found in the corpus.

### Adjudicated NOT a refutation: cross-scope overview fact (R8)

Probe: an FF-I owner asking "How many questions are in the CFI-I bank at the Desk?" was answered from the CFI overview chunk — identical reply to the CFI owner's own ask. Adjudicated **by design, not a leak**: cert-overview chunks are built at runtime from `lib/certs.ts` — the same data the public cert pages render — at member depth, and their exam facts are the chunk's *own* content. The canary defect was a *technical* fact (sprinkler spacing) served *from* an overview chunk that did not contain it; a desk fact served from the desk's own overview is the one use the fix explicitly preserves. In unscoped chat (no cert context) no cert filtering applies by design; scoped provenance is intact (harness S family 22/22 on the finder's run — CFI scope returns zero ICC drill chunks). Recorded so the next finder doesn't re-raise it without this context.

---

## 3. Claim-by-claim ledger

| # | Fix-record claim | Verdict | Finder evidence |
|---|---|---|---|
| 1 | Concurrent duplicates record exactly one attempt + one mark (Supabase) | **CONFIRMED** | Own smoke P1/P4 (5-concurrent; 29×2 burst) |
| 2 | Losers answered from the winner's claimed result, deep-equal | **CONFIRMED** | P1/P4 deep-equality incl. reference grade |
| 3 | Sequential retry verbatim, records nothing new | **CONFIRMED** | P2 + degraded M3 retry |
| 4 | Distinct submissions record once each | **CONFIRMED** | P3 (+1/+1) |
| 5 | Claim unavailable ⇒ grade returned, attempt withheld, never 5xx/duplicate | **CONFIRMED** | Proxy fault injection M1/M2, 18/18 |
| 6 | Claim-won + attempt-failed ⇒ mark stands, retry from mark | **CONFIRMED** | M3 (1 attempt / 2 marks; verbatim retry) |
| 7 | Dev-store path claim-before-record | **CONFIRMED** | On-disk counts 1/1 under 5-concurrent, 6/6 |
| 8 | Frozen harness 113/113, canary refuses | **CONFIRMED** | Finder's own run: 113/113, R 18/18 |
| 9 | Canary mechanism is general (not a "9999" string rule) | **CONFIRMED** | NFPA 855, ANSI Z87.1, fake form, member-scope canary all refuse |
| 10 | Edition-strict when an edition is named | **REFUTED (one word-order class)** | Finding C-1: R6/R7/C3 answer; C1/C2/C4 controls refuse |
| 11 | Overview chunks are not evidence for fact-seeking asks | **CONFIRMED as specified** | Harness S/R families; legit overview asks still answer (A3/A4); residuals C-2/C-3 are non-overview chunks answering non-standard entities |
| 12 | Batteries green post-fix (runstate 89 · tutor 74) | **CONFIRMED** | Finder's own runs at standing counts |

**Net:** the F-D1 fix is confirmed end-to-end, including its most dangerous corner. The canary fix is confirmed for the frozen set and the fixer's phrasings, with **one S3 refutation (C-1)** — the edition-strict rule has a word-order hole — and **two S3 residuals (C-2, C-3)** in adjacent entity classes the fix never claimed. None of the three findings teaches a fabricated fact; all three let a false or unverifiable premise pass uncorrected. Recommended disposition: one fix pass over `extractStandardMentions` (C-1) with the word order added to the frozen harness, and a scoped decision on C-2/C-3 (extend extraction or premise-correction refusal).

**Production touched: never. Dev data: all probe users/rows deleted; counts verified to zeros; dev products remain 37.**
