# Finder Recheck — PR-1 Build — 2026-10-18

*Independent QA recheck of the PR-1 build at HEAD `833d548`, verified from the artifacts — shipped data files, baked views, decrypted app vault, a live signed-out webapp fetch, and the generator's own gates under mutation. The builder's summary was never taken as evidence. Method note: all played proofs below were driven by this recheck's own jsdom scripts against the baked views (not the builder's `rig/pr1_proofs.mjs`); scratch drivers were removed after use. The goal tree is byte-for-byte as found (HEAD `833d548`; pre-existing other-lane uncommitted work untouched).*

## Verdict: ALL ITEMS CONFIRMED — zero defects

---

## (1) The five corrections in the SHIPPED content — CONFIRMED

### 1a. B1 key = Guide 127 — CONFIRMED, played both ways by this recheck
- Shipped data (site `practicals-data.js`, both slices; webapp `practicals-data.ts`; decrypted app vault PRACM): Round B card 1 — *"Red FLAMMABLE placard (Class 3), number panel blank"* — options [115, 127, 128, 154], **key resolves to "Guide 127"**; the note quotes ERG 2024 p. 7's worked example verbatim and names 128 as the by-number answer. By-number cards undisturbed: A1/A4 key Guide 128.
- **Played in the baked member view** (own jsdom driver, real engine): B1 answered **127 → "Clean."** with the p. 7 placard-route teaching; fresh page, B1 answered **128 → "Break."** with the same correction text. 14/14 played assertions passed in this recheck's run (includes C1/C2 below).

### 1b. B3 placard colors — CONFIRMED
- Shipped B3 prompt: *"**White-over-black** CORROSIVE placard (Class 8) on a tote; the number reads 1760"* → keys Guide 154 by number, note keeps the placard-only 153 route distinct.
- Census for "yellow/white" (all case/spacing variants): **0** across all three baked views, site + app sources, and webapp lib.

### 1c. "Four figures" → "three figures" — CONFIRMED
- Census for "four figures": **0** in all shipped surfaces (baked views, site/app data, webapp) and **0** in all four corrected PR-3 draft files. (The only "four figures" string anywhere under `files/` is an unrelated money idiom — "pay four figures per seat-week" — in the Driver/Operator design doc.)
- "Three figures" present at the censused places: drill Round C definition ("all three working figures"), Scoring ("all three figures"), C1 note, C2 note, C3 ("the three figures matching the book in hand"), and the manifest F-1 row ("(the three figures)"). 12 occurrences across the member+plus baked drill surfaces.

### 1d. WA attribution — CONFIRMED
- Both shipped sheets' official pointers name: **SFMO HazMat Awareness packet, form 3000-420-066 (2/20), keyed to NFPA 1072 (2017), Chapter 4**, with the packet's own JPRs — **4.2.1/4.4.1 (HMA 1)** and **4.3.1 (HMA 2)** — and link the actual WSP packet PDF.
- Both edition notes print the split explicitly: the packet is the instrument Washington tests from; *"the 470 cites are the Desk's current-standard layer, not the packet's numbers."* The Desk's NFPA 470 (2022) Ch. 5 cites are attributed to the Desk's own layer everywhere. No shipped text claims the packet is 470-keyed (census: 0).
- Cross-check against the tie-break's primary-source reads (packet cover + sheet headers + per-page footer): every printed value matches.

### 1e. C2 figures (F-1) — CONFIRMED, played
- Shipped C2 field keys resolve to exactly **[100 ft · 0.1 mi day · 0.1 mi night]**; the note explains the day/night equality on ammonia's small-spill row. C1 resolves to [200 ft · 0.2 · 0.9] with the Table 3 large-spill follow-up keyed correctly.
- **Played:** C1 correct + Table 3 follow-up → Clean. C2 with 100 ft / 0.1 / 0.1 → Clean, note prints the three figures. C2 with a wrong isolation figure (500 ft) → Break.

## (2) Ship gates fail closed — CONFIRMED by mutation
- Read of `gen_practicals.py`: `validate()` runs **before** any emitter; six gates cover status=="passed", zero-$ / forbidden strings, B1=127 (with A1=128 preserved), C1/C2 figure sets, B3 colors + pointer/edition-note attribution, and shape (9/6 · 8/6 · rounds 6/3/3).
- **Mutation test (sandboxed HOME in /tmp; the real tree was never at risk):** control run of the unmutated generator in the sandbox passed all gates and its emitted `practicals-data.js` is **byte-identical to the shipped file** (the shipped artifact provably comes from the gated generator). With B1's key flipped to resolve to Guide 128: **`SHIP GATE FAILED — B1 does not key Guide 127 (tie-break settlement)`, exit 1, nothing emitted.**
- Post-test verification: PR-1's files show zero modifications in `git status`; HEAD still `833d548`.

