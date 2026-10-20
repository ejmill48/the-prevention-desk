# Combined Independent Recheck — H4 Fix · RC Cure · EMT-062 Cure — 2026-10-19

**Finder:** independent recheck lane (built none of the three passes). **Tree under test:** `git archive` of main HEAD `147de1c`, extracted to an isolated mirror at `~/finder-work/fh-recheck/` (fake HOME; tooling copied from the mirror's `hidden_files/build-tooling` with its `/home/hatch` path constants shimmed to the mirror; dev vault keys copied as files, never printed; `node_modules` copied, not symlinked — Turbopack refuses out-of-root symlinks; a git repo was initialized in the mirror over the identical content for git-reading harnesses). Every count below is the finder's own measurement on the mirror or a read-only `git show` against the main repo. **Main-tree integrity:** `git status --porcelain` captured before any work and re-captured at the end — **byte-identical**, HEAD unchanged at `147de1c`. The only main-tree write in this recheck is this record, committed by explicit path.

**Nothing is REFUTED.** One subject confirms with notes; the process gate in §4 is the recheck's one forward recommendation.

## Verdict summary

| Subject | Verdict |
|---|---|
| A · Hunt #4 Fix Pass (`33678a0` · `295dc23` · record `d816d4d`) | **CONFIRMED-WITH-NOTES** (A-N1 pre-existing mirror asymmetry · A-N2 rehearsal evidence route) |
| B · RC Cure spot-verify (`c0c09ef`) | **CONFIRMED** |
| C · EMT-062 Cure (`7f02374` · record `147de1c`) | **CONFIRMED** — including the found condition, verified hardest (§3.4) |

---

## 1 · Subject A — Hunt #4 Fix Pass

### H4-01 — predicate cure + RLS mirror: CONFIRMED
- `canAccessSystem` (`webapp/lib/entitlements.ts`) honors `${cert}-system-upgrade` for its own cert, one commented clause; the Oct 17 kit/voucher clauses and all other arms unchanged.
- **Migration `0013_upgrade_access.sql`** — programmatically diffed against the final `questions by access` policy in `0002_seed_products.sql` (whitespace-normalized): the **only** difference is the inserted disjunct `or public.has_product(auth.uid(), cert || '-system-upgrade')`. Drop/recreate shape, policy name, and every other clause are identical to the policy already applied on production. The SQL is correct and minimal.
- **Finder's independent predicate test** (own script, libs compiled standalone — not the fixer's battery): enumerated **all 37 catalog slugs** (+ empty set) × 6 certs = **228 single-entitlement cases**, comparing `canAccessSystem` against the RLS logic re-derived from 0013's text. **The cured upgrade clause agrees in both layers everywhere**: each cert's upgrade opens exactly its own system and no other cert's, in the app predicate and in the policy logic alike.
- **A-N1 (note, pre-existing — NOT introduced by this pass):** the 228-case census found exactly **4 disagreements**, all one shape — `career-track` × {ff1, emt, ff2, cfi}: the SQL policy grants `career-track` unconditioned, while the app predicate scopes it to fi1/fi2. Verified pre-existing two ways: the fix commit's diff does not touch the career-track line in `entitlements.ts` (grep of `33678a0` = no hit), and the identical unconditioned clause sits in 0002's applied policy. The app layer (page / runs / grade gates) is the stricter side, so no buyer-facing over-grant results; but the two layers are not the exact mirrors the Desk's convention claims. **Routing (Coordinator):** a future migration may scope the SQL clause to FI certs for exact parity — not a launch blocker, not part of H4's cure scope, and this finder does not soften it into the pass's verdict: H4-01's own clause is an exact mirror.
- **A-N2 (evidence route):** the record's dev-rehearsal read-backs (pre-state policy without the clause → clean apply → read-back with clause → second apply clean) could not be re-performed by this finder: the registered Supabase connector helper is GET-only (projects/organizations/raw GET; no SQL endpoint), so no independent `pg_policies` read of the dev project (`imautqjkwvabsmsvovqa`, confirmed ACTIVE_HEALTHY via the connector) was possible from this lane. Per the brief's fallback, the policy was instead **re-derived from the migration text and tested against all 37 slugs** (above), and its structural identity to the already-applied 0002 policy is proven by diff. The rehearsal claim is consistent with everything observable; its live read-back remains the fixer's evidence.

