# Keep-Going Wave — Consolidated Record — 2026-10-19

**Order:** Eric's standing order ("do what I always say") — the team keeps finding, fixing, and proving; Eric hears it at 100/100. **Scope:** the surfaces the Cadet/Header build and the homepage unification created, which had never been audited as built; the standing rendered-phone-pass NOT-RUN; then fix + independent recheck under the standing correction rule. **Chain:** HEAD `f8dd5c5` → fix `0a6bf8e` → records `fa3b843` + `dcb7fd7`. **Deployment:** **dpl_DFNY8GawDSq5rkZkzUi8k2rUgNA6** (READY, alias-bound to thepreventiondesk.com + the-prevention-desk.vercel.app; GATE_PASSWORD/GATE_ENABLED untouched; prior deployments remain READY as rollback). **Eric-gate quarantine held absolutely in every lane** (EG-1…EG-5, emt-028, 8A×4, 8B×2, CFI label, 61 DRAFT tips, shirt words, PF micro-batch, all Corner copy — zero content touched).

Lane records: `hidden_files/keep-going-wave/Lane 1 - Fresh Eyes Audit - 2026-10-19.md` · `Lane 2 - Rendered Phone Pass - 2026-10-19.md` (+ 15 captures + raw JSON) · `Lane 3 - Fix Pass - 2026-10-19.md` · `Recheck - Keep-Going Wave - 2026-10-19.md`.

---

## LANE 1 — FRESH EYES (find-only; spec-first, recheck cross-checked after drafting)

