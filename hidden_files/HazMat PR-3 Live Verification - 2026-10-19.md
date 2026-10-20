# DRAFT — UNPUBLISHED — AWAITS ERIC'S ACCURACY PASS. NOT IN ANY LIVE BANK, CORPUS, OR SURFACE.

# HazMat PR-3 Live Verification + Pass-Status Determination — 2026-10-19

Lane 2 (HazMat), read-only verification. Tree at check: HEAD `f8dd5c519520ded76f354884f6e8371fb0e4803f` (matches the lane brief's f8dd5c5). No live file was edited by this lane; the only writes are this record, the HAZ-W blueprint draft, and the draft bank folder named at the end.

---

## Part A — The pass-status determination, independently verified

**Determination: CONFIRMED.** Eric's recorded accuracy pass covers **only** the PR-3 batch — HMA 1 + HMA 2 practical sheets + the ERG Lookup Drill L1 — and **no HazMat written question bank carries Eric's pass; no HazMat bank file exists.** A written HazMat bank requires (1) the HAZ-W blueprint decision first and (2) Eric's pass per batch.

### A1. What Eric passed — the PR-3 batch, and only that batch

- PR-3 Batch Manifest (`files/practicals/drafts/PR-3 Batch Manifest - HazMat Awareness - DRAFT.md`), stage log, stage 3, verbatim: *"3 · Eric's accuracy pass | Oct 18, 2026 | Eric | **PASSED as drafted** (~4:10 PM PDT)"* — inventory in the same manifest is exactly three items: `hma-1` (NFPA 470 §5.2.1 · §5.4.1), `hma-2` (NFPA 470 §5.3.1), `erg-drill-l1`. All three are practicals/drill items; none is a written question bank.
- Independent double-check (`hidden_files/PR-3 Double-Check - 2026-10-18.md`), verbatim: *"Eric passed all three items as drafted Oct 18, 2026; this is the manager's double-check before the batch flips to `passed` and builds with PR-1."*
- PR-1 build record (`hidden_files/PR-1 Build - Results - 2026-10-18.md`), verbatim: *"flipping batch PR-3 to PASSED (Eric passed it Oct 18, 2026) with all five settled tie-break corrections folded."* The post-pass B1 correction (Guide 128 → 127) was a verified-fact correction folded at build with an addendum, Eric notified, no re-pass — recorded in the manifest, stage 3 (see Part B, item 3).

### A2. No HazMat bank exists

- `~/workspace/tmp-build/packdata/` (the `packdata/*.json` sidecars `hidden_files/build-tooling/build_pack.py` generates per bank) contains exactly six files, listed 2026-10-19: `cfi.json · emt.json · ff1.json · ff2.json · fi1.json · fi2.json`. **No HazMat (awareness or operations) sidecar exists** — matching the lane brief and independently re-listed by this lane.
- Growth Map (`hidden_files/Certification Growth Map - All Desks - 2026-10-19.md`), HazMat Awareness bank-depth row, verbatim: *"No bank exists; desks are pages-only"* and *"**the HAZ-W blueprint decision (SECTION-HAZ-2/3) is the first domino** and is still owed."*

### A3. The governing records require blueprint-first + Eric's pass per batch

- Growth Map rank item 3, verbatim: *"**HAZ-W blueprint decision + HazMat Awareness bank wave 1** (50): one decision unlocks two desks' products…"* with the gate column: *"Blueprint = Coordinator/SME decision doc; **bank = Eric's pass per batch**; pricing ruled at build (PRICING-2) — **nothing prints before**."* The panel condition in the same file (§5, item 5): *"decision first, bank second; the owed 470-vs-1072 layering note is the gate."*
- Evolution backlog, HAZ-W entry, verbatim (substance): *"The HazMat desks ship as honest in-development pages with no written products behind them; PR-3/PR-6 cover HazMat skill sheets only — the question banks and Guides have no ticket until now… **Eric's accuracy pass gates every bank, as always.**"* And GM-6, verbatim: *"one decision document settling the Awareness bank's blueprint basis… BEFORE any bank drafting. Panel shape (QA seat): 'decision first, bank second.' Wave-1 bank (50) follows under Eric's per-batch pass; pricing ruled at build (PRICING-2), nothing prints before."* SECTION-HAZ-2, verbatim: *"HAZ-W blueprint before HAZ-W authoring: per-JPR draft counts, ERG share, bank-size targets, SME hours, Eric-pass batch plan, Awareness then Operations, on the DO-2 pattern (HazMat G3)."*
- Section Completion Review — HazMat Desk (`hidden_files/Section Completion Review - HazMat Desk - 2026-10-17.md`):
  - **G3** heading, verbatim: *"G3 — missing — HAZ-W (written products) has no authoring blueprint: no JPR mapping table, no bank-size target, no Wave 1 plan, no effort estimate."* Its closing item 7 requires a blueprint with *"per-JPR draft-count tables (Awareness 5.2/5.3/5.4; Operations 7.2–7.6 + 9.2/9.6), ERG-item share, target bank sizes, key balance, citation rules, SME-hour estimates, Eric-pass batch plan, 15-Q sample derivation rule."*
  - **G4** substance (same review, § following G3): no source base on disk from which a bank could be authored and Eric-passed, at review time.
  - **G6**, verbatim heading + consequence: *"G6 — unproven — Operations citation finalization is blocked by the unresolved NFPA 1072 ↔ 470 edition layering"*; and the carried-caution it quotes: *"HazMat Operations skill sheets' citation finalization is blocked (drafting and the 470 written bank may proceed); Awareness sheets are fully unblocked."*
  - Eric-gated list, item 3, verbatim: *"Accuracy pass — HAZ-W question banks (Awareness Wave 1 first, then Operations), in the standard ~10-item batches, before any bank, sample, or count prints."*

**Conclusion of Part A:** the coordinator's determination is correct on every element this lane was asked to verify. The DRAFT bank produced by this lane (Part C) therefore sits exactly where the records put it: behind the blueprint decision and behind Eric's per-batch pass, unpublished.

---

## Part B — PR-3 items live and intact: per-item verdicts

Method: read-only content checks on the shipped surfaces PR-1 named — `webapp/lib/practicals-data.ts` (the typed single source), `files/site/practicals-data.js` (static mirror), `files/app/data.js` + `files/app/practicals.js` (app mirrors) — plus the PR-1 build record's battery/rig results, which this lane cites rather than re-runs (re-running the full bake/battery would write build artifacts; the lane is records-only).

### B1. HMA 1 — Recognition, Identification, and Notification — **PASS**

- Present in `webapp/lib/practicals-data.ts` as `id: "hma-1"`, tier `member`, station *"HMA 1 — Recognition, Identification, and Notification"*; present in the static mirror (`files/site/practicals-data.js`: "HMA 1" ×5, form number ×6) and in the app vault data (`files/app/data.js`: same counts).
- **JPR cites correct:** `jprRef: "NFPA 470 §5.2.1 · §5.4.1"` — Ch. 5, covering §5.2 recognition/identification and §5.4 notification (the task brief's 5.2/5.3/5.4 set, split across the two sheets).
- **WA packet reference correct and honestly layered:** the sheet's edition note names *"Washington's posted SFMO HazMat Awareness packet (form **3000-420-066 (2/20)**)"* as *"keyed to NFPA 1072 (2017), Chapter 4 — this station carries JPRs 4.2.1/4.4.1 in that packet,"* and prints the NFPA 470 (2022) Ch. 5 cites as the Desk's current-standard layer, *"not the packet's numbers"* — exactly the PR-3 tie-break ruling. "3000-420-066" occurs 6× in both the webapp source and the static mirror.
- Shape: PR-1's generator gates asserted 9 steps / 6 traps for HMA 1 and the played rig rendered 9 steps in the baked member view with no DRAFT banner (PR-1 record, Proofs). No "DRAFT" string in the shipped webapp or static practicals data (count 0, this lane).

### B2. HMA 2 — Initiate Protective Actions — **PASS**

- Present as `id: "hma-2"`, tier `plus`, station *"HMA 2 — Initiate Protective Actions"* in the webapp source, the static mirror, and (as the PLUS slice) the app/plus bake per the PR-1 rig: *"member bake leaves the HMA 2 mount EMPTY (PLUS data stubbed) · plus bake renders both (8 steps)."*
- **JPR cite correct:** `jprRef: "NFPA 470 §5.3.1"` — Ch. 5, §5.3 initiate protective actions.
- **WA packet reference:** same form **3000-420-066 (2/20)** pointer and the same 1072-packet / 470-layer edition note; in the packet layer HMA 2 carries JPR 4.3.1 (tie-break, Item 3: *"Skill Sheet 2 header (p. 3): NFPA STANDARD: 1072, 2017 Edition — JPR: 4.3.1"*).
- Tier segregation intact per the PR-1 rig (visitor/member mounts empty for PLUS content; leak census 0). This lane did not re-bake; segregation is reported from that record.

### B3. ERG Lookup Drill — Level 1 — **PASS, all three rounds present, keys keyed to ERG 2024**

- Present as `id: "erg-drill-l1"`, title *"ERG Lookup Drill — Level 1"*, in `webapp/lib/practicals-data.ts`, the static mirror, and the app vault (PRACM). Rounds present in the shipped data, ids and names verbatim: **Round A — "Number/name → guide" (6 cards) · Round B — "Placard only → guide" (3 cards) · Round C — "Highlight → Table 1 read" (3 cards, C1/C2/C3)** — matching the PR-1 generator's asserted shape (drill rounds 6/3/3).
- **B1 key (the F-3/tie-break item):** shipped card B1 (red FLAMMABLE placard, number panel blank) has options Guide 115 / **127** / 128 / 154 with `key` on **127**, and its note quotes ERG 2024 p. 7: *"'Use GUIDE 127 for a FLAMMABLE (Class 3) placard.'"* The erroneous draft key 128 does **not** survive anywhere as B1's key; Guide 128 appears in the drill only where it belongs — the by-number keys for UN1203 and UN1202 (Round A).
- **Round C figures (the F-1 item):** C1 (chlorine, small spill) keys isolate **200 ft**, protect **0.2 mi day / 0.9 mi night**, with the large-spill follow-up keyed to **Table 3**; C2 (anhydrous ammonia, small spill) keys **100 ft / 0.1 mi / 0.1 mi** — the figures held unprinted under F-1 until read from ERG 2024 at the pass. Shipped data contains zero "four figures" strings (the corrected "three figures" wording stands).
- **F-6 disposition — STANDS, keyed to ERG 2024:** PR-3 manifest flag register, F-6 row, verbatim: *"ERG edition: drafts key to ERG 2024 as current… **STANDS as passed** — keys to ERG 2024 (current edition)."* Independent double-check: *"F-6 — VERIFIED for ERG 2024 (the edition Eric's pass ruled stands). Every figure above was read from the 2024 edition."* Every key this lane spot-read in the live drill (Rounds A/B/C above) is consistent with ERG 2024 and with the tie-break's primary-source read of the official ERG2024 PDF.
- Battery coverage (from the PR-1 record, not re-run): played rig `rig/pr1_proofs.mjs` **29 passed, 0 failed** (drill played end-to-end incl. B1 both ways and Round C with the Table 3 follow-up); full pipeline BUILD OK, app tests 129/129, F3 vault 708 canaries clean at build time.

### B4. HazMat written bank on any live surface — **PASS (correctly absent)**

- No HazMat entry in packdata (A2); HazMat desks remain pages-only for written products, and the PR-1 record confirms the HazMat Awareness surfaces still carried the in-development wording and zero `$` / no buy links for the unbuilt bank at build time. Nothing from this lane's draft bank exists in any live file (the draft was written new, today, into `hidden_files/drafts/` only).

---

## Part C — This lane's other deliverables

- **HAZ-W Blueprint Decision (DRAFT):** `hidden_files/HAZ-W Blueprint Decision - DRAFT - 2026-10-19.md` — per-JPR counts (Awareness 20/18/12; Operations 10/8/10/8/6 + 4/4), ERG shares 36% / 20%, key-balance rule 13/13/12/12, citation-per-item rule (cite, never reproduce; UNVERIFIED flag, never a guessed section), SME estimates ~25–35 hrs (Awareness) / ~35–50 hrs (Operations), 5×10 Eric-pass batching, 15-Q proportional sample rule, and the Operations 1072↔470 finalization block stated plainly. Marked DRAFT — the decision is the Coordinator's/Eric's.
- **DRAFT Awareness Wave-1 bank (50):** `hidden_files/drafts/hazmat-awareness-wave1/DRAFT-hazmat-awareness-bank.md` + `DRAFT-hazmat-awareness-bank-sources.md` — 50 items (§5.2 ×20, §5.3 ×18, §5.4 ×12), 18 ERG-performance items, key balance **13/13/12/12**, **6 UNVERIFIED flags** (Q7, Q15, Q31, Q36, Q42, Q47 — each explained in the sources file). Header on every file in this lane carries the DRAFT / UNPUBLISHED / AWAITS ERIC'S ACCURACY PASS notice.

## Part D — Live-change confirmation

This lane edited **no** existing site/app/webapp file and made **no commit**. Writes were exactly three new paths: this record, the blueprint draft, and the `hidden_files/drafts/hazmat-awareness-wave1/` folder (2 files) — paths no other lane owns. Pre-existing uncommitted work in the tree (62 status lines at lane start, from other lanes) was left exactly as found.