### H4-02 — ladder enforcement at both fences: CONFIRMED
- **Map:** `LADDER_RUNGS` = exactly **7 rungs** (finder's enumeration against the ruled pairs: six `{cert}-system-upgrade` ← `{cert}-guide` → `{cert}-system`, plus `fi2-guide-upgrade` ← `fi1-guide` → `fi2-guide`) — all pairs correct.
- **Buy fence:** `purchaseGate()` (`lib/library.ts`) resolves owned (direct or via `coveringSlug`, so bundle owners unlock rungs and delivered-coverage reads owned) → `ladder-locked` (no buy control; prerequisite named) → `open`. `components/BuyButton.tsx` renders exactly those states, including the verbatim note *"Owner pricing — this price belongs to owners of the {prerequisite}…"*. An expired guide does not unlock (battery matrix, reproduced).
- **Grant fence (backstop):** `lib/store.server.ts` — `LADDER_HELD_STATUS = "held_ladder_prerequisite"` exported; the webhook grant path refuses a ladder grant without the persisted prerequisite, writes **zero entitlement**, records the order held **on the buyer's account** with `raw.ladder_held`, and **both claim-heal paths (Supabase + dev) re-check the prerequisite per row**. Held ≠ unmatched, so claim-heal cannot launder it; redelivery and later guide purchase do not revive it (all asserted over HTTP in the battery, reproduced below). Never charge-and-strand: the refusal is recorded, visible, and reconcilable by a named human act.
- **$39 rung both ways:** refused for a stranger, granted to the FI-I guide owner — battery's closing checks, reproduced.

### H4-03 — BuyButton consults COVERS: CONFIRMED
The BuyButton's owned state is `purchaseGate` (direct + COVERS coverage + ladder-delivers coverage), rendering **"✓ Yours — via {name}"** — the library's own language. No exact-slug-only path remains in the component (the fix removed the bare `ownsProduct` import; confirmed in the commit diff). Bundle/kit/crew owners are no longer offered covered components at full price; the battery's Phase 1 matrix covers each owner class.

### H4-04 — kit COVERS + library display: CONFIRMED
`COVERS` gains `"fi2-exam-room-kit": ["fi2-guide", "fi2-system"]` and `"ff1-exam-room-kit": ["ff1-guide", "ff1-system"]` under the pair-only scope comment (never decks/PLUS). The profile-library battery's kit assertions (coveringSlug covers guide + system; the owner's guide/system/full-deck items resolve owned *via the Kit*; a non-owner reads them as not-theirs) all pass in the finder's re-run.

### H4-05 — All-Access pinned to the ruled 12: CONFIRMED
`ALL_ACCESS_PACKET_SLUGS` is an exported literal of exactly the **12** packet slugs (ff1/emt/ff2/fi1/fi2/cfi × guide+system); `COVERS["all-access"]` spreads it. The kind-filter is gone. Both batteries assert the ladder rungs are NOT absorbed by All-Access — passing in the re-runs.

### Batteries — finder's own re-runs (mirror)
- `upgrade-access-audit.mjs`: **123 passed, 0 failed** (Phase 1 unit matrix + Phase 2 per-cert HTTP end-to-end: guide webhook → upgrade webhook → system page serves full bank, no lock note → runs pass → run grades 200; backstop refused/held/sticky; $39 both ways).
- `profile-library-audit.mjs`: **90 passed, 0 failed** (76 standing + 14 kit/pin assertions).
- **Mutation reproduced:** with ONLY the predicate clause commented out in the mirror's `entitlements.ts` and the app rebuilt, the battery fails **92 passed / 31 failed** — and the finder verified **every one of the 31 failures is an "opens"-family assertion** (6 unit OPENS + 24 per-cert page/bank/run-state/grade + the backstop completion), matching the fix record's quoted evidence exactly. Clause restored byte-identical (md5 `c10bd201…`, equal to the main-tree file), rebuilt, battery back to **123/123**.
- Scope check on the fix commits: `33678a0` touches exactly the six files its record lists; `products.ts` is untouched — **no price changed**.

### Sitting checklist: CONFIRMED
`files/Launch Sitting Checklist.md` carries (a) the run-order addendum (line 30: 0013 immediately after 0011, before the step-4 sweep, expressly NOT grouped with 0012); (b) step 4's three new lines — the **per-SKU upgrade sweep** (all six certs, guide → $69 upgrade → Exam System opened end-to-end with a graded run, plus the $39 rung), the **ladder negative proof**, and the **Kit library-display proof**; (c) the hard gate's **MONEY-PATH PROOFS** block (line 71, marked BLOCKING).

---

## 2 · Subject B — RC Cure spot-verify: CONFIRMED

