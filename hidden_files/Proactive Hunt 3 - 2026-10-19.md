# Proactive Hunt 3 — 2026-10-19

**Hunter:** Proactive Hunt #3 (Coordinator's standing order: find → fix → independent recheck; this pass hunts and files ONLY — no fixes were made). **Tree HEAD at hunt time:** `a732cad`. **Ground:** fresh territory the Site Review chain (43 findings, CLOSED at spot recheck `5d90b18`) and Hunts #1/#2 did not center. **Method:** every finding carries file + line + derivation; severity on the house scale (S1 = money/access/security breakage · S2 = customer-visible wrong fact or broken promise · S3 = wrong/misleading behavior a customer can hit · S4 = cosmetic/document staleness). Eric-reserved material (Codie text, Corner copy, prices) was verified, never edited.

**Result: 13 findings — S1 ×0 · S2 ×2 · S3 ×5 · S4 ×6.** The launch-critical machinery hunted (QOTD rotation math, archive law, route graph, price figures) verified clean; the defects concentrate in (a) the app's pre-P-01 QOTD fallback surviving the slimming, (b) copy surfaces the Site Review's cure sweeps never reached (the email draft, the Play listing draft), and (c) two edition-naming gaps on desks other than FI-I.

---

## CONTROL — Codie Harrington review (must be untouched): ✅ PASS

All five placements — `files/site/index.html`, `files/site/fi1.html`, `files/app/index.html`, `webapp/app/page.tsx`, `webapp/app/cert/[slug]/page.tsx` — plus the block in Email 2 of the welcome sequence extract to the **identical 1,317-character word stream** (HTML placements byte-identical to each other under text extraction; the webapp JSX differs only in source line-wrapping). Email 2's rendering is word-identical to the canonical text, matching its drafting note ("full exact print form"). No drift at HEAD.

---

## TERRITORY 1 — Post-P-01 QOTD behavior

Machinery verified first: pool N=480, STEP=89, EPOCH=20742 (Oct 16, 2026); pick(day) = POOL[((day−EPOCH)·89) mod 480]; static bake = window variant (−7..+30 days, 40,025 B); app bake = today-only variant (5,986 B); webapp `/api/qotd/today` uses canonical `qotdToday()` (`webapp/lib/questions.ts`, UTC day, cert order ff1·emt·ff2·fi1·fi2·cfi). Node simulation of both shipped engines over a 14-day window: **static engine 14/14 picks match the canonical sequence, 14 distinct questions; window edges exact (+30 serves, +31 degrades honestly)**; app engine matches on bake day. `build_all.py` stamps each bake's service-worker cache name with the build date, so no stale-day defect exists inside the static window. Archives are honest on all three surfaces: the webapp archive is server-PLUS-gated and prints "Archive begins October 16, 2026 (day 20742) — the Desk does not backdate"; static + app archive pages print the same Oct 16 law; the Oct 19 static bake's archive newest entry is Oct 18 (EPOCH..yesterday, 90-day cap matching its printed "most recent 90 days").

### H3-01 (S2) — In the app, a hardcoded 5-question rotation can stand in place of the day's real Question of the Day

- `files/app/data.js:53` ships a hardcoded 5-question `QOTD` rotation; `files/app/app.js:604` `renderQOTD` falls back to `QOTD[day % 5]` under the comment "same rotation as the website" — it is not: the website runs the 480-pool canonical sequence.
- Boot order makes the fallback the first thing rendered: `files/app/index.html:136` calls `renderQOTD("qotd")` synchronously at parse, before `vault.js`'s async chain can run `refreshToday` (`files/app/vault.js:282–303`), which fetches `/api/qotd/today` and re-renders **only if the pool is empty AND no option has been disabled** (`vault.js:288`).
- Derivation: a signed-in user (pool fills async) hits the early return — the rotation question stands for the whole visit. A signed-out online user is corrected only if they have not yet answered; answering first locks the wrong question and touches the streak. An offline user is never corrected. The fallback is preserved deliberately: `~/workspace/tmp-build/vault_bake.mjs:216` asserts `probe.QOTD === 5` in the bake probe. No app test covers the fallback.
- This breaks two printed promises: the ONE-QOTD rule (Eric, Oct 16, 2026) and the claim printed on `files/site/qotd.html` and the webapp `/qotd` lede — "the same question everywhere you open the Desk today." The static engine already models the honest behavior this fallback bypasses (past the window it prints "Today's question is on the website — this device could not load it offline").
- **Fix shape:** the app renderer defers to the fetched canonical item or degrades honestly like the static engine; remove the rotation from `data.js` and update the bake probe.

