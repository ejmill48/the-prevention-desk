# Fresh-Eyes #2 — Fix Pass Record — 2026-10-19

Source audit: `files/Fresh Eyes Double Check and New Panel - 2026-10-19.md` (commit `df4e757`); raw lanes in `hidden_files/fresh-eyes-2/`. Standing rule applied throughout: find → fix → independent recheck; nobody verifies their own work (recheck §9 below, separate lane, live alias). Preview fences unchanged for every step: alias https://the-prevention-desk.vercel.app · DEV Supabase only · LS TEST mode · no Anthropic key · noindex · nothing purchased · no DNS/production changes.

## Coordinator decisions under Eric's delegation (Oct 19, 2026, ~1:25 PM PDT — "Make the decision friend")

Recorded here as decisions of record; decider: **Coordinator**, under Eric's delegation of the four open calls.

- **(A) FI BUTTON — BUILD (sibling doors).** The CFI-first landing stands exactly as Eric ruled (homepage FIRE INSPECTOR → /cert/cfi; certbar/chrome order unchanged). Cured the F2-07 reachability defect at the body level: every webapp cert page gains the "Next on your pathway" section (the static site's NEXTPATH block, which the webapp template never had), and the CFI page's FI-I + FI-II links render as full 44px doors; static cfi.html's pathway links upgraded to the same door class (gen_certs); the app pricing ladder's CFI rung (Rung 9) gains the two doors. Rationale: the ruling governs the LANDING, not the travel — a candidate who lands on the wrong sibling must reach the right desk in one in-body tap (Placement Doctrine, "a mention is not a door").
- **(B) SAFEGUARDING LINE PD-8 — BUILD (verbatim print).** "Accounts are for adults (18+). Kids Corner is free, needs no account, and collects no information from children." Printed plainly, no marketing language around it, on: webapp /signup, /legal, /start-here · static legal.html, start-here.html, profile.html (the static tree's signup surface) · app start-here.html, profile.html (the app tree's account surface).
- **(C) KIDS CORNER DOORS — NO BUILD.** Doors stay as-is per Eric's Oct 19 homepage ruling; they land on the real Division Start Here page. Labeling census (this pass + recheck): every Kids Corner door and card reads in-preparation ("In preparation" status chip on all three Start Here cards; "the family room in preparation" on all three homepage doors; "being built the slow way… When the Corner opens, this page will say so"). No wording implies kids' content exists today. No copy cure needed.
- **(D) FF-II PRICE — NO CHANGE.** $59 Guide / $99 Exam System holds. Reasoning stamped so this stops resurfacing as an open call: the price architecture is uniform across desks ($59/$99 for every Wave-1 cert), and a per-desk discount would break the ladder math the owner prices assume. The FF-II value gap is a BANK-SIZE gap, not a price gap — its cure is the bank growth wave 50 → 100 (Growth Map #2), already the standing answer. Disposition: CLOSED — do not re-raise as a pricing question; track as bank growth.

## 1. S1 cures

**FE6-01 (Corner commerce in the served payload) — FIXED at the architecture level.** Root: `webapp/app/not-found.tsx` carried a "See products & prices" sales door; Next serializes the not-found payload into every root-layout page's stream, so all three webapp Corner routes shipped commerce bytes under a strip-nothing census while rendering clean. Cure: the not-found page's second door is now **/help ("Get help finding it")**; the products door is deleted and the lede no longer mentions products — there is no commerce link anywhere in the shared payload to suppress. The charter record that ratified the earlier zero claim carries a dated correction (original preserved) in `files/Career and Wellbeing Sections - IA and Content Design - 2026-10-17.md`: the ratified claim was falsified by FE6-01 under the strip-nothing census, and the census method going forward is raw served bytes.

**V-01 (certbar contrast 1.00:1 / 2.16:1) — FIXED at the token level.** In `webapp/app/globals.css` `.certbar`: links → `#e9edf1` (12.97:1 on the ink header), group label + `.cb-tab` → `#a7b4c2` (7.23:1), hover → `var(--linklt)` #f0765b (5.41:1). Ratios computed from the palette before editing. The aria-current chip (amber tint + ember text) untouched — state encoding preserved, not flattened.

## 2. S2 cures

**FE6-02 (static + app Corner pages shipping CSS-hidden commerce chrome) — FIXED at the source/template level.** The Corner pages are hand-authored in the static/app trees, so the cure is source surgery (the generation level for those files): Primary nav, quick-links tabs, and certbar blocks DELETED from `files/site/wellbeing.html`, `files/site/help-now.html`, `files/site/mh-resources.html`, and `files/app/help-now.html` (app header nav + bottomnav), the unclosed brand anchor repaired (`</a>`), and each static footer gained the Help door (a support door, not commerce). Post-surgery census on sources: zero `products.html` / `certbar` / `aria-label="Primary"` / `Get the App` tokens; crisis content intact (988 counts verified). Corner-internal breadcrumb + tabs kept — they are Corner doors, not commerce.

**V-02 (sticky chrome occlusion, webapp phone) — FIXED.** ≤640px header compaction (header-row padding 8px, mark 44px, heat rule 4px, `scroll-padding-top:164px`) + a scroll-aware shrink (`webapp/components/HeaderCompact.tsx`, threshold 48px: tagline folds, mark 32px — the tagline and whitespace shrink; NO door ever hides, per Navigation D9) + sticky-CTA slimming (button padding 9px, spacer `calc(64px + env(safe-area-inset-bottom))`). Baseline from the audit: 197px header + 96px CTA ≈ 35% of a 390×844 viewport. Post-cure measured values: see recheck §9.

**V-03 (app bottomnav 6th tab clipped) — FIXED.** `.bottomnav a` → `flex:1 1 0; min-width:0; white-space:nowrap; font-size:clamp(.62rem,2.9vw,.72rem)` — six equal shares at any width ≥ 360px, nothing to clip.

**V-04 (CTA gradient label contrast) — FIXED at the token.** `--heat` in all three stylesheets → `linear-gradient(100deg,#8C1D15,#B3271E 45%,#C7471F 80%,#9C6206)`; white text on the four stops computes 9.12 / 6.51 / 4.83 / 5.04 — every stop AA (was 3.68 at the bright end, 2.34 in the amber tail). The already-passing gradients (`--heat-text`, `.btn` two-stop) were measured and deliberately left alone.

**F2-01 (signup confirmation redirect) — FIXED.** `signUp()` and `resendConfirmation()` in `webapp/lib/auth.supabase.ts` now pass `emailRedirectTo: ${window.location.origin}/auth/confirm` (same-origin, mirroring the existing reset pattern). New route `webapp/app/auth/confirm/page.tsx` (confirming → confirmed with doors to /profile + /library → honest expired/no-session state with the /login door where resend lives). Post-signup copy now says the link "brings you straight back here, to this site, with your email confirmed". No real email sent; the contract is verified in code + live route (recheck §9). The production confirm-email + custom-SMTP items remain BLOCKING sitting hard-gate items, unchanged.

**F2-02 (the missing Help door) — BUILT.** `/help` on the webapp (support card: HereToHelp@thepreventiondesk.com + two-business-day honesty · account/access card with /login, /forgot-password, /signup + resend explanation · buying/refunds card with the 14-day rule + voucher carve-out pointer to /legal · FAQ doors · a slate-edged block keeping the Mental Health Corner — with 988 — clearly distinct from support help), `files/site/help.html` + `files/app/help.html` composed from house chrome with synced content. Redirects (307, deliberate — the canonical home may move at launch): /faq, /support, /contact → /help; /buy → /products (V-09); /plus → /products#plus (PD-4). Doors, not mentions: webapp footer mailto line links /help (prints on Corner pages too — support is not commerce); all 52 static footers + 12 app footers gained the Help door; `gen_certs.py` + `buy_gen.py` footer strings carry it (generator-level, survives regeneration); /officers gained a Help strip; /products terms box + departments box carry Help doors; /help in the sitemap.

**L4-S2-1 ("full 50-question bank per exam") — KILLED.** `files/site/games.html` + `files/app/demo.html` now read "the full question bank for your exam (150 questions on the Firefighter I and EMT desks, 50 on each inspector and Firefighter II desk)" — true for both bank sizes. Census: no webapp instance existed; phrase now 0 estate-wide.

**L5-F1 (Units Sweep record) — CORRECTED (dated notes, originals preserved)** in `hidden_files/Units and Language Sweep - 2026-10-19.md`, correction C-1…C-6: the "zero metric measures" headline is corrected (the census keyed on British "litres" and missed the "liter" family); **EX-4** register completed — 36 standards-stated oxygen L/min file-occurrences (EMT master ×7, emt.json ×7, both qotd-pool.js ×7 each, corpus ×2, emt.html, flashcards.html, diagdata.js, Lab flowmeter in lab-data.js + webapp/lib/lab-data.ts + gen_lab.py) — content STAYS (standards-stated); **EX-5** — ERG dual-unit "55 gallons / 208 liters" registered (practicals-data.js, app data.js, webapp practicals-data.ts, gen_practicals.py); **EX-6 FLAGGED for Eric** — the Lab blood-loss liters narrative is the weakest register claim; content NOT converted pending his call. Mirror enumerations completed (EX-1 in 5 customer files + 2 in the gitignored devdb; EX-2/EX-3 mirrors); stale citations corrected (pack pages don't exist — content lives in the baked emt/fi1/fi2/cfi.html; @page at site styles.css L354 + app styles.css:299 + webapp globals.css:1250, not L446; build_pack "Labelled bank" at L123, not L116; verify-packet text "73.4°F (23°C)"); the record's census counts marked not-reproducible with Lane 5's recount (kg 20 / °C 74 / mg 29 file-occurrences); Sport Grey = ×4 in the packet by `grep -oi` (merch tree total 8).

## 3. Records-truth cures

- **FE7-04** — `hidden_files/Sweep 2 Fix Pass - 2026-10-19.md` corrected (dated note): the Voucher Bundle is PUBLISHED in test mode as of Oct 19 (product 1448975; API `updated_at` 2026-10-19T19:19:15Z; variant slug 9bffae41-8388-4fcd-92a4-cbde335321db; checkout resolves 200; 29/29 destinations verified). The "stays draft because of the LS review" sentence is falsified and corrected in place.
- **FE7-01 (sitting-owned, wording cured here)** — `files/Launch Sitting Checklist.md` gained a dated STATE UPDATE: the Systems Bundle variant ($135, ruled $119) and Voucher Bundle variant ($259, ruled $229) are **CHARGEABLE NOW in test mode** at the stale prices, not shielded by draft/inactive status; the LS prices themselves were NOT touched (the sitting's LS pass owns the reprice at the flip).
- **V-S3-1** — `hidden_files/Preview Visual Fix Pass - 2026-10-19.md` corrected: the "FIREFIGHTER fits on one line" claim was method-blind (scrollWidth cannot detect the wrap under overflow:hidden); cure + method note recorded (see §4).
- **L4-05** — crew savings registered in the governing set: `files/Pricing Review - Team Consensus - 2026-10-17.md` now records 30.3% / 40.5% as decimal-exact consequences of the ruled crew prices ((495−345)/495, (990−589)/990), alongside 30.5 / 39.9 / 40.8 / 47.4. No printed percentage changed.

## 4. S3/S4 cures (code/copy)

- **V-S3-1** — track-button labels can never break mid-word: `.trackbtn b` ≤640px in all three stylesheets → `clamp(.58rem,2.6vw,.92rem)` + `white-space:nowrap` (FIREFIGHTER fits at 360px incl. fallback fonts).
- **V-S3-2** — decorative-vs-informative borders separated: `.game` + `.runmap-cell` borders → `#c9d2db`, done-cell fill → `#d8dee5`; header/funband text `#F4F2EC` → `#EEF1F4` (all three sheets); app bottomnav text → `#C9CDD4`.
- **V-S3-3** — 44px doors: `.crisis-num a` inline-flex/min-height 44px in all three sheets; new `.doorlink` class (inline-flex, 44px) in all three, applied to the webapp cert path label + both Lab doors, static cert path doors (via gen_certs, all six desks), app home "Answer today's →", app `.appbar.dl`.
- **V-S3-4** — wordmark small → 0.7rem (all three sheets).
- **F2-04** — webapp CFI pipeline note's join door → /signup (the static twin deliberately unchanged: the lane cleared /profile there).
- **F2-05** — home First-Due Samples door → /products#samples; `id="samples"` added on /products.
- **F2-06** — QOTD archive link moved below the JoinFreeBand on the homepage; JoinFreeBand added to the cert-page template before the PLUS card (every desk).
- **PD-4** — PLUS door added to the homepage door grid → /products#plus (plus the /plus redirect).
- **PD-6** — "Terms, plainly" box near the top of webapp /products, webapp /departments, and static departments.html (refunds, voucher carve-out, seat terms, Legal + Help doors).
- **L4-02 / FE7-05** — track cards: "keyed to NFPA 1001" → "keyed to NFPA 1010" ×3 surfaces. (The 1001 mentions in kit/ff1 + Practicals are the honest WA-packet layer statements and stay.)
- **L4-03** — one-pager completeness: webapp + static one-pager "What it costs" now also prints the Exam Room Kit $169, EMT Voucher Bundle $229, Sprint $149 (waitlist-only), and the owner prices ($69 guide→system; $39 FI-I→FI-II guide).
- **L4-04** — the invented crew-seat term ("12 months from activation" — no termDays exists anywhere in products/entitlements) DELETED from webapp /departments + /officers; replaced with the grounded statement (a seat is the member's own Exam System access from activation; no per-seat renewal clock) and the departments card retitled "From activation — no clock ticking".
- **L4-06** — "The big subscription apps run $15.99" → "Pocket Prep premium runs $15.99" ×3 surfaces (a named competitor, per Lane 4's correction of its own first read).
- **L4-07** — webapp citation block rescoped to "the code, the standard, or the guideline your own exam is written from" (static/app already correctly scoped).
- **L4-S3-1** — Exam 66 facts printed (verified Oct 19 via the ICC shop, GAP-01/02): fee $320 + 60 questions in 2 hours — webapp certs.ts ExamFacts + BookExam steps (the header comment's false "NO fee NO duration" house rule retired), gen_certs fi1 facts + steps mirrored; FAQ fee answer updated ×3 surfaces to name Exams 66 + 67 at $320 each.
- **L4-S3-2** — Exam 66 blueprint 18/48/17/17 printed: webapp certs.ts `blueprintNote` (allocation 9/24/9/8) rendered under "What the bank covers"; static fi1 "What it tests" card via gen_certs.
- **L4-S4-1** — the founder's first name out of member-facing DATA strings: "Eric's accuracy pass" → "the founder's accuracy pass", "Eric-approved" → "Desk-approved", etc. across gen_lab.py (3), gen_practicals.py (9), webapp/lib/lab-data.ts (13), skillsheet.ts (1), practicals-data.ts (5), files/site/lab-data.js (13), practicals-data.js (5), files/app/data.js (17), reviewed.ts event strings (3), gen_certs "in Eric's words" → "in the founder's words". LEFT deliberately: pure code comments (questions.ts, checkout.ts, reviewed.ts comments) and reviewed.ts `record:` fields (literal filenames containing "Eric") — neither is member-facing; changing record filenames would falsify provenance.
- **L4-S4-2/3/4** — certs.ts bank-size comment corrected (ff1 150, emt 150); qotdLabel interface comment corrected to the honest value ("NFPA CFI-I · NFPA 1031"); "carried from 2021" printed literally in the DELTA_BRIEF (webapp EditionTab, gen_certs panel, app demo panel) — EDITION_2024_NOTICE (Eric-verbatim) untouched.
- **F2-08** — /lab/[activity] soft-404 cured structurally: `generateStaticParams` enumerates exactly the Lab catalog (LAB_CARDS, built from the same slices findActivity searches) and the page-level `notFound()` fires before the Suspense boundary streams — the /cert/[slug] house pattern (Cache Components forbids `dynamicParams=false`; verified against the bundled Next docs + two build iterations).
- **V-10** — /profile loading state carries `<h1>👤 My Profile</h1>`.
- **FE6-03** — app pricing.html Refunds section gained the voucher carve-out ($104 non-refundable once revealed; remaining $125 under the standard rule); app footers gained a Privacy & Terms door → /legal.
- **FE6-04** — AnalyticsLoader stands down on Corner paths in code (usePathname + isCornerPath; mounted inside Suspense per Cache Components) — measurement inside the Corner cannot be switched on by configuration alone.
- **FE8-01** — sitemap.ts emits absolute URLs (ORIGIN https://thepreventiondesk.com).
- **FE8-02** — cert metaDescriptions: `metaDescription` field added; EMT/FF-I/FF-II get SERP-length descriptions; generateMetadata prefers it over the blurb.
- **F2-10** — absolute parked-domain hrefs eliminated: static departments links → in-tree pages (one-pager.html, driver-operator.html, cfi.html per the site QA gate), static index tutor door → profile.html, buy_gen.py/buy.html account CTA → root-relative `/signup?next=%2Fproducts` (FC-07's tested contract preserved; qa.py gained a narrow, commented host-route allowlist for /signup + /login — the static tree is baked into and served by the webapp host). Final census: zero absolute parked-domain hrefs on customer surfaces.
- **Sweep §5 item 12 batch** — L1-02 `.chip` min-height 44px · L1-03 `.labseg`/`.prac-mark`/`.prac-mode` 44px + inline-flex, `.labhot` 42→44px (3 sheets) · L1-04 safe-area spacers: site/app `.homectasp` → `calc(70px + env(safe-area-inset-bottom))` · L1-05 dead ≤560px certbar stack block REMOVED from webapp globals (the scroll-row is the single behavior) · L1-06 `.tutor-tag` → `var(--ember)` (≈8.2:1 on paper; was 4.38:1) · L1-07 `.xw input` font-size 13px → 16px (site/app; crossword CELLS unchanged — partial by design, see §5) · L1-08 readout ring caption → 0.72rem · L1-10 disabled-button opacity raised (.gbtn .45→.65, .btn .55→.7) · L2-04 JPR expanded at first use on home doors (webapp + static; app had no instance) · L2-05 ERG → "Emergency Response Guidebook (ERG)" ×3 home doors · L2-07 SCBA expanded on home Lab doors ×3 · L2-08 IFSAC expanded at first use (gen_certs ×2, BookExam ×2) · L2-09 "in drafting" → "in development" — 29 replacements estate-wide (the DO-1 app test literals updated to the new house wording; the honesty assertion itself unchanged; water-drafting technical content untouched) · L2-10 per-seat phrasing normalized to "$69.00 a seat" / "$58.90 a seat" estate-wide · L2-11 app home brand link gained title="Back to the Station" + aria-label.

## 5. Dispositions — no cure, with reasons

- **L1-07 (partial)** — crossword input font raised to 16px; the grid CELLS keep their size (a cell is a letter box, not a text field; enlarging cells breaks the puzzle geometry). 
- **L1-08 (remainder)** — the one caption Lane 1 measured was cured; the rest of the micro-type family stays on watch, not churned blind.
- **L1-11** — sub-360px widths: no action (below the supported floor; the 360px contract holds).
- **L2-03 / L2-06** — closed by relocation: the pack pages they concerned were moved out of the deployable tree in the Sweep #2 pass (to hidden_files/pack-review); nothing customer-facing remains to fix.
- **L3-03** — Eric-gated (Division/Lab naming territory); untouched.
- **L3-07 / L3-08 / L3-09 / L3-10, L5-05, L6-05, FE6-05** — observational or by-design per the audit's own text; no code/copy defect to cure.
- **FE6-06** — parity leave: the difference is documented behavior, not a defect.
- **FE8-03** — preview posture (noindex/Hobby/dev backend) is the fenced preview state, not a finding to cure in this pass.
- **Panel deposits PF2-1…PF2-9** — backlog items with owners per the audit; NOT built in this pass (except the Help door, which was finding F2-02 itself).

## 6. Verification (builder-side)

- Pipeline `build_all.py`: **BUILD OK** — corpus-freshness gate 550/550, site QA clean (after the in-tree link cure + the documented qa host-route allowlist), app tests **142/142** (DO-1 literals updated for L2-09), baked a11y guard passed, zips fresh. Run three times across the pass (post-cure, post-gen_certs path-door fix, post-addendum) — green each final run.
- Webapp: `npm run build` green (route table incl. /help + /auth/confirm), `npm run lint` clean (two unescaped-apostrophe errors from the L4-04 copy caught and fixed).
- Build iterations of note: the F2-08 cure took three forms — streamed notFound (original defect), hoisted page-level check (blocked by Cache Components prerender), generateStaticParams + page-level notFound (shipped; the /cert/[slug] pattern). AnalyticsLoader's usePathname required a Suspense mount in the root layout (Cache Components CLIENT_HOOK_DYNAMIC) — shipped.

## 7. Deployments

- dpl_9eZ5eUZzV4CBdNy4mcZxpWm26441 — the fix-pass build (299 files, 53-file delta), READY, alias promoted. Superseded same-day by:
- dpl_Hdb99GKcWid4mM8ps9rhjnW5NmYb — fix pass + Decisions Addendum (300 files, 18-file delta: NextPath + cert template, safeguarding line ×3 webapp pages, app pricing/profile/start-here rebake, vault re-encryption). Snapshot method per `hidden_files/Preview Deploy - Vercel - 2026-10-19.md` (splits re-derived + byte-verified; vault parts byte-join verified). The Visual lane's never-promoted dpl_2ZUUC… remains unpromoted.

## 8. Independent recheck (fresh lane, built none of it — live alias, Oct 19, 2026)

Full record: `hidden_files/fresh-eyes-2/FE2 Fix Pass - Independent Recheck - 2026-10-19.md`. Deployment identity confirmed two ways: content markers ("Next on your pathway" on /cert/cfi + the safeguarding line) and, by the builder afterward, the Vercel deployment read-back — dpl_Hdb99GKcWid4mM8ps9rhjnW5NmYb is READY and carries the alias.

**Verdict: 13/13 PASS, zero FAILs.**

| # | Check | Measured evidence (recheck's own numbers) |
|---|---|---|
| 1 | FE6-01 strip-nothing Corner census | Raw bytes of /profession/wellbeing (28,545 B), /help-now (31,729 B), /resources (36,139 B), /app/help-now.html (8,790 B): **0 hits** across all 9 commerce tokens. Control GET / = 75 hits — the method can see commerce where it exists. |
| 2 | V-01 certbar contrast | Served CSS recomputed: links #e9edf1 on ink **12.97:1**; label/tabs #a7b4c2 **7.23:1**; aria-current chip keeps its amber tint — not flattened. |
| 3 | F2-01 signup contract | emailRedirectTo = same-origin /auth/confirm at both call sites; /auth/confirm live 200 with honest confirmed/expired copy. |
| 4 | F2-02 Help | /help 200 with all five blocks; /faq /support /contact → 307 → /help; /buy → /products; /plus → /products#plus; footers of / and of a Corner page link /help. |
| 5 | F2-08 | /lab/definitely-bogus-activity = **404**; /lab/ladder = 200. |
| 6 | Copy truths live | Exam 66 fee/duration/blueprint on /cert/fi1; "keyed to NFPA 1010" on the homepage FF door, "NFPA 1001" = 0 there; "Terms, plainly" on /products; both source censuses (50-question phrase, 12-month seat claim) = 0. |
| 7 | Addendum A | Homepage FIRE INSPECTOR → /cert/cfi (unchanged); CFI's NextPath doors to /cert/fi1 + /cert/fi2 in-body; section present on /cert/ff1 (parity); static doorlinks + app Rung 9 doors verified in source. |
| 8 | Addendum B | Verbatim line present on live /legal, /start-here, /app/start-here.html, /app/profile.html + all static/app sources. (On /signup it renders with the client form — see observations.) |
| 9 | Addendum C | Kids doors/cards read in-preparation on every surface; nothing implies live kids' content. |
| 10 | Visual CSS (CSS-derived, no live browser in that lane) | --heat stops: white ratios **9.12 / 6.51 / 4.83 / 5.04**, all AA. Chrome at 390×844 ≈ header 168px + CTA 76px ≈ **244px (28.9%)** vs the audit baseline 293px (34.7%); scrolled-compact header ≈ 138px. Bottomnav flex rules, 44px door rules, trackbtn nowrap+clamp all present in served sheets. |
| 11 | Money spot re-verify | systems-bundle, emt-voucher-bundle, fi1-guide constructed checkout URLs each **302 → LS checkout cart** (test mode). No purchase. Stale $135/$259 noted as FE7-01-expected. |
| 12 | Sitemap + profile | 39 sitemap locs, all absolute thepreventiondesk.com; /profile initial HTML carries the H1. |
| 13 | Records sighted | All six record cures read in place (Units C-1…C-6 + EX-4/EX-6; FE7-04; FE6-01 charter correction; V-S3-1 method note; sitting-checklist FE7-01 chargeable-now; crew savings registered). |

**Recheck observations (not failures; recorded, no cure this pass):** (i) three strings render client-side only — the /signup safeguarding line (the page is a client form; its H1 renders the same way), /auth/confirm's state copy, and "carried from 2021" in the EditionTab's 2024-tab chunk. All three print on the rendered page; if the served-page standard is ever extended beyond the Corner census, they are the first candidates for SSR treatment. (ii) Deployment ID was content-marker-verified in that lane (its CLI surface lacked a deployment read); the builder's read-back above closes it.

## 9. Still open (explicit)

- **FE7-01** — LS test-mode prices Systems Bundle $135→$119, Voucher Bundle $259→$229: the sitting's LS pass owns the reprice at the flip; both are CHARGEABLE in test mode today (checklist now says so).
- **EX-6** — Lab blood-loss liters narrative: flagged for Eric in the Units record; content unchanged pending his call.
- **PF micro-batch ratification** (PF-1/2/3) — Eric's call, silence ≠ ratification.
- **PS-14** — the real-human findability test is still owed before the 100/100 call.
- **NVDA/VoiceOver human walk** — still owed.
- **Eric's accuracy gates** — Junior Firefighter safety copy (his pass), Lab Batch 4/5 micro-rulings, and the standing reserved gates are untouched by this pass.