- **Single-home census:** the distinctive live-table headers ("Entitlement verified" / "Chase match") appear in exactly **two** files tree-wide: `hidden_files/finance/Finance Ledger - 2026.md` (the live tables) and the RC cure record itself, where they occur only in prose describing the merge — the record contains **zero table rows** (grep `^|` = 0). Exactly ONE file carries live revenue-ledger tables. ✔
- **Pointer:** `files/Sales Ledger.md` carries **0 table rows**; it is a pointer naming Side A of the Finance Ledger as the single home, with the RC-1 reason and the do-not-recreate instruction. ✔
- **Finance Ledger Side A** carries the merged artifact: **A1 Orders** (all fields incl. the one structural addition, Status) · **A2 Refunds** (runbook reason codes + `Eric approved (date)` column) · **A3 Voucher codes** · **A4 Payouts reconciliation** (incl. Chase match) — and **all six governing rules** print in its Revenue rules, including "comp grants are never sales… **never appear in this ledger**". Side B and the FIN-3 calendar untouched. ✔
- **Sitting docs:** all three name the home — Sitting Checklist ("it already exists as Side A of `hidden_files/finance/Finance Ledger - 2026.md`"), Tap-Through Pack step 10 ("Side A of the Finance Ledger"), Refund Ops Runbook Step 4 ("the sales ledger (Side A of …Finance Ledger…)"). ✔
- **Append-only discipline:** in commit `c0c09ef`, the two annotated records are **pure additions** — Edition Tab Build record **+11 / −0** (RC-3 AMENDMENT appended, addendum unedited) and Sweep Fix Pass Results **+7 / −0** (RC-2 CORRECTION NOTE appended, original text unedited); both note headers present at HEAD. ✔

**The sweep's SW-15 fork question is closed: one ledger home, proven.**

---

## 3 · Subject C — EMT-062 Cure: CONFIRMED

### 3.1 Master
`files/sample-pack/Free Sample Pack NREMT EMT v1 - DRAFT.md`, Q62: option B rewritten in place to *"Alternate cycles of 5 back blows and 5 abdominal thrusts until the object is expelled or he becomes unresponsive"*; **Answer: B** unchanged; the explanation is rewritten (the back-blow dismissal is dead; the new text teaches the alternating cycle and handles option D as "not the cycle"); stem, options A/C/D, and the reference line (*National EMS Education Standards — FBAO; AHA Guidelines (2025)*) unchanged.

### 3.2 Bank leaf-diff (finder's script, `6fb53cd` → HEAD)
`webapp/data/questions/emt.json`, 150 items both sides, deep leaf comparison of every field of every item: **exactly ONE item changed — emt-062 — and within it exactly two leaves: `options[1]` and `explanation`.** `answerIndex` is **1 → 1**; the keyed text is now the 2025 sequence. **emt-143 is byte-identical, and so are all other 148 items.**

### 3.3 QOTD pools
Both pools (`files/site/qotd-pool.js`, `files/app/qotd-pool.js`): **480 entries pre and post**; exactly **ONE entry differs — index 211** — in exactly the fields `n` (explanation) + `o[1]` (keyed option), `a` (answer index) stays **1**; the stem multiset is identical and **479/480 entries are identical at the same position** → membership AND order identical. The two pool files are **byte-identical twins** at HEAD (and were pre-cure). Generator constants untouched — `qotd_pool.py` is not among the cure commit's 7 files; its source still carries STEP=89 and the EPOCH = UTC day number of 2026-10-16.

### 3.4 ⚠️ The found condition — corpus staleness: CONFIRMED, in full, bank→corpus
The cure record claims its corpus rebuild changed **4 chunks**, because the shipped corpus had predated the sweep fix pass's three bank cures. The finder verified this hardest, three independent ways:

1. **Full corpus≡bank census at HEAD (finder's own recomputation):** all **623 chunks** (550 question + 14 glossary + 59 doc). For every one of the **550 question chunks**, the finder recomputed the expected `bankHash` (sha256 over the spec-§2.4 record), the expected chunk `text` (stem + "Correct answer:" line + explanation, flag-stripped), `citation` (cleaned), and `title` **from the current bank files** — **0 mismatches, 0 missing, 0 extra.** The corpus invariant holds across the entire estate, not just the 4 named chunks.
2. **The change set is exactly the claimed 4:** chunk-level diff, pre-cure corpus (`6fb53cd`) vs HEAD — same 623 ids; exactly `q:emt-062` (text + bankHash), `q:emt-140` (text + bankHash), `q:ff1-139` (citation + bankHash), `q:ff2-025` (citation + bankHash) changed. Nothing else moved.
3. **Staleness + direction proven, not assumed:** against the *pre-cure* corpus, the finder re-ran the same census — **exactly those same 4 chunks** were the ones not equal to the then-current bank. For the three sweep items the bank did not move in the cure pass (commit `7f02374` touches no bank file except `emt.json`), so their chunks moved to meet an already-cured bank — **bank→corpus, the only lawful direction**. The bank-side anchors match the sweep record's cured texts exactly: `ff1-139.citation` = *"49 CFR 177.817(e) (shipping papers — within the driver's immediate reach at the controls; …)"*; `ff2-025.citation` = *"NFPA 1010 §7.5 (pre-incident planning and information sharing)"*; `emt-140`'s key is unchanged (answerIndex −1 sentinel, `correctOrder [1, 2, 0, 3]`) with the cured RPM rationale as its explanation. Until this pass, the tutor would have taught the pre-cure citations and the old emt-140 rationale — the cure record's warning was accurate.
4. **Builder determinism:** re-running `build-tutor-corpus.mjs` in the mirror reproduces the committed `corpus.json` **byte-for-byte** (md5 `82c9e1a9…` before and after) and the manifest `corpusHash` matches the committed manifest (`e89b8e5c…`); the manifest changed in the cure commit only in `generatedAt` + `corpusHash`, as designed. Chunk counts: 623 total, 550 questions, 0 flagged-excluded.