### H3-02 (S3) — The streak clock is device-local on all three surfaces; the question clock is UTC

- Question day = UTC day number everywhere (flips 17:00 PDT / 16:00 PST). Streak/answered state is keyed to the device-local calendar day: static `pdLocalDay`, app `PDDesk.localDay`, webapp `webapp/components/QotdWidget.tsx:29` (`toLocaleDateString("en-CA")`, commented "local"; "yesterday" computed as now − 86400000 at line 79).
- Simulated with the shipped functions (TZ=America/Los_Angeles): answer Mon Oct 19 18:30 PDT (question = UTC day 20746's pick) → streak records local Oct 19, streak 1. Tue Oct 20 08:00 PDT is the **same** question, but the widget prompts "answer today's question to keep it alive"; re-answering → streak 2. One question, two streak days. Tue 17:31 PDT, answering the genuinely new question, the state reads "already" — indistinguishable from the double-count.
- **Fix shape:** key streak/answered state to the QOTD day number (UTC epoch day) on all three surfaces.

### H3-03 (S3) — The tutor's offline "today's explanation" fallback can attach a stale item

- `files/app/tutor.js:241–242` correctly day-checks `PD_QOTD_TODAY.day === today` — but the last-resort branch at `tutor.js:247` returns `PD_QOTD_TODAY.item` with **no day check**, and beyond it the data.js rotation. The live-fetch cache path is day-checked (`cached.day === dayNum`), so the defect is confined to the offline fallback: a previous day's (or the rotation's) rationale can be presented under today's-explanation framing.
- **Fix shape:** the :247 fallback returns nothing (honest offline note) when the item's day ≠ today.

---

## TERRITORY 2 — Routes added since the hunts: ✅ NO FINDING

