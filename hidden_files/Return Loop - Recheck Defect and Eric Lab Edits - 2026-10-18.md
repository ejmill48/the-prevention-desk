# Return Loop — Recheck Defect RC-2′ + Eric's Lab Edits — 2026-10-18

**Tree session on HEAD `305c438`.** Three items: the Finder Recheck's one defect (RC-2′, S4), Eric's verbatim Anatomy edit, and Eric's SCBA addition (both given Oct 18, 2026 during his live Lab pass session). Pipeline BUILD OK; full battery green at standing counts.

---

## ITEM 1 — DEFECT RC-2′: H1-3 sweep missed the webapp catalog — FIXED

The original H1-3 fix (305c438) cleaned buy.html/products.html/profile cards but missed `webapp/lib/products.ts`, whose PLUS term blurbs still printed per-month equivalents and RENDERED (products page, homepage, library — recheck item 4).

**Edits — `webapp/lib/products.ts` (term-only, "One payment, locked" family; locked-term / no-auto-renew disclosure kept in every blurb):**
- `:253` (plus-3mo) — was: "…one exam cycle. **$13/mo**, rate locked for the whole term — no monthly plan, no surprises." → now: "The paid practice layer for one exam cycle. **One payment of $39, locked for the whole 3-month term — no monthly plan, no auto-renewal, no surprises.**"
- `:267` (plus-6mo) — was: "Two exam cycles of PLUS. **$10.83/mo**, rate locked for the whole term." → now: "Two exam cycles of PLUS. **One payment of $65, locked for the whole 6-month term — no monthly plan, no auto-renewal.**"
- `:281` (plus-1yr) — was: "A full year of PLUS at **$7.42/mo** — the best rate, locked for the whole term." → now: "A full year of PLUS — the best-value term. **One payment of $89, locked for the whole term — no monthly plan, no auto-renewal.**"

**Built-output proof (after `npm run build`):**
- `grep -rl '13/mo\|10\.83\|7\.42' .next/server .next/static` → **zero files**. PLUS prints term prices only, everywhere — the principle now holds on all surfaces.
- New blurbs confirmed rendering in built output: `.next/server/app/products.html`, homepage `index.segments`, and `library.html` / `library.segments` — the three surface families the recheck named.

**Hygiene in the same pass (recheck-named, inert fixtures):**
- `files/app/checks.js:33–34` — the check "PLUS per-month price falls with term: $13 → $10.83 → $7.42" (which computed price÷months as a checked property) replaced 1-for-1 with **"PLUS value improves with term length: a longer locked term beats stacking shorter ones"** — it now verifies the same economic ordering in totals only (6-mo < 2×3-mo · 12-mo < 2×6-mo · 12-mo < 4×3-mo), so no fixture computes or teaches a monthly frame. Check count unchanged.
- `files/app/tests.html:25` — coverage card text "PLUS per-month rates ($13 → $10.83 → $7.42)" → "PLUS locked terms ($39 / $65 / $89 — the longer term is the better value)".
- Adjudicated-clean records untouched, as the recheck ruled: `files/Catalog Roadmap.md` and `files/Pricing Review - Team Consensus - 2026-10-17.md` (internal dated records carrying their own supersession notes).

## ITEM 2 — ERIC'S EDIT, ANATOMY SKELETON CLOSER C3 — LANDED VERBATIM

Source: `~/workspace/tmp-build/gen_lab.py`, SKELETON pack, closer item 3 ("Where do your hands land for adult CPR compressions?", key unchanged: "On the lower half of the sternum"). The teaching note —
- was: "Center of the chest, lower half of the sternum — the landmark is the sternum."
- **is now, exactly as Eric wrote it: "For adult CPR, place the heel of one hand in the center of the chest on the lower half of the breastbone (sternum), right between the nipples."**

Regenerated and verified present in all surfaces the generator feeds: `files/site/lab-data.js` (parsed + asserted byte-equal), `files/app/data.js` (LABP/LABM spans), `webapp/lib/lab-data.ts`. Skeleton closer still exactly 5 items.

## ITEM 3 — ERIC'S ADDITION, SCBA PACK: OPEN-CIRCUIT + CLOSED-CIRCUIT — LANDED

Source: `gen_lab.py`, SCBA pack. Two new taught parts, following the pack's structure (why / fn / apply on each; Apply mode's every-part-has-a-prompt rule holds). Both pinned in the "low — regulation" segment at the foot of the schematic, where the breathing loop lives (openloop 70,330 · closedloop 278,330 — inside the viewBox and the segment box):