### 3.5 Remaining C checks
- **Old key text census:** *"Deliver abdominal thrusts until the object is expelled…"* = **0 hits** in every live carrier (master, bank, corpus, both pools). ✔
- **STD-07 closure:** the Currency Register row preserves the original flag text verbatim and appends the `[FLAG CLOSED 2026-10-19: …]` annotation citing Eric's ruling ("Re-key emt-062 to the 2025 sequence") and the cure; the source column gains the cure-pass entry; status reads **VERIFIED (flag closed 2026-10-19)**. History preserved. ✔
- **Scope:** the cure commit touches exactly 7 files (master, emt.json, corpus.json, manifest.json, both pools, Currency Register) — the §8 carrier set, nothing else.

### Standing re-runs (mirror, with Subject A)
- Pipeline (`build_all.py`, shimmed tooling): **BUILD OK** — qa ALL CHECKS PASSED, app suite **141/141** in-pipeline. (First attempt missed `picker.html`, a bake asset present in the live tmp-build but not in the synced build-tooling copy; copied as a file and re-ran clean — a mirror-completeness artifact, disclosed per precedent. After the full run, the mirror's git status shows the only modified product file is the tutor `manifest.json`, from this finder's own corpus rebuild refreshing `generatedAt` — every other regenerated surface is byte-identical to the committed sources.)
- TEI audit: **106 passed, 0 failed**. Tutor audit: **74 passed, 0 failed**. Webapp `npm run build`: green (three times — baseline, mutation, restore).

---

## 4 · Process note — the corpus-staleness mechanism NEEDS a standing gate

**Yes.** The mechanism, proven by §3.4: `build_all.py` (the pipeline every pass runs) refreshes the banks (`import_banks.py`) but **never runs `build-tutor-corpus.mjs`** — so any bank-touching pass that does not separately remember the corpus leaves the tutor teaching stale content while every battery stays green. No existing check compares corpus↔bank: `bankHash` is verified against runtime cache rows, not against the bank files, so the stale chunks were internally consistent and invisible — the staleness survived a full fix pass **and** a finder recheck that ran the tutor harness 124/124. The window ran from the corpus's generation (Oct 18, 23:02 UTC) until this cure pass happened to rebuild it — luck, not design, closed it.

**Recommended gate (Coordinator to route):** a fail-closed corpus-freshness check in the pipeline — after `import_banks`, recompute `bankHashOf` for every question chunk against the current bank files and **fail the build on any mismatch** (cheap, deterministic; this recheck's census script is a working prototype), or equivalently have the pipeline run the corpus builder itself. Until one is wired, every bank-touching pass's brief should carry an explicit "corpus rebuilt + census attached" line. The same reasoning covers the glossary/doc chunks' inputs, which the byte-identical builder re-run shows are currently in sync.

---

## Finder's closing statement

All three passes are what their records claim. The money path's S1 lockout and its S2 discount-leak twin are cured as one fix, at the predicate, in the RLS mirror (exactly one clause), and at both ladder fences, with the battery's mutation evidence reproduced to the digit (92/31, all opens-family). The ledger fork is merged into a single home with the pointer, the rules, and the append-only notes all as recorded. The re-key moved exactly two leaves in one bank item, exactly one pool entry in each twin pool, and — the pass's own flagged warning, verified hardest — exactly the four corpus chunks it disclosed, restoring a corpus≡bank invariant that now holds across all 550 question chunks by the finder's independent recomputation. The one systemic lesson is §4's: the pipeline needs a corpus-freshness gate so the next bank cure cannot silently leave the tutor behind. Subject to the Coordinator routing §4 and noting A-N1/A-N2, this finder **confirms all three passes** and clears them to the next gate in the preview chain.

*Method precedent followed: the Oct 19 sweep finder recheck (`~/finder-work` isolated mirror, shimmed tooling, main tree proven untouched by before/after `git status` comparison).*