`/qotd` inbound links are rich (ChromeNav tab, cert pages, profile, TodaysMission, library doors) and it links out to `/qotd/archive` and `/cert/[slug]`; the archive tier gate is server-side. Pre-cert doors verified on all three surfaces: static index "Start where you are" first card doors `profession.html` and `hiring-road.html`; webapp `app/page.tsx` doors `/profession` and `/profession/success/hiring-road`; `profession.html` has inbound links from all 53 static pages, `hiring-road.h
...[truncated 7801 chars]
---

## RECORD RESTORED — H3-04…H3-13 (appended at recheck, Oct 19, 2026)

> **Provenance of this section — read first.** The original hunt record was
> committed truncated (in `89b78db` the file ends mid-Territory-2, at 6,867
> bytes): the hunter's full text for H3-04…H3-13 was never landed. What
> follows is **reconstructed from the fix record's re-derivations**
> (`Proactive Hunt 3 - Fix Pass Results - 2026-10-19.md`), which re-derived
> each finding against the tree during the fix pass, cross-checked against
> the Full-Team Sweep's independent re-derivations where they exist. It is
> **not the hunter's original text** and must not be quoted as such. The
> hunter's own text survives for the header, the Codie control, Territory 1
> (H3-01…H3-03), and the Territory 2 clearance above. Severities are as
> counted in the hunt's commit summary (S2 ×2 · S3 ×5 · S4 ×6).

### H3-04 (S3) — FF-II's AccuracyProof names no edition on either surface
Two firefighter editions are live and FF-I's card names NFPA 1010 (2024);
FF-II's evidence position was empty: `gen_certs.py`'s accuracy-evidence
table carried no `ff2` entry and the webapp `AccuracyProof.tsx` returned
`null` for ff2. The bank's provenance was never in doubt — its
sample-pack master header reads "Exam basis: NFPA 1010, *Standard on
Professional Qualifications for Firefighters* (2024 edition), Chapter 7",
its items cite NFPA 1010 §7.1/§7.2/§7.3, and its facts strip already
printed "NFPA 1010 (2024) · Chapter 7 JPRs" — only the evidence line
itself was missing. Fix shape: name the basis at the shared fix points
on both surfaces, from the bank's own provenance.

### H3-05 (S4) — EMT's webapp evidence line is gated behind a stale comment
`AccuracyProof.tsx`'s header declared the EMT evidence line "GATED … in
any form, until Eric approves EMT Assembly A" and `evidenceForCert`
returned `null` for emt — but Eric had adopted EMT Assembly A with the
full Desk Packet on Oct 17, 2026, and the static twin had carried the
line live from that date. The gate comment was the only stale artifact.
Fix shape: remove the stale gate, wire the line (Proof Plan §3C text).

### H3-06 (S4) — One AHA citation on emt.html is unpinned
The EMT autopsy entry in `autopsy_sample.py` cited "AHA Guidelines —
Acute coronary syndromes" without the year, while the bank's own sample
items pin the form "AHA Guidelines (2025)". Regenerated `emt.html`
therefore rendered one unpinned citation against the bank's pin.
Fix shape: pin the autopsy citation to the bank's "(2025)" form.

### H3-07 (S3) — Email 2's PLUS line carries the unscoped Exam Sim
`files/Email Welcome Sequence.md`, Email 2's PLUS line read "…the full
game suite, the 50-question Exam Sim, the Question of the Day archive…"
— the unscoped form the UO-1 cure eliminated elsewhere; that cure sweep
never included the email file. (The Full-Team Sweep corroborates as
SW-31.) Fix shape: scope the line to the FI-II / Exam 67 form, as in
the UO-1 cure pattern.

### H3-08 (S4) — Email 2's bundle lines name no titles
The bundle lines read "both Guides together, $82" and "both Exam
Systems, $119" without naming which titles — the pair is Fire Inspector
I + Fire Inspector II. Fix shape: name the titles in both lines.

### H3-09 (S2) — Welcome Email 4 steers credential choice with stale CFI-I framing
Email 4 presented NFPA CFI-I as a live, choosable credential parallel
to ICC Fire Inspector I, with no mention that CFI-I closed to new
applicants on June 30, 2026 or that the successor credential is the
NFPA Certified Fire Inspector (CFI) built on NFPA 1030 — while the
explainer the email links (`nfpa-cfi.html`) already teaches the 2026
transition. The email contradicted its own link target, on the message
whose whole job is the credential decision. (The Full-Team Sweep
corroborates as SW-2.) Fix shape: fact cure inside the draft — CFI-I
closed, successor named, holders' keep-and-recertify status stated,
ladder line updated; the sequence's approval state unchanged.

### H3-10 (S4) — A "[SAMPLE PACK DOWNLOAD LINK]" placeholder contradicts the delivery law
The email file's wiring section carried "[SAMPLE PACK DOWNLOAD LINK]"
for the sample pack. The Desk delivers nothing by download: samples
live in the account library and are studied online. Fix shape: replace
the placeholder with the account-library link form and state the
delivery law with it.

### H3-11 (S3) — The Play listing draft carries unscoped Exam Sim lines
`files/Android Readiness Pack - 2026-10-18.md` §2.2's draft listing
carried "Timed Exam Sims that behave like the real thing" (plural,
unscoped) and the short description's "PLUS adds … the 50-question
Exam Sim" unscoped — the listing would have published verbatim.
(The Full-Team Sweep corroborates as SW-32.) Fix shape: scope both
lines to the FI-II / Exam 67 form.

### H3-12 (S4) — The Android pack still asserts the cured F-4 state
The pack's Flag F-4 and row G-8 still asserted the Legal page contains
"zero mentions of deletion" and that the web deletion path must be
added at deploy — a state cured on Oct 18, 2026 (`5664855`, Doctrine
Fix Pass): the web account-deletion path is live on both Legal twins,
byte-identical and finder-verified. The pack asserted the pre-cure
state as current. Fix shape: rewrite F-4/G-8 and the matching §2.6 /
§2.1 lines to the cured state, keeping the old sentence only as
quoted history; the sitting's production deletion proof remains a
hard-gate item.

### H3-13 (S4) — The pack's "no upload surface" claim will silently go stale
§2.6's data-safety row states "No upload surface exists anywhere in
the app" with no date or scope. Profile Wave P3 (Ingestion) adds the
app's first upload surface post-launch (profile photo + resume vault),
at which point the sentence becomes false with nothing to flag it.
Fix shape: a dated scope note on the row (true through Profile Wave
P2) with a Keeper re-check hook — the row must be re-drafted the same
cycle P3 ships.

---

## CHAIN STATUS (appended with the restoration, Oct 19, 2026)
Hunt (89b78db) → fix pass (b23ce29) → **finder recheck CONFIRMED-WITH-NOTES, 13/13 findings confirmed** (isolated mirror at b23ce29; mutation evidence re-run: the new tests fail against the pre-fix tree). Notes carried: (1) future records must name their Codie extraction rule (the fix record's baseline prefixes were not reproducible; identity itself verified two independent ways) · (2) Email 5's generic "Exam Sim mode" mention is outside H3-07's scope and is the sweep's SW-31, queued behind Eric's approval of the sequence · (3) H3-03 confirmed by code read + suite, no standalone stale-store probe. **CHAIN CLOSED.**