- **`openloop` — "Open-circuit SCBA"**: why = the standard structural firefighting system, the set drawn on the page, every breath fresh from the cylinder. fn = exhaled air vents out of the regulator to the atmosphere and is gone; simple, positive-pressure, proven — but the cylinder is the clock (roughly 30–60 minutes of work). apply = exhale puffing out at the regulator mid-search → open-circuit, cylinder supply is the limit.
- **`closedloop` — "Closed-circuit SCBA (rebreather)"**: why = a recirculating set for work that outlasts a bottle — mine rescue, HazMat, tunnels, long-duration jobs. fn = exhaled air captured, CO₂ scrubbed by the chemical absorbent, oxygen metered back in, same air rebreathed for hours; the trade is complexity — more to maintain, more training, more that can degrade quietly. apply = three hours underground → rebreathers staged, hours of duration no open-circuit cylinder can carry.

SCBA now carries **14 parts** (was 12). Regeneration verified in `files/site/lab-data.js` (parsed: both part ids present, with why/fn/apply), `files/app/data.js`, and `webapp/lib/lab-data.ts`.

**New closer question (position 3), in the pack's closer style, keyed to the distinction:**
> "One set vents every exhale out of the regulator, gone for good. Another captures the exhale, scrubs out the CO₂, adds oxygen back, and breathes it again — for hours. The second set is a:" — options: Open-circuit SCBA · **Closed-circuit SCBA (rebreather)** ✓ · Supplied-air respirator (airline) · Air-purifying respirator (filter mask). Note teaches both halves: vented out = open-circuit (cylinder is the clock); recirculated after CO₂ scrubbing = closed-circuit.

### ⚠️ JUDGMENT CALL — flagged for the manager (the one real decision in this session)

The task said *add* one closer question. The generator's ship gate is fail-closed: **a pack's closer is exactly 5 questions** (`validate_pack`, gen_lab.py:1387), and the rule is woven into customer-facing renderer copy on two surfaces (`files/site/lab.js` + `files/app/lab.js`: "Finish with the 5-question closer", "the pack's five-question closer" — design rule A-3, every pack). A 6th question would have required relaxing a fail-closed gate AND falsifying that printed copy across surfaces, on a builder's own authority.

**Resolution taken:** the distinction question ENTERS the closer at position 3, **displacing** the former Q3 — "The pressure reducer's job is to:" (key: "Drop cylinder pressure to a working pressure"; note: "First-stage regulation: 4,500 psi in the bottle becomes a working pressure the regulator can serve."). The closer stays exactly 5, ≥3 application (now 5/5 application, as before). Nothing the displaced question taught is lost from the pack: the **Pressure reducer part itself is untouched** — its why, fn, and its own apply prompt ("Air leaves the cylinder at 4,500 psi but reaches your regulator gentle. Which part made that happen?") still teach and test the same fact at part level.

Reversal path, if the manager prefers a 6-question SCBA closer: restore the displaced Q (quoted verbatim above), relax `validate_pack`'s `!= 5` gate deliberately, and reword the "5-question closer" copy in both lab.js renderers — a design-rule change that should be made as a decision, not as a side effect of a content add.

## PIPELINE + BATTERY — all green at standing counts

- `python3 ~/workspace/tmp-build/build_all.py` → **BUILD OK** (154 baked pages, a11y guard passed, F1/F3 guards passed; the two F3 key warnings are the standing pre-sitting dev-key state). `gen_lab.py` standalone: ship gates passed for 10 packs, 1 circuit, 3 radio scenarios.
- App tests: **129 passed, 0 failed** (count unchanged — the checks.js edit was 1-for-1).
- Webapp `npm run build` ✓ · `npm run lint` ✓ (clean).
- Audits (run sequentially against this tree): tei **106/106** · tutor **74/74** · voucher **22/22** · deletion **39/39** · runstate **62/62** · tierfix **38/38** · profile-library **76/76** · rank10 **60/60** · retention **ALL GREEN** · missdeck **ALL GREEN** · trustfix **ALL GREEN** (bonus).
- Tooling sync: edited `gen_lab.py` copied to `hidden_files/build-tooling/gen_lab.py`; `cmp` identical.

## Files in the commit

`webapp/lib/products.ts` (Item 1) · `files/app/checks.js` + `files/app/tests.html` (Item 1 hygiene) · `webapp/lib/lab-data.ts` + `files/site/lab-data.js` + `files/app/data.js` (regenerated, Items 2+3) · `hidden_files/build-tooling/gen_lab.py` (source of Items 2+3, synced from `~/workspace/tmp-build/gen_lab.py`) · this record. Pre-existing uncommitted files elsewhere in the tree (Desk Team.md, desk logs, brand PNGs) left exactly as found.