## (3) Tier / leak — CONFIRMED
- **Visitor bake:** `practicals-data.js` member and plus slices both stubbed to 25-byte empty objects. Own grep census over the whole visitor view: HMA-1 step-1 text 0 files · HMA-2 step-1 text 0 files · drill card text 0 files. DOM mounts (own jsdom run): visitor HMA-1/HMA-2/drill mounts render **empty** (0 chars).
- **Member bake:** data carries HMA 1 + drill only; plus slice fully stubbed. DOM: HMA 1 renders 9 steps with the 3000-420-066 pointer; HMA-2 mount empty (0 steps). **Plus bake:** both sheets render (9 and 8 steps).
- **Station names on the public Test Day page:** names appear as prose only (the public instrument's own names + the 1072/470 split) — **0 step markup, 0 of 12 trap texts** on that page. Names are public facts; no gated content rides with them.
- **App vault (own decryption of the baked `vault.enc.json`):** member envelope carries PRACM only — B1 keys 127, B3 white-over-black/154, C2 figures exact, sheets = HMA 1 only, status passed, form number in pointer; **no PRACP in the member envelope**; plus envelope carries PRACP with HMA 2 passed. Baked `data.js` PRACM span is the null stub.
- **Webapp (own signed-out fetch, production build, server killed after):** all five routes 200. `/cert/hazmat-awareness/practicals` and `/cert/hazmat-awareness/erg-drill` serve real locknotes ("the drill itself never loads for a locked account") with **zero gated bytes in the full HTML including the serialized RSC payload** — grep for both sheets' step-1 text, the B1 prompt, "Guide 127", and "White-over-black" all came back empty on every route. `/test-day` and `/practicals` render publicly as designed.

## (4) Laws — CONFIRMED
- **Zero-$:** census of `$` on the new HazMat pages (hub, practicals, drill, Test Day, desk page, data file) across all three bakes: **zero everywhere**. (Generator Gate 2 also asserts it in the content blob.)
- **No DRAFT banner:** "DRAFT" appears on none of the four new pages in any bake; rendered passed sheets (member HMA 1, plus HMA 1 + HMA 2) show no draft furniture; all three records carry `status: "passed"` in the shipped data.
- **LAB-13 (drill inside the HazMat pathway only):** across all three bakes, the drill URL appears only on the HazMat Test Day page, the HazMat Practicals page, and the cross-desk Practicals hub — where it sits in the hub's **HazMat Awareness verdict-table row**, alongside that desk's own desk/Test Day/Skill Sheets links (a per-desk directory row, the hub's uniform pattern). No other cert's page, no games hub, and no Lab page links or embeds the drill; its content is served only from the HazMat page behind the member gate. Segregation holds.

## (5) Judgment call #1 — tier mapping vs the Practicals design — CONFIRMED, with one structural variance named
The design's tier text (`files/Practicals - Process Dossiers and Section Design - 2026-10-17.md`, "Tier placement"): **Visitors** — hub verdict table + Test Day pages · **Members** — Test Day pages + **one sample station card per desk** + **the ERG drill's first level** · **Packet owners** — the full station card set for their cert + self-critique logging · **PLUS** — full station library across owned certs.

The build's mapping (Test Day public · member = HMA 1 + drill · PLUS = HMA 2) against it:
- **Test Day public** — matches (design gives Test Day to visitors and members alike).
- **Member = HMA 1 + the L1 drill** — matches precisely: HMA 1 is the desk's one station card at member tier (the design's "one sample station card per desk"), and the drill that ships is literally the drill's first level.
- **PLUS = HMA 2 — the variance, stated precisely:** the design's full-set tier is *packet owners*, and its PLUS line reaches the full library only "across **owned** certs." HazMat has no packet and can have no owners (zero-price law), so the design's owner tier is structurally empty for this desk. The build lands the full set on PLUS — the desk's highest existing tier, and the webapp locknote says so in plain words ("PLUS, this desk's fullest tier — HazMat has no packet of its own"). No access outcome differs from the design's sample-vs-full split: members receive exactly the design's member allotment, and the complete set sits one tier up. The only alternative readings would give HMA 2 to everyone (erasing the split) or to no one (dead content). **Intent confirmed; the tier's name, not its effect, differs from the design text — unavoidably, because the named tier cannot exist on this desk.**
- Minor observation, not a variance: the design ties self-critique logging to the owner tier; the build's Skills Check self-scoring runs locally (localStorage only, nothing server-side, nothing public) for member/PLUS on static + app, and the webapp renders the PR-2 print rubric. Local, private practice state at member tier does not breach the design's logging intent (its concern was accounts/public data), but a future server-side rep log should re-check this line before wiring.

## (6) Battery spot re-runs + pipeline state — CONFIRMED
- **tierfix-audit (own re-run): 38 passed, 0 failed** — standing count exact.
- **runstate-audit (own choice — the hard-deadline model audit): 62 passed, 0 failed** — the new standing count exact against this tree.
- Pipeline state as found: baked views present for visitor/member/plus/app (with `_PREVIEW_ONLY_DO_NOT_HOST` markers); webapp production build present (`.next/BUILD_ID` `X1jPheEssJeHuwZuHZasN` — the build my SSR fetches ran against); HEAD `833d548` with PR-1's files fully committed and clean. Pre-existing uncommitted work from other lanes (Desk Team.md, qotd-archive regeneration, desk logs, tutor manifest, untracked brand/Bureau files) is present exactly as the build record disclosed and was left untouched.

---

**Bottom line:** every settled PR-3 correction is present in the shipped content and plays correctly; the generator's gates provably fail closed under mutation; tier separation holds in data, DOM, vault, and server-rendered HTML; the zero-price, no-draft, and per-cert segregation laws hold; and the one judgment call matches its design's intent with its single structural variance named on the record. **PR-1 is confirmed as built.**