**S2 ×3:** L3-03 app homepage had no Play & Practice section · L3-04 app homepage missing named How It Works / Two Front Doors / Before You Ask slots (Two Front Doors unmapped even in the app's own DN-2 comment) · L3-10 webapp `/app/` links have no webapp route (CONDITIONAL — resolved by coordinator probe, see below).
**S3 ×7:** L1-09 no Cadet in app navs · L2-03 static "Log in" door landed on the account page in both states · L2-05 app brand not a link, no Station chip · L2-08 header-budget arithmetic vs V-02 figures (superseded by Lane 2's rendered numbers) · L3-05 app Everything grid divergences · L3-06 app Start dropped the "No cert yet" beginner card · L4-02 bake app 12 pages vs 13 in source (tests.html).
**S4 ×5** + notes (teen-bridge href missing the `#kids-corner` fragment; chip phrase switch rendered at ≥721 vs the spec's ≥480 — the standing geometry deviation).
**CLEAN ×16** (methods in the lane report): both hub door maps fully resolving · safeguarding line byte-exact ×2 surfaces · zero buy doors in hub body · Kids Corner fence · mission paragraph character-identical ×3 (258 chars) · games band adjacency ×3 · app Corner footer doors 13/13 + 12/12 · wellbeing commerce census 0 on raw bytes · crisis-number split exactly as the prior recheck found.
**Correction to the wave brief:** certbar lead links = **224** (56 pages × 4, counted in source and bake identically), not 212 — the 53-page figure was stale. Targets all correct.
**Ungraded census fact (Eric-gate observation):** **911 appears on neither Corner page** (wellbeing.html nor help-now.html). Corner copy is Eric's reserved gate — recorded here, never "fixed."

## LANE 2 — RENDERED PHONE PASS (byte-mirror + headless Chromium CDP, file://; ALL targets rendered, ZERO NOT-RUN — the standing NOT-RUN is DISCHARGED)

| Measurement | Rendered truth | Prior claim |
|---|---|---|
| Webapp CTA pair bottom, 390×844 | **659.6** (clears 844 by 184.4) | arithmetic ≈695–734 — too pessimistic |
| Static CTA pair bottom | 929.7 (misses by 85.7; fixed homecta bar in-fold 719–782) | — |
| App hero CTA bottom | 1237 (misses by 393; appbar button in-fold 105–149) | — |
| Webapp sticky stack 360/390/480 | 170.8 / 174.4 / 169.8 | ≈168 constants / V-02 ≈244 total, ≈138 compact — both superseded |
| Station chip switch | short ≤720 → full phrase **≥721**, both surfaces | 721 — CONFIRMED exactly |
| Door glyph yield | display:none ≤420, present 421+; "Log in" text never yields | as designed |
| Overflow, 15 phone captures | scrollWidth == viewport everywhere | zero-scroll record holds at phone widths |
| Cadet hub 390×844 | H1 + probie line in fold; chooser starts ~905–937; first doors ~1854–1923 | — |
| FI-I pre-H1 stack | H1 top **355.6** (bands 315.6 + 40 gap) | FE-8 "320px" — records drift (see F5) |

**Findings:** F1 **S2** static horizontal overflow band (footer-width Primary nav; band end corrected in Lane 3) · F2 S3 static/app hero CTA fold misses · F3 S3 "FIRE INSPECTOR" track label clipped at 360/390/430 ×2 surfaces · F4 S3 chrome ballooning at 721 (static stack 581.8) · F5 S4 FE-8 figure drift (320 vs rendered 355.6; cure substance 867→~356 stands) · F6 S4 Quiet-header height variance (69 static vs 124.4 app, both logo-only as designed) · F7 S4 app bottom-nav labels crowd/clip at 390. Method note (recorded): mobile-mode emulation inflates innerWidth above 640px widths; the 721 geometry was re-measured in desktop mode and cross-validated — future rendered passes should do the same.

## COORDINATOR VERIFICATION (L3-10, live, Oct 19 ~4:20 PM PDT)

On the then-current deployment: `/app/` → 308 → `/app` → 401 gate · `/app/wellbeing.html` → 401 · `/calculators` → 401. The webapp's `/app/` links resolve as deployed; the mount comes from the deploy snapshot's `public/app`. Residual = a dependency note (links rely on the deploy carrying the app bake — the manifest does), not a defect. Lane 1's source-level fact and this live fact both stand; the grading disagreement with the prior recheck is preserved in the Lane 1 report.

## LANE 3 — FIX PASS (fixer ≠ rechecker; full battery chain green: pipeline BUILD OK incl. corpus 550/550 · app 142/142 · webapp build+lint · tierfix 38/38 · webhook-cure 19/19 · deletion 44/44)

**FIXED ×9 charged + ×2 converted dispositions:**
- **F1** — styles.css band rule wraps the Primary nav. *Corrections to Lane 2's record, found by the fixer and confirmed by recheck:* the offender was the **header** Primary nav (the footer has no nav), and the true band was **641–929** (overflow persisted at 907; first clean unwrapped width 930). Rendered clean across the band after the cure.
- **F3** — `.trackbtn.t-insp b{white-space:normal}` ×3 stylesheets; INSPECTOR wraps at its word space; fits 360/390/430, one row.
- **F2** — CTA row moved above the lede on static + app (words identical): static pair bottom 929.7 → **660.5**; app CTA 1237 → **800.9** — both in the fold.
- **L3-03/L3-04** — app homepage gained Play & Practice (Calculators → the app's own Library tools shelf `library.html#tools`), How It Works, The Two Front Doors, Before You Ask at canonical positions, copy byte-verbatim from static, only hrefs retargeted, nothing removed; DN-2 comment now maps every slot.
- **L3-06** — "No cert yet — just looking?" restored FIRST in app Start (verbatim, doors to `/cadet`); the app's three extra Start cards kept as app furniture.
- **L1-09** — 🎓 Cadet FIRST in the top Primary nav on all 11 nav-carrying app pages → `/cadet`; bottom nav untouched; `gen_qotd.py` cured identically (byte-verified after pipeline regen); generator mirrors synced + cmp-verified.
- **L2-05** — app brand wrapped in a home link, aria-label "Back to the Station," ×11 pages; header height 228.4 before == after; Corner pages untouched.
- **F7** — bottom-nav labels scale at ≤480; "My Career" fully inside at 360/390.
- **Teen bridge** — `#kids-corner` fragments appended on webapp + static Cadet hubs.
- **L2-03 (converted to FIX)** — profile.html does carry a sign-in door (`#note-signin`); the static career-door repointed to `profile.html#note-signin` on all 56 static pages + the CAREER constants in gen_certs/buy_gen/build_pack. Caveat recorded: single shared href — the member state lands page-top as before.
- **L3-05 (calculators half converted to FIX)** — app Everything "Run the Numbers" repointed to the app's own `library.html#tools`, its now-false "(Continues on the website.)" note removed. Practicals half stands (the app's only practicals surface is HazMat-only; the general card keeps the verified `/practicals` web door). Label swap "Join the Desk — free" stands as surface-appropriate adaptation inside the app.

**Dispositions with reasons (no fix):** L3-10 (above) · L2-08/F4 (rendered numbers supersede the V-02 figures; static's non-sticky tabs/certbar is E3-by-construction; 721 ballooning is the ruled column header + wrapping bars — cosmetic at tablet width; the F1 cure moved the static 721 stack to 598.9, recorded) · L3-08 Codie placement (carried from integration; md5 control intact; zero Codie lines in the fix diff) · L4-02 tests.html (by-design bake exclusion, Site Review F-08; test tooling; SW precache also excludes it) · L1-03 rooms' sample-door compression (samples verified on the desk pages; friction only) · L1-08 (SYS name is Eric's adopted program name, superseding the digestion's door label; Daily Size-Up door additive) · L2-02 empty SSR authnav (client component, source-proven twice; SSR default risks wrong-state flash) · L3-07/L3-09 (recorded surface divergences; slots verified under surface titles) · F5 (figure corrected to 355.6) · F6 (by-design variance) · chip switch ≥721 (rendered-confirmed; standing geometry deviation) · L4-05 911 observation (Eric-gate, above).

**Lab-data flag — RESOLVED AS MOOT, with the sequence preserved:** the fixer's battery window left gen_lab outputs dirty vs HEAD (+536 Bottle lines in webapp/lib/lab-data.ts et al.); the fixer left them uncommitted and out of the deployment (recheck confirmed via manifest sha1s vs the git-archive HEAD snapshot — the dirty content did NOT deploy). During the recheck window a concurrent actor (another lane) rewrote all three files back to HEAD state (mtimes 23:38:58 UTC; the same window cleaned cfi/fi1/fi2/lab.js and dirtied hidden_files/evolution-backlog.md). Coordinator verification at wave close: the three files are clean and byte-identical to HEAD; the uncommitted diff no longer exists to reconcile. files/app/lab.js + files/site/lab.js remain modified in the working tree as that other lane's in-flight work — not this wave's to touch. Standing lesson reaffirmed: the tree is shared; stage by explicit path, never `git add -A` — this wave's commits did exactly that.

## INDEPENDENT RECHECK — CONFIRMED ×10 · WITH-NOTES ×2 · REFUTED ×0

CONFIRMED: deployment + gate live on both hosts (id ↔ alias binding rests on the deploy result/args files — no live header exposes an id; the gated posture itself is proven live) · F1 (45/45 width×page combos clean, incl. rechecker's own extra probes) · F3 (label widths 69/75/84, one row, ×3 surfaces) · F2 (660.5 / 800.9 exact matches; word multisets identical) · app slots (all four sections at canonical neighbours; all four door anchors exist in source + bake; the parent's 21 sections are a strict subsequence of the fixed 25 — nothing removed) · app nav + brand (exactly 11 pages; Corner files zero in the fix diff; bottom-nav markup byte-identical) · teen bridge · L2-03 (56/56 pages; anchor exists; all 3 generators cured in both locations, cmp-identical) · F7 (minor method note: anchor boxes vs text ranges — both agree, no clipping) · Codie md5 reproduced exactly on the new bake.
WITH-NOTES: (10) the rechecker deliberately did not re-run build_all.py (a pipeline run would have further disturbed the lab-data state mid-recheck); pipeline state rests on the fixer's BUILD OK + the rechecker's own app 142/142 and webhook 19/19 re-runs. (12) the lab-data item, as resolved above — the deployment half independently confirmed; the dirty half was overtaken by the concurrent write.

## PREP PACKETS DELIVERED (paper only, no sends)

- `hidden_files/PS-14 Findability Test Packet - 2026-10-19.md` — 12 verbatim first-click tasks with success doors, 6 tester chairs (18-year-old chair first), facilitator rules, capture sheet, discharge criteria. Eric's only part: hand testers the link + his gate password (the password is never printed in the packet).
- `hidden_files/NVDA VoiceOver Human Walk Script - 2026-10-19.md` — two required sessions (NVDA + Windows, VoiceOver + iPhone), 17-stop route, 7 per-page checkpoints + page-specific ones (crisis numbers by ear = S1-class on failure), capture sheets, discharge criteria. Owner: Accessibility Conformance Owner; verdicts stay QA's.

## WHAT STILL STANDS BETWEEN THIS BUILD AND THE 100/100 CALL (honest)

1. **PS-14 real-human findability** — packet ready; needs Eric to hand the link + password to 5–8 humans and the sessions to run. Not schedulable by the team alone.
2. **NVDA/VoiceOver human walk** — script ready; owner named; no walkers or date yet.
3. **The launch sitting itself** — Lemon Squeezy approval is still outstanding (outside this wave's control); migrations 0014 + 0015, the production hard gate, and the test-order sweep all ride it. The gate comes down only there.
4. **Signed-in rendered states** (header "My Career" rendered, member surfaces) — still source-proven only; discharges when a test account exists (sitting test accounts / PS-14 Task 11).
5. **Eric's reserved gates, untouched by design:** the EG list (incl. emt-059), the CFI 1030-presentation question, the PF micro-batch, the 61 draft tips, EX-6, and now the 911-on-Corner-pages observation.
6. **Carried items with reasons** (not defects-in-hiding): F4 tablet-width chrome height · Codie placement inside Math & proof · surface-specific headings · fi2-042 §108.2.2 citation UNVERIFIED (carried from the forensic fix pass; never guessed).
7. **Closed by this wave:** the rendered phone pass (was a standing NOT-RUN) · every S1/S2 either lane found · the app homepage's story parity.

*The 100/100 call itself remains the Coordinator's, on the live production deployment, per Eric's Oct 17 rule — nothing in this wave is that call.*
