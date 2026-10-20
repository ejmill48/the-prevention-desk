# Panel Defect Cure — PF-1 · PF-2 · PF-3 (+ PF-R1 · PF-R2 · PF-R3) — 2026-10-19

**Charge:** Fresh Consumer Panel confirmed defects (deposits in `hidden_files/evolution-backlog.md`, panel record `files/Fresh Consumer Panel - Full Review - 2026-10-19.md` §6) + three Signal Colors Independent Recheck notes (`abf8143`). Eric's correction rule: find → fix → independent recheck. **This lane does not self-verify — an independent recheck follows; all evidence below is recheckable.** Keys NEVER moved on any item.

**Pipeline:** `python3 ~/workspace/tmp-build/build_all.py` → **BUILD OK** (corpus freshness gate green after the sanctioned corpus rebuild `node webapp/scripts/build-tutor-corpus.mjs` — the gate stopped the first run correctly on the changed timed bank; app tests **141/141**). The F3 vault dev-key warnings are the standing bake notices (production keys are a sitting hard gate), not failures.

---

## PF-1 — ff1-076 NFPA 291 class letters swapped in the rationale — CURED

- **Defect (panel-confirmed):** key correct (light blue = 1,500 gpm or more) but the rationale printed green 1,000–1,499 as **(C)** and red under 500 as **(A)**. Correct NFPA 291: light blue ≥1,500 = Class AA · green 1,000–1,499 = **Class A** · orange 500–999 = Class B · red <500 = **Class C**.
- **Cure:** one line in the master `files/sample-pack/Free Sample Pack Firefighter I v1 - DRAFT.md` (rationale line only; citation line untouched: "NFPA 1010 §6.3 (water supply — hydrant classification and marking; NFPA 291 color code)"), re-derived through the pipeline.
- **Leaf-diff proof:** `webapp/data/questions/ff1.json` vs HEAD — exactly **one item changed (ff1-076), exactly one leaf (explanation)**; stem/options/answerIndex/citation/domain byte-identical. Tutor corpus chunk `q:ff1-076` re-derived with it.
- **Sibling sweep (whole estate):** the "1,000–1,499" band text exists ONLY in the FF-I master + derived ff1.json + corpus. Hydrant mentions elsewhere carry no class pairings (FI-I master Q10 = 3-ft clear space; FF-II master hydrant items = flow test / pre-plan; gen_lab.py = pump-panel parts; flashcards / practicals / glossary = zero hits). **Single-carrier error — no siblings found.**

## PF-2 — FI-II timed bank rationales were stubs — CURED (panel's only unanimous defect, 9/9)

