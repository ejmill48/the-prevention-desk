# EMT-062 Cure Pass — Results — 2026-10-19

**Status: CURED — PENDING INDEPENDENT SPOT RECHECK** (the spot recheck rides the Hunt #4 recheck).

**The ruling executed.** Eric, Oct 19, 2026, 4:29 AM PDT (widget tap): *"Re-key emt-062 to the 2025 sequence."* Authority: `hidden_files/AHA 2025 EMT Key-Check Scoping - 2026-10-19.md` §3 (the flag) + §8 (the propagation census). The §8 census was re-verified against the tree before any edit and matched file-for-file (stem census on "clutching his throat": master + bank + corpus + both pools, nothing else).

## What changed

**1. The master** — `files/sample-pack/Free Sample Pack NREMT EMT v1 - DRAFT.md`, Q62 (emt-062's source):
- Option B, the keyed answer, rewritten in place (key letter/index unchanged — Answer B / answerIndex 1):
  - OLD: *"Deliver abdominal thrusts until the object is expelled or he becomes unresponsive"*
  - NEW: *"Alternate cycles of 5 back blows and 5 abdominal thrusts until the object is expelled or he becomes unresponsive"*
- Explanation rewritten. The back-blow dismissal is dead. NEW explanation: *"Silent, with no effective cough and no air exchange, is a complete obstruction — the current AHA sequence is cycles of 5 back blows and 5 abdominal thrusts, alternating until the object clears or he goes unresponsive (then CPR, checking the mouth before ventilations). Encouraging coughing (A) is the play for a *partial* obstruction with good air exchange — he has neither. Blind sweeps (C) push objects deeper; you only remove what you can see. Back blows (D) are half the treatment, but one blow followed by a minute of watching is not the cycle — you give five, then five thrusts, and keep cycling while his brain gets no oxygen."*
- Stem, options A/C/D, the citation (*National EMS Education Standards — Foreign body airway obstruction; AHA Guidelines (2025)*), and the domain are unchanged. The teaching now matches emt-143's ("current AHA guidance cycles five back blows with five abdominal thrusts") — the bank no longer contradicts itself.

**2. Re-derivation** — full pipeline (`python3 ~/workspace/tmp-build/build_all.py` → **BUILD OK, all suites green**) re-derived the bank JSON and both QOTD pools from the cured master; `node webapp/scripts/build-tutor-corpus.mjs` re-derived the tutor corpus.

**3. The flag is closed** — Currency Register **STD-07**: the flag text is preserved and a `[FLAG CLOSED 2026-10-19: …]` annotation is appended inside the row citing Eric's ruling and this record (the register's own append-only correction convention, cf. STD-04); status now reads `VERIFIED (flag closed 2026-10-19)`.

## Proof

**Whole-estate leaf-diff** (method: full-tree snapshot pre-cure at `/tmp/emt062-precure/tree`, `diff -rq` post-cure, then per-file JSON leaf comparison). Across the entire goal tree, **exactly 6 files changed**: the master, `webapp/data/questions/emt.json`, `webapp/data/tutor/corpus.json`, `webapp/data/tutor/manifest.json`, and the two QOTD pools. Outside the tree, the only changed bake output is `views/app/vault.enc.json` (the encrypted app vault carrying the QOTD pool) plus the pipeline's refreshed preview ZIPs — both follow from the pool change.

- **Bank (`emt.json`, 150 items):** exactly ONE item changed — emt-062, fields `options` + `explanation` only. `answerIndex` stays 1; the keyed option is now the 2025 sequence. **emt-143 is byte-identical**, as are all other 148 items.
- **QOTD pools (both):** 480 entries pre and post; membership AND order identical (stem-sequence comparison); exactly ONE entry changed (index 211, fields `n` + `o` — explanation + options); its key index stays 1, now keying the 2025 sequence. The two pools remain **byte-identical twins**. Generator constants untouched (N=480 · STEP=89 · EPOCH = 2026-10-16 in `qotd_pool.py`, unedited).
- **Tutor corpus:** 623 chunks pre and post. `q:emt-062` changed (`text` + `bankHash`) and now carries the cured key and explanation.
- **Old-text census:** the old key text (*"Deliver abdominal thrusts until the object is expelled…"*) returns ZERO hits in every live carrier (master, bank, corpus, both pools). The old dismissal phrase survives only inside emt-067's own unrelated stroke explanation (*"spends the window at the curb"* — a different item's legitimate usage, untouched), and in historical records that quote it.
- **Fences:** every file carrying the Codie Harrington review and all other fenced content is byte-identical pre/post (none appears in the changed-file list). Glossary output unchanged.

**Batteries (all at standing counts, none moved):** pipeline BUILD OK (incl. site QA + app tests **141/141**) · TEI audit **106/106** · tutor audit **74/74** · profile-library **90/90** · upgrade-access **123/123**.

## ⚠️ Found condition for the recheck — corpus sync of three prior sweep cures

Rebuilding the corpus changed **four** chunks, not one. The other three are NOT new content and NOT this pass's edits: the shipped corpus had been generated 2026-10-18 23:02 UTC, *before* the Full-Team Sweep fix pass (commit `363fe41`) cured three bank items, and the corpus was never re-derived afterward. This pass's re-derivation synced them, leaf-verified against the current banks:

- `q:ff1-139` — citation only: "NFPA 1010 §6.3…" → **"49 CFR 177.817(e)…"** (sweep cure SW-19/20 family) — now equals the bank item exactly.
- `q:ff2-025` — citation only: "NFPA 1010 Ch. 7…" → **"NFPA 1010 §7.5…"** (sweep cure) — now equals the bank item exactly.
- `q:emt-140` — `text` synced to the bank's current explanation (the sweep's rationale-consistency cure; key unchanged) — now equals the bank item exactly.

Each chunk's `bankHash` updated with its content, restoring the corpus invariant (chunk ≡ bank item) that the hash exists to police. Direction of sync is bank → corpus, the only lawful direction; no content was authored in this step. **The spot recheck should verify these three chunks against their bank items and the sweep record** — until this pass, the tutor would have taught the pre-cure ff1-139/ff2-025 citations and the old emt-140 rationale.

`manifest.json` changed only in `generatedAt` + `corpusHash`, as designed.

## Scope discipline

Nothing outside the §8 carrier set was edited by hand: one master edit, one register annotation, this record. All other changes are pipeline/corpus-builder outputs. No option reordering was needed — the keyed option sits at index 1 in every carrier, before and after.
