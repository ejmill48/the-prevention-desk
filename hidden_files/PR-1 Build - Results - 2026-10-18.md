# PR-1 Build — Results — 2026-10-18

**Task:** Build the HazMat Awareness Practicals section + Test Day page + ERG Lookup Drill (the desk's first playable game) on static + app + webapp, flipping batch PR-3 to PASSED (Eric passed it Oct 18, 2026) with all five settled tie-break corrections folded. Tree at start: HEAD a715bee. **Result: BUILT, proven, committed.**

## What was built, per surface

**Content single source (sync rule):** NEW `~/workspace/tmp-build/gen_practicals.py` holds the canonical records (HMA-1, HMA-2, ERG Lookup Drill L1) and emits all three surfaces' data — `files/site/practicals-data.js` (`PRACDATA {member, plus}`), the `PRACM`/`PRACP` PD-KEYED spans in `files/app/data.js` (vault datasets), and `webapp/lib/practicals-data.ts` (typed). Fail-closed ship gates inside the generator: every record `status==="passed"` · B1 key resolves to Guide 127 · C2 figures exactly [100 ft, 0.1 mi, 0.1 mi] · C1 figures [200 ft, 0.2 mi, 0.9 mi] · zero `$` · zero "four figures"/"DRAFT"/"Yellow/white CORROSIVE" strings · both pointers name 3000-420-066 · shape 9/6 steps/traps (HMA-1), 8/6 (HMA-2), drill rounds 6/3/3.

**Static site:**
- NEW `practicals.html` — cross-desk Practicals hub: the Part 1 verdict table (FF-I YES 59-sheet · FF-II YES 19-sheet · EMT YES state verification · ICC FI-I/FI-II NO practical, written only · CFI YES 17-activity practicum · HazMat Awareness YES 2 stations · HazMat Operations YES 3 stations / 12-sheet bank) + the central state-variation disclaimer + how Desk Skill Sheets work.
- NEW `hazmat-awareness-test-day.html` — public Test Day page: both stations tested · per-step Pass/Fail (FIRST TEST / RE-TEST columns) · safety stops are real · same-day retest = Test Control Officer's call, stated not promised · ERG as a working tool · the 1072-packet / 470-layer split printed plainly · Skills Check flow.
- NEW `hazmat-practicals.html` — HMA 1 sheet mount inside `data-lock="member"`, HMA 2 inside `data-lock="plus"`, drill door card (member).
- NEW `hazmat-erg-drill.html` — drill mount inside `data-lock="member"`.
- NEW `practicals.js` — one engine (identical copy in the app): sheet renderer with the PR-2 template's exact structure + interactive Skills Check (per-step Clean/Break, rep scoring, two-consecutive-clean clear rule, localStorage-only state) + the full drill engine (Learn / Drill / Timed modes; per-card and round clocks; misses re-deal; Round C three-figure reads with the field-group UI, the C1 Table 3 follow-up, and the C3 self-dealt attestation card).
- `hazmat-awareness.html` — the Practicals card flipped live (Test Day button; member/PLUS routing). All HazMat qa guards re-verified after the edit ('IN DEVELOPMENT' + 'in development' still present for the un-built prep/bank · zero `$` · no buy links · 🧰/'Practicals —' intact).
- `sitemap.xml` — hub + Test Day added (member-gated pages follow the lab.html precedent: not in the public sitemap). `styles.css` — `.prac-*` block appended.

**Pipeline wiring:** `gen_practicals` added to `build_all.py` (after `gen_lab`) + `practicals-data.js` added to the bake scrub list; `tier_scrub.py` gained `scrub_practicals_data` (PLUS slice stubbed from visitor+member, member slice from visitor, census markers = the two station names, fail-closed); `vault_bake.mjs` carries PRACM (member envelope) + PRACP (plus envelope) through extract, structural validation (incl. a `status==="passed"` re-check), KEYED redaction, post-redact probe, and the canary extractor. Tooling synced to `hidden_files/build-tooling/` (incl. new `gen_practicals.py`).

**App:** `demo.html` gained a Practicals section (`#practicals`) with the three mounts in data-lock wrappers with source locknotes; `library.html` gained a Practicals card → `demo.html#practicals`; `practicals.js` (same engine file); `sw.js` CORE += `practicals.js`. App tests stay 129/129 (no app tests added — played proofs run in the rig, per the task's method).

**Webapp:** NEW routes `/cert/hazmat-awareness/practicals` (server gate: HMA 1 needs a member account, HMA 2 needs PLUS; `SkillSheetCard` renders only for earned tiers — locked sheets serialize zero step text), `/cert/hazmat-awareness/test-day` (public), `/cert/hazmat-awareness/erg-drill` (server gate member+; zero drill data serializes when locked), `/practicals` (hub). NEW `components/ErgDrill.tsx` — a faithful React port of the drill engine on the house pattern (`.optbtn`/`.gbtn`/`.labcard`, rAF-deferred localStorage hydration per Lab components). `app/cert/hazmat-awareness/page.tsx` Practicals section live; `app/sitemap.ts` += the four routes.

**Records:** PR-3 Batch Manifest stage log completed (3 PASSED · 4 BUILT · 5 Keeper) + flag dispositions F-1…F-7 written in · the three drafts flipped to passed-as-built with the corrections applied in the draft text (the corrected edition note prints the 1072 packet basis) · an ADDENDUM appended to the Eric Accuracy Pass Packet recording the B1 128→127 correction (the packet body — the record of what Eric saw — is untouched) · evolution-backlog PR-1 → built, PR-3 → passed + built.

## The five settled corrections — evidence

1. **B1 key 128 → 127.** Generator gate asserts the key resolves to "Guide 127". Played proof in the BAKED member view: B1 answered **127 grades CLEAN**, answered **128 grades BREAK**, and the break feedback teaches the p. 7 placard route. The app vault's PRACM drill carries the same key (decrypted and asserted in the rig).
2. **B3 placard colors white-over-black.** In the shipped card text (generator content + gate); global baked census for 'Yellow/white CORROSIVE' = **0** in all three views.
3. **"four figures" → "three figures" in all 5 places.** Drill draft: Round C definition, Scoring line, C2/F-1 flag text, C3 — 4 edits; manifest F-1 row — the 5th. Shipped content uses "three figures" throughout (Round C intro, scoring, C1/C2 notes); global baked census for 'four figures' = **0**.
4. **WA attribution.** Both shipped sheets' pointers + edition notes name the packet as NFPA 1072 (2017) Ch. 4, form 3000-420-066 (2/20), JPRs 4.2.1/4.4.1 (HMA 1) + 4.3.1 (HMA 2); the Desk's NFPA 470 §5.x layer prints as the current standard and is never attributed to the packet. The drafts' false "packet is keyed to NFPA 470" edition note is corrected in the shipped records and annotated in the drafts. Provenance fields (F-8 model) ride on all three records.
5. **F-1 figures in C2.** UN1005 small spill: isolate **100 ft** · protect **0.1 mi day · 0.1 mi night** — generator gate + played proof (the C2 card answered with exactly those figures grades CLEAN in the baked member view).

## Proofs

- **Full pipeline: BUILD OK** (run twice; final tree). App tests **129/129** · baked a11y guard PASSED (166 baked pages, 148 aria-live ≥ floor 132) · F3 vault: member envelope 8 datasets, plus envelope 4, **708 canaries clean** · F1 guard clean.
- **Webapp: build green** (76/76 routes incl. the four new) · **lint clean**.
- **Battery at standing counts:** tei **106** · tutor **74** (clean re-run; the first pass showed the documented time-dependent E3/F2 flake lines) · voucher **22** · deletion **39** · runstate **62** · tierfix **38** · profile-library **76** · rank10 **60** · retention/missdeck/trustfix **ALL GREEN** · readiness parity match. (Non-battery utility `pregenerate-explanations.mjs` requires a live tutor endpoint and fails `fetch failed` in this environment — pre-existing, untouched by PR-1.)
- **Played rig `rig/pr1_proofs.mjs`: 29 passed, 0 failed** — member bake renders HMA 1 (9 steps) with NO DRAFT banner and the 3000-420-066 pointer · member bake leaves the HMA 2 mount EMPTY (PLUS data stubbed) · plus bake renders both (8 steps) · visitor bake leaves both mounts EMPTY · drill played end-to-end (Round A 6/6 clean; Round C with C1 + Table 3 follow-up + C2 F-1 all clean; B1 both ways) · app vault envelopes decrypted and asserted (PRACM drill B1 = 127; PRACP = HMA 2 passed; baked app data.js PRACM redacted) · leak census **0** across all baked views · HazMat Awareness surfaces carry no `$` anywhere.
- **Webapp SSR gate proof (production build, signed out):** all five routes 200; `/erg-drill` and `/practicals` carry locknotes with **zero** gated content in the HTML (no keys, no step text serialized); `/test-day` + `/practicals` hub render publicly.
- **Tier stubs verified** in the visitor bake both by the scrub's fail-closed census and by the played rig's empty mounts.

## Judgment calls (flagged for the Coordinator)

1. **Tier mapping.** The design text says "owners the full set," but HazMat has NO owner product (zero-price law), so no owner tier can exist for this desk. Mapping used, mirroring the Lab's member/plus data slices: Test Day public · member = HMA 1 + drill · PLUS = HMA 2. Stated on the surfaces as-is.
2. **Webapp sheet self-score.** The webapp renders sheets via PR-2's `SkillSheetCard` (the print-and-mark rubric PR-2 shipped); the interactive rep-scoring flow is live on static + app. Wiring server-side rep logging into the webapp profile is a follow-on, not part of PR-1's named scope.
3. **Webapp Test Day + hub routes** were added beyond the three named HazMat routes, because the sync rule and the cert page's own links require the surfaces to exist in the webapp too.
4. **Site sw.js CORE** does not cache `practicals.js` — the Lab precedent (`lab.js` is likewise absent from the site CORE list); the APP's sw.js does cache it (offline promise lives there).
5. **Public sitemap** lists the hub + Test Day only; the two member-gated pages follow lab.html's absence from the public sitemap.

## Commit

This record lands in the PR-1 commit (see git log for the hash): "PR-1: HazMat Awareness Practicals + Test Day + ERG Lookup Drill (PR-3 passed) — corrections: B1 key 127 · B3 white-over-black · three figures ×5 · WA packet 1072/form 3000-420-066 attribution · F-1 C2 figures". Pre-existing uncommitted work by other lanes (Desk Team.md, brand files, Bureau Bridge, audit records, desk logs, qotd-archive regeneration, tutor manifest) was left exactly as found and is NOT in this commit.