- **Benchmark:** main FI-II bank explanations — min 153 / max 356 / **mean 238.7 chars**. Timed bank BEFORE: **min 7 / max 70 / mean 29.4** (e.g., fi2-timed-001's entire explanation: "30 minutes.").
- **Cure mechanics:** canonical source `files/site/timed-bank.js` (TBANK); `files/app/bank.js` is its byte-identical twin. All 50 notes rewritten as full head + the item's EXISTING citation tail (tails verified byte-identical against the current notes' citation splits; the importer's `split_timed_note` re-derives (explanation, citation) at pipeline time). Authoring script retained for recheck: `hidden_files/panel-cure-work/pf2_expand_timed.py`; per-item census: `hidden_files/panel-cure-work/pf2-census.json`.
- **Post-cure census (shipped `fi2-timed.json`):** **min 282 / max 417 / mean 362.7 chars** — every item now teaches why-right + why-wrong-distractors-fail, house voice.
- **Invariance proofs:** stems / options / answerIndex / citation / domain identical to HEAD **50/50**; explanations changed **50/50**; split-citations identical to the pre-cure bank **50/50**; three-copy identity re-verified (timed-bank.js ≡ app bank.js byte-equal; fi2-timed.json option order + keyed index + keyed TEXT match TBANK 50/50); corpus gate green (corpus leaf-diff: exactly 51 chunks changed across the whole estate — the 50 timed + ff1-076; 623 chunks total preserved; glossary untouched; manifest moved only in generatedAt + corpusHash).

## PF-3 — Guardian block carried both tenses as page text — CURED

- **Adjudication of the mechanism:** the design (per the compat record) is a date-keyed client swap — pre-close future tense until Guardian closes Oct 31, 2026, past tense from Nov 1, 2026 local. In a real browser the hidden past-tense spans never rendered pre-close; **the defect is real at the served-page level**: both sentences shipped as page text, so text extraction, crawlers, and indexers read the not-yet-true past-tense claim ("Guardian Test Prep **closed** for good on October 31, 2026") as present fact on an Oct 19 build. The house's own contract proves the standard: the webapp note already ships pre-close text only in its prerender (guardian_proofs #4: "no post-state text in prerender") — the static and app carriers didn't.
- **Cure (delivery only — zero wording change):** the `data-gpost` spans are removed from both carriers (`files/site/emt.html` via `gen_certs.py` GUARDIAN_NOTE; `files/app/demo.html`). The two post-tense strings now live only as data inside the swap script (the same status the webapp's shipped JS bundle already holds them in) and become page text only at the Nov 1 threshold, replacing the two pre-tense spans in document order. **Both approved texts survive byte-verbatim** — headline and paragraph, `<b>` markup included. No word beyond tense mechanics was touched; nothing required Eric's re-approval.
- **Proofs (date-simulated, jsdom rig):** `rig/guardian_proofs.mjs` **22/22** and `rig/guardian_proofs2.mjs` **13/13** — updated to the cured contract: @ Oct 18 the page TEXT is future tense only; @ Nov 2 it is past tense only; script-stripped source of both carriers contains NO post-state text; reveal/hide-on-pick, doors, and no-affiliation line unchanged. The app suite's Guardian needle test was updated to assert the cured contract (and now fails if `data-gpost` or post-text-as-page-text ever returns).

## PF-R1 — FI-I desk copy names ALARMS — CURED
Desk `about` (gen_certs.py, both copies synced) now reads "…the routine inspection workload — **means of egress, alarms, extinguishers, fire protection basics, occupancy fundamentals, and documentation that holds up**…" — restoring the retired grid card's word set. Factually true: fire alarm & detection is a named Exam 66 blueprint area and the FI-I bank covers alarms. Copy-only, no new claims. Rebaked fi1.html carries "alarms" in the coverage copy (was 0×).

## PF-R2 — FF-II desk names the AREA OF ORIGIN — CURED
Scope check first: TRUE to the desk — bank Area 6 is "Fire Cause & Origin Awareness" and its items teach preserving the suspected area of origin for the investigator (NFPA 1010 Ch. 7). Desk copy now reads "…**fire cause awareness — protecting the area of origin until the investigator takes it —** and stepping into the acting-officer role…". Rebaked ff2.html carries the phrase.

## PF-R3 — products.html buy-bar border + record correction — CURED
Inline `.homecta` border-top `#D8D0BF` → **`#C9D2DB`** (the ruled C line color). A dated CORRECTION is appended to `hidden_files/Signal Colors Build - 2026-10-19.md` retracting its wrong parenthetical (the inline border had NOT "joined the C line family"). The inline-SVG `#F7F4EE`/`#D8D0BF` values are artwork fills/strokes — left untouched, as disclosed.

**Statuses:** evolution-backlog PF-1/PF-2/PF-3 → `cured-pending-recheck`; PF-R1/R2/R3 deposited as `cured-pending-recheck`. Independent recheck lane follows.

> **CORRECTION NOTE — Oct 19, 2026 (Sweep #2 fix pass, records cure):** the status line above is preserved as written but is NO LONGER the current state. The independent recheck it anticipated HAS RUN and COMPLETED: `hidden_files/Panel Defect Cure - Independent Recheck - 2026-10-19.md`, commit `6220b53` — **CONFIRMED 6 · CONFIRMED-WITH-NOTES 1 · REFUTED 0** (PF-1, PF-2, PF-3, PF-R1, PF-R2, PF-R3 all verified in shipped files; corpus leaf-diff exactly 51 chunks; no key, stem, or option moved). Current status of every item in this record: **cured and independently rechecked**. Two Sweep #2 seats (QA, Material Review) read the stale line above as "recheck still to run" — this note closes that reading. What remains open is separate and unchanged: **Eric's ratification of the PF micro-batch** (the corrected PF-1 rationale + three PF-2 samples + PF-3 proof, presented to him Oct 19) — a recheck is not a ratification, and silence is not ratification.

---

## ERIC-PASS MICRO-BATCH (Material Review carries this section to Eric — he ratifies or it reopens)

**1 · PF-1 — ff1-076's corrected rationale (verbatim, as now shipped):**
> "The color code lets the first-due engineer judge the water supply from the cab: light blue is 1,500 gpm and up, green is 1,000–1,499 (A), orange is 500–999 (B), and red is under 500 (C) — a red-top hydrant in front of a working commercial fire is an immediate call for a second source or a tanker. The code is NFPA 291's recommended marking; not every system paints to it, which is itself worth knowing before betting a fire attack on a color."
> (Key unchanged: light blue = 1,500 gpm or more. Citation unchanged: NFPA 1010 §6.3 / NFPA 291 color code.)

**2 · PF-2 — three sample expansions (verbatim, as now shipped):**
> **fi2-timed-001** (keyed: 30 minutes) — "The fire watch stays at least 30 minutes after hot work ends because slag, sparks, and heated metal can smolder unseen in walls, floors, and debris long after the torch is off; the watch catches that ignition while it is still small. Fifteen minutes quits before the smolder window closes, and the longer figures are stricter local policy or other operations' numbers, not the code floor." — 2021 IFC §3504.2.1
>
> **fi2-timed-027** (keyed: Semiannually) — "Kitchen hood suppression systems are serviced semiannually: grease loads the system continuously, and the six-month service interval by a qualified provider is the rhythm the referenced standards set. Monthly is the owner's extinguisher visual check, every two years lets grease and wear run far too long, and inspecting only after a fire reviews the system after the moment it was needed." — NFPA 17A / NFPA 96 via 2021 IFC §904
>
> **fi2-timed-044** (keyed: 20 feet or a rated barrier) — "Oxygen and fuel-gas cylinders in storage stand 20 feet apart, or are divided by a rated barrier at least 5 feet high in many arrangements, because a leaking oxidizer stored against a leaking fuel turns a single failure into a fire. They are not banned from the same area, 5 feet alone sits far inside the hazard distance, and a curtain is not a rated barrier." — 2021 IFC Ch. 53 (compressed-gas storage separation)
>
> Census for the full set: rationales went from min 7 / max 70 / mean 29.4 characters to min 282 / max 417 / mean 362.7. No key, stem, option, or citation moved on any of the 50.

**3 · PF-3 — the tense proof:** on both carriers (Station EMT page + app demo), the served page text today reads future tense ONLY — "Your prep is closing… closes for good on October 31, 2026" — and the past-tense wording exists solely as script data that becomes page text on Nov 1, 2026. Simulated-date proofs: Oct 18 → future tense only; Nov 2 → past tense only (22/22 + 13/13 harness checks). Eric's approved wording is byte-identical in both states; only the delivery changed.
