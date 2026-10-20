# FG-1 THE BOTTLE — Build Record (Oct 19, 2026)

**State: BUILT + PROVEN on all three surfaces. READY-TO-DEPLOY (not deployed — the consolidated redeploy behind the gate is orchestrated separately).**

## Design source
- `hidden_files/Fresh Games Concept Round - 2026-10-18.md` §1 (FG-1): SCBA air management played as a felt resource — work cards on a floor plan, real-time gauge drain, exertion-set consumption, low-air alarm as hard fact, push-deeper-or-start-out against the rule of thirds, readout grading air discipline (work completed vs air margin vs exit timing) and naming the pivotal decision on a dry run. Panel KEEP 9/9/9/9/9, unanimous top pick.
- Placement per LAB-13 (`files/Interactive Training Lab - Concept Design - 2026-10-17.md` §7): FF-I primary, FF-II cross-listed; FF-I cert-page games section + FF shelf in the app/library, beside the LAB-B SCBA pack. Tier: first complete run free to members; full scenario set PLUS. Pairing: NFPA 1010 FF-I SCBA JPRs; PR-5a SCBA skill sheets + LAB-B SCBA labeling pack.
- Governing rules honored: Trust Laws (model printed plainly before play; no "realistic/simulator-grade" language — the intro card carries the opposite: "A teaching model built to the standard — not a simulation of your department's SCBA"; no traps in scored surfaces; no AI debrief — the readout is a deterministic computation over the student's own ledger; no pre-selling) · MS-8 One-Thumb Beat Law (every beat is one thumb decision, work cards 25–75s, resumable) · Lab §2 Desk Check language (coverage/verdict language, never pass/fail, never percentages) · A-4 interruption armor (timers pause while hidden; continuous autosave/resume) · A-12 pairing rule (Bottle = SUBSTRATE, knowledge language only).

## What was built, per surface
**Content layer** (`~/workspace/tmp-build/gen_lab.py`, mirrored to `hidden_files/build-tooling/gen_lab.py`):
- `BOTTLE_MODEL`: 4,500 psi cylinder ≈ 1,800 L; rates move 50 / work 75 / heavy 100 L/min; alarm 1,500 psi (= exactly the final third; the ship gate asserts alarmPsi × 3 == cylinderPsi).
- Three scenarios: bottle1 "The Bedroom Search" (member), bottle2 "The Basement" (plus), bottle3 "The Far Bedroom" (plus) — zones/legs/work cards on a 400×260 floor-plan stage; each has ≥1 need card, a victim find that forces the drag (×1.5 time, heavy draw), and a repeatable "Search a room again" card as the designed dry-path enabler.
- `validate_bottle()` fail-closed ship gate (door zone, leg/card bounds 5–90s, BFS reachability, finds⇒need, ≥1 victim per scenario). Provenance entries carry the authority line (NFPA 1010 (2024) FF-I JPRs; IFSTA teaching line) with closers honestly UNTRACED — see Eric's pass below.

**Engines** (identical semantics ×3): pure deterministic core — air leaves only through one spend function at the printed rates; the UI clock only feeds elapsed seconds in (dt clamped, hidden-tab time spends nothing). Exit costed by shortest path (Dijkstra), drag-aware. Readout: verdict + printed facts (required work done/missed by name, margin at the door, seconds inside, alarm moment + seconds worked after it, full decision ledger, rule-of-thirds close, SCBA pairing line). Records in `pd_lab_rec_v1` (runs, bestMargin = best exit psi, dryRuns); run state in `pd_lab_run_v1:<id>`.
- Static: `files/site/lab.js` (`mountBottle` + `PDLabCore` bottle core), data `files/site/lab-data.js`; placement `files/site/lab.html` §`#lab-bottle` + `games.html` FF card + `gen_certs.py` LABSEC ff1/ff2 doors (regenerated ff1.html/ff2.html); gauge CSS in `files/site/styles.css`.
- App: `files/app/lab.js` (identical port; bootAll locknote selector gained `mount-bottle-`), data via LABM/LABP spans in `files/app/data.js`; cards in `files/app/demo.html` #lab + linkcard in `files/app/library.html`; CSS in `files/app/styles.css`.
- Webapp: `lib/lab-core.ts` (TS port), `lib/lab-lookup.ts` kind "bottle" + LAB-13 cross-list labels, `components/BottleGame.tsx`, `/lab` hub section `#lab-bottle`, `[activity]` dispatch behind the existing server entitlement gate (locked ⇒ upsell, zero scenario data serialized — verified), FF cert-page Bottle door; CSS in `app/globals.css`.

## Batteries
- Core harness (`hidden_files/bottle_harness.js`): **70/70** — exact rates (2.0833/3.125/4.1667 psi/s), exit-plan + drag costs (bed2 exit 197.9 psi; drag 406.25 psi), disciplined/thorough/reserve/greedy discrimination, pivotal naming, abort accounting, monotonic air.
- Full pipeline `build_all.py`: **BUILD OK** at the (2/3) commit state (corpus gate 550/550 inside; app tests 142/142; tier bakes; baked a11y guard). Tier census: PLUS scenario data present ONLY in the plus bake (0 hits visitor/member).
- Webapp: `npm run build` EXIT 0 (106 pages, bottle routes in generateStaticParams), `npm run lint` EXIT 0.
- Post-guard re-verification (after the play-test fix): tester harnesses static **105/105**, app **18/18**, webapp parity **25/25**, core **70/70**, app tests **142/142**, webapp build+lint 0. ⚠️ The final full-pipeline re-run halts at **site qa on 5 buy.html anchor problems (#item-ff1-guide, #item-fi1-guide, #item-emt-guide, #item-guides-bundle, #item-plus) — all in the sibling Doors-Not-Scrolls lane's in-flight buy.html (their commit a440c2f added door-index links whose #item-* targets the page doesn't carry yet). Zero QA problems touch any Lab/Bottle file.** Flagged here for the parent; not this lane's surface to cure mid-flight.

## Independent play-test (separate agent; harnesses in `hidden_files/bottle_playtest/`)
**Verdict: SHIP-READY — PROVEN on all three surfaces, zero console errors anywhere.**
- Static: full UI-driven disciplined run to the readout (verdict "Out, job done, reserve untouched.", 13-beat ledger, record bestMargin 3354, save cleared on finish).
- App: member slice mounts bottle1 only; full run at exact parity (3354); bottle2/3 mounts locked with locknotes, no playable buttons, no scenario labels.
- Webapp: TS↔JS parity exact on all scenarios; logged-out /lab/bottle1 + /lab/bottle2 serve the upsell with **zero** scenario data in HTML/RSC; /lab hub shows #lab-bottle with exactly 3 cards.
- Numbers audit: independent recompute from the printed model matched the gauge at all 9 decision steps (±1 psi); alarm readout (16:01, +102s worked, margin 1104) matched.
- Exploit hunt: tab-close undo **cure verified** mid-beat and mid-drag (resume keeps spent air; mid-drag resume finished at the identical 3354 margin); double-click/Stop spam/restart-during-exit all clean (records write only on finish); victim rules airtight (no non-drag move, no drop action exists); repeat-spam dry run names the pivotal decision.

## Fix loop (this build)
1. **Self-found pre-test (builder):** decision-point-only autosave let a tab-close refund in-progress air (an undo). Cured before the play-test: continuous autosave (decision + in-progress beat) ×3 engines — commit `54216fe`. Verified by the tester.
2. **Play-test finding (low, console-only reachability):** detached/stale decision buttons stayed live — a console-fired stale button could teleport the player or replace a running beat and leave its air out of the ledger. Cured ×3 engines: decisions are honored only from the decision phase and only if still valid against current state (`workStillValid`); stop-to-exit re-enters through the decision phase — commit `95d7817`. Tester's stale probe re-run: teleport dead, beat uninterrupted; all suites re-green (above).
3. **Informational (no fix, by design):** localStorage record/save tampering is accepted verbatim — the Lab's device-local trust model (no server component; blast radius is the player's own device), identical for every Lab game.

## Deviations & flags (on the record)
- **No miss-queue entries for Bottle runs.** The concept's cost line said the game "reuses the miss queue," but the Due-at-the-Desk copy promises Recall prompts, which a Bottle entry cannot honor; the readout + personal best are this game's return loop. Deviation recorded here rather than shipping a broken promise.
- **Autosave refined** from the session's decision-point-only design to continuous, under the exploit-hunt rule (item 1 above).
- **Stop semantics:** "Stop — head for the door" spends the elapsed air, leaves the card incomplete (ledger shows the partial), and starts the exit — there is no stop-and-stay. (Play-tester noted the corollary: a stopped card cannot be restarted within that run; core-verified that a restarted card is re-charged in full — no free completion.)
- **⚠️ ERIC'S RESERVED PASS (FG-1 batch):** the consumption model (rates/cylinder) and all scenario truths are authored teaching content, provenance closers UNTRACED — they ship flagged, never presented as passed, and join his accuracy-pass queue with this batch: model rates · scenario layouts/truths · measured difficulty (disciplined margins: S1 3,354 / S2 3,563 / S3 3,703 psi of 4,500; reserve-band entry ≈ 11 repeat searches on S1; dry ≈ 20) if he wants scenarios 2–3 tightened relative to 1.
- **Process note:** mid-build, a sibling lane's tree restore clobbered this lane's first engine edits (recovered by re-apply + immediate commit; the same lane's gen_lab refresh carried the regenerated data files into HEAD). No work lost; commits below are the verified states.

## Commits (explicit paths only; nothing unrelated swept)
- `52b73df` — content layer (gen_lab bottles + ship gate) + static/app engines + data regeneration
- `d23d012` — webapp surface + placement (lab.html/games.html/gen_certs/app cards) + gauge CSS ×3
- `54216fe` — continuous-autosave exploit cure ×3 engines + core harness
- `95d7817` — stale-control guard ×3 engines (play-test fix loop)
- (this record's commit follows)
