# Fix Loop C — New Material Findings — 2026-10-17

**Scope:** every H/M item from the New Material Review synthesis assigned to Fix Loop C, plus Eric's clickable-cards ruling (Oct 17, ~9:50 PM) and the two Preview P1 bake fixes. Fix Loops A + B were already in the tree (uncommitted). **Nothing in this loop is committed** — the whole stack (A + B + C) awaits the Coordinator's commit call.

**Proof, one sequential pass, all green:**
- `build_all.py` → **BUILD OK** on the first run after all edits: qa.py guards pass, app tests pass inside the pipeline, baked a11y guard passes (**aria-live regions: 142**, floor 132 — unchanged), F1/F3 security guards pass, ZIPs fresh.
- App tests direct run: **94 passed, 0 failed** (90 Fix Loop B baseline + 4 new Fix Loop C fixtures).
- Webapp: `npm run build` green, `npm run lint` clean.
- Censuses on the baked views (visitor/member/plus): closed-program CFI specs ("100 questions" / "4 hours") on home surfaces (index + products) = **0 in all three views**; "you need the whole stack" = 0; "You save: $-" = 0 across all views + all sources; the unverified EMT universal ("station by station, before the Registry will seat you") = 0.
- Dark contrast recomputed (WCAG formula): dark `.cb-tab` **1.10:1 → 8.75:1** (#B7BCC2 on #1B1E22); dark HazMat tints — Awareness **5.07:1**, Operations **6.72:1** (identical to the Accessibility lane's computed values for the webapp set — the port is faithful); light `.cb-tab` (slate #5A6570 on white) 5.95:1.
- Link/fragment crawl: qa.py's checker passed inside the pipeline (0 broken), including the new `#bundles` / `#packets` fragment targets.
- Tooling re-synced to `hidden_files/build-tooling/` with cmp verification: `gen_certs.py`, `buy_gen.py`, `build_pack.py`, `qa.py` — all cmp OK.

---

## Accuracy trio (the audit blockers)

**H1 — Home "Pick your track" CFI card rebuilt from cfi.html's two-shelf language. FIXED.**
`files/site/index.html` + `files/site/products.html` track cards now lead with the current CFI (NFPA 1030): 72 questions · 3 hours · open book · exam fee $499 · 17-activity practicum (4 administration · 2 legal · 8 field inspection · 3 plan review) · references NFPA 1 (2024) · 13 · 25 · 72 · 101 + IFSTA 9th ed. · blueprint Admin 24% / Legal 5% / Field Inspection 55% / Plans Review 16% — then "CFI (1030) prep is in build" with the Desk List join, then the second shelf labeled **CFI-I, pipeline & retesters only** (closed to new applications June 30, 2026) carrying the CFI-I Guide/System buy buttons under CFI-I names. The closed program's specs no longer appear on any home surface (census above). Boundary held deliberately: `webapp/components/BookExam.tsx`'s "100 questions in 4 hours" is the *labeled CFI-I pipeline shelf* on the cert page (cross-verified accurate as labeled) and `lib/products.ts`' "100 questions of timed, scored practice" is 50+50 across two Systems — both stay.
*Adjacent correction, made and flagged:* the FI-I track cards printed "60 questions · 2 hours" — Exam 66's **duration is unverified** in the register ("never print fee or duration"). Removed "· 2 hours" from the index.html FI-I card (products.html's card never carried it). Standing no-print law; the edit sits inside the H1 work area.

**H2 — Pathway "whole stack" copy corrected on static. FIXED.**
index.html + products.html pathway cards (regenerated identically in all three baked views) now read: "Most career academies build the same recruit stack — FF-I with HazMat Awareness and Operations alongside it, FF-II next, and EMT on the same pathway in most departments. Requirements vary by department and state; this is the stack that prepares you for all of them." — the webapp's defensible framing, mirrored.

**H3 — HazMat Awareness Practicals corrected to the verified record. FIXED.**
`files/site/hazmat-awareness.html` no longer claims Awareness evaluation is decision-only with the performed skills "one rung up." It now states Awareness has a small, complete practical of its own: in Washington's SFMO model, two stations covering both published skill sheets — HMA 1 (recognition, identification, and notification) and HMA 2 (initiating protective actions) — performed and evaluator-checked, with the state-variance line. The webapp Awareness page carries the same correction.

## Accuracy-adjacent (H18 / H19 / H25)

**H18 — Practicals sections carry the verified numbers, WA-labeled. FIXED.**
- FF-I (gen_certs + webapp): ≥4 stations, 59-sheet bank, SFMO form 3000-420-076, 7 mandatory + 5 random = 12 scored sheets, per-step Pass/Fail + Stop Safety fields, live fire.
- FF-II: 4 stations, 19-sheet bank, form 3000-420-077, 2 mandatory + 5 random = 7 scored sheets, same grading fields, live fire.
- HazMat Operations (static + webapp): 3 stations, 5–7 scored sheets drawn from the 12-sheet bank HMO 1–12 (scenario / analysis / operations categories), per-step Pass/Fail + Stop Safety fields.
- HazMat Awareness: 2 stations, both sheets (HMA 1 + HMA 2) — see H3.

**H19 — EMT misconception line. FIXED.**
Static (gen_certs EMT Practicals) + webapp now state: there is no single national EMT skills exam; skills are verified inside the state-approved program; the Registry's 2026 update retired the remaining national psychomotor exams at the AEMT and Paramedic levels, and the EMT level had already moved to program verification. The webapp's unverified universal ("skills sign-off happens inside your EMT course, station by station, before the Registry will seat you") is removed (census 0).

**H25 — "Skill Sheets hub" wording becomes the honest frame. FIXED.**
Static Awareness card: "building Skill Sheets for the hands-on credentials: station frameworks…" (no implied destination). Static Operations "How the Desk will help": "plus Skill Sheets for the performed half (in development below)". No surface now implies a hub page exists before PR-1 builds it.

## Design / code

**H4 — Dark tints ported to static. FIXED.** `files/site/styles.css` dark block gains `--c-hazaw:#9A7FD4; --c-hazop:#7AB35E` (the webapp's passing set) + `.certbar .cb-tab{color:#B7BCC2}`. Contrast evidence above (1.10:1 → 8.75:1; HazMat tints 5.07 / 6.72:1). Redefining the vars on dark also corrects the HazMat certbar underlines and card accents in dark mode. Scope held to the assignment: the light-mode HazMat border/status/badge trio was not in H4 and was not touched.

**H10 — `.cb-tab` pill → webapp plain-label treatment on static. FIXED.** Border/padding/radius dropped; the label is now `font-weight:700; letter-spacing:1px; uppercase; color:var(--slate); .72rem` — pixel-matched to `webapp/app/globals.css`. Lane 1 D4's companion one-liner came with it: `.certbar .cb-group + .cb-group{margin-left:10px}`.

**H13 — Mobile certbar column layout. FIXED (static + webapp).** At ≤560px the certbar becomes `flex-direction:column; align-items:flex-start` with groups wrapping inside their own row (no word cloud); group margin resets in column mode. Certbar links keep the 44px touch target up to ≤640px (was ≤480px). App has no certbar — n/a there.

**H8 — App stylesheet stale fork. FIXED.** `files/app/styles.css` gains the missing block: `--c-hazaw/--c-hazop` (light + the dark tints), `.card.acc-hazaw/.acc-hazop` accent rules, `.certbar .cb-group/.cb-tab` parity rules, and real treatments for `.hazmat-rung` / `.hazmat-listing` (accent left border — Awareness tint, Operations tint on the second rung — plus the status pill). The classes the app markup already used now render styled. App-test fixture added ("ladder carries the HazMat rungs" + styles verified via the pricing fixtures).

**H14 — Pathway accent/order parity. FIXED.** Rule applied everywhere: **a pathway card's accent is its destination rung** — Firefighter pathway → `acc-ff2`, Inspector pathway → `acc-cfi` — on static index/products, webapp home + products, and the app home pathway cards. Products `#ladder` (static) and the app pricing ladder both gain the HazMat rungs immediately after Firefighter I and are renumbered 1–8 (FF-I 1 · HazAw 2 · HazOp 3 · EMT 4 · FF-II 5 · FI-I 6 · FI-II 7 · CFI 8), HazMat rungs badged IN DEVELOPMENT with no prices.

**H15 — Webapp Practicals h2-inside-h2. FIXED.** The join-band inner headings are now `h3` inside cards (see H17); no heading nests inside another anywhere in `Practicals.tsx`.

**H16 — Emoji prefixes on new baked headings get aria-hidden spans. FIXED.** gen_certs Practicals headings (🧰 ×3 variants) and Next-on-your-pathway headings (🧑‍🚒/🚑/🔰, wrapped programmatically in `nextpath_html`), static home/products pathway headings (🗺️/🧑‍🚒/🔰), both static HazMat pages (h1 + 🗓️/🧰/🚧/🧑‍🚒), app home pathway h3s (🚒/🔍), webapp home + products pathway h3s (🚒/🔍). Pre-existing chrome headings (🗓️ Book your exam, ❓ QOTD) predate the "new baked headings" scope and were left as-is. qa.py's `🧰 Practicals` literal guard was updated to the equivalent split check (`🧰` present + `Practicals —` present) — same strength, documented here and re-synced.

**Preview P1s — bake fixes. FIXED.**
- Service worker: `files/app/app.js` now computes `window.PD_BASE` from its own script URL ("assets/" in the hosted layout, "" in the flat bake) and registers `PD_BASE + "sw.js"` instead of the page-relative `"sw.js"` that 404s from the hosted root entry. `files/app/profile.html`'s inline registration uses the same base. (In the flat bake the value is "" — behavior unchanged; app tests assert both.)
- Today's Mission: the app home's inline mission builder now prefixes its JS-built hrefs with `PD_BASE` (`B+"demo.html"`), so the drill/due/sim segments resolve in the hosted root context. The site home's mission (retention.js) builds site-relative hrefs inside the flat site tree and needed no change.

## Conversion / funnel

**H5 + PR3-1 + PR3-2 — BYOB honesty flags on all three pickers. FIXED.**
- Exact bundle matches flagged (n=2 only): the two FI Guides → "those two Guides are the Guides Bundle — $82 there beats this $119 flat price, and the $118 singles total too"; the two FI Systems → Systems Bundle $119 tie flag. Same flags in the static picker (message line), the app picker (`byobNote`), and the webapp `ByobPicker` (`defaultMessage`).
- Guide-only baskets priced above singles flagged: any all-Guide basket with negative save (in practice the non-FI 2-guide pair, $119 vs $118) renders "Honest math: … the singles total ($118) beats the $119 flat price — buy these as singles, or take the Guides Bundle door."
- Negative "You save" never renders: static picker clamps the displayed save to $0 with the flag visible; app math line clamps via `q.save < 0 ? 0 : q.save`; webapp figures use `Math.max(0, list - flat)`. Buy stays enabled in all three — the honesty flag is the condition, per the ruling. `byobCalc`/`byobQuote` themselves are byte-unchanged (qa anchors + app anchor tests untouched and passing — the app fixture asserts `byobQuote([59,59]).save === -1` so the display-layer honesty can't silently regress). The qa-required verbatim Career Track note string is intact (pipeline green).

**H6 + PR3-3 + PR3-4 — PLUS presentation. FIXED.** The step-2 hero is the **3-month term everywhere**: webapp home swapped `plus-1yr` → `plus-3mo` (tier price now "$39 / 3 months", with "One exam cycle — $39 · longer terms 6 months $65 / 1 year $89" and the fast-lane line in the tier); webapp /products PLUS lede names the 3-month as the starter term; static products PLUS card and static home PLUS card already led with $39/3-month and gained the fast-lane line; app pricing PLUS section leads with the 3-month term and gained the line. **Fast-lane line (canonical, all PLUS pitches):** "Exam in the next few weeks? Skip PLUS — go straight to the System or Track for your desk."

**PR3-5 — All-Access snapshot wording. FIXED.** Webapp `lib/products.ts` includes line "Every packet on the Desk — the whole catalog in one purchase" → **"All 12 packets on the shelf at purchase — 6 Study Guides + 6 Exam Systems."** Static products card and app `data.js` All-Access note now both lead "All 12 packets in the catalog today — all six desks…".

**PR3-6 — Ladder-total disclosure at the FI-I Guide exit. FIXED, three surfaces.** The §7-R3 sentence — "$236 all-in staged, or $187 today on the Track — committing saves $49" — now sits at: the FI-I Guide buy page (buy_gen blurb append), the webapp FI-I Guide product card (`deliveryNote`, rendered by ProductCard), and the static products FI-I Full Ladder card.

**PR3-8 — Kit copy fixes. FIXED.** FI-II Kit surfaces gain the pricing-consensus framing **"Exam booked? Kit. Still climbing? Track."** + the PLUS-member Track price **$168.30** shown at the Kit buy point: static gen_certs KITCARDS fi2 card, static products FI-II Kit card, static kit-fi2.html hero, buy_gen fi2 kit blurb, webapp products-page kit card note, webapp /kit/fi2 page, webapp products.ts kit blurb, app data.js FI-II kit note. FF-I Kit cards keep their existing (already compliant) deeper/wider cross-frames to All-Access; the $168.30 Track line is inspector-ladder-specific and was not pasted onto the FF-I Kit.

**H9 — Practicals CTAs are state-aware. FIXED.**
- Static: two CSS utilities added (`.state-join` / `.state-member`, driven by the house `body.tier-*` classes). Every gen_certs Practicals card and both HazMat pages' Practicals + in-development cards now show visitors the Desk List join (→ profile.html) and members/PLUS the member framing ("Skill Sheets open in your library first — you're already on the list").
- Webapp: new client component `components/PracticalsCta.tsx` (FooterJoinLink pattern — renders nothing until auth is known, never flashes). Skills + practicum cards use it; the FI-I/FI-II "none" variant gains a CTA for the first time (free sample at `/practice/{cert}` + the state-aware Desk List/member line).

**H12 — Webapp HazMat pages gain pathway-next + cross-links. FIXED.** Both pages now close with a "Next on your pathway" section mirroring the static pages (Awareness → Operations + FF-I/EMT stack links; Operations → FF-I/FF-II + the Awareness rung it builds on), cross-linked both ways.

**H17 — Webapp Practicals card grammar. FIXED.** Skills + practicum cards now use `.card` + IN DEVELOPMENT badge + `h3` — the static grammar; no `join-band` remains in `Practicals.tsx`. The ICC "none" variant gains its card (Spot the Violation as job-skills practice, named without a game link — no webapp game surface exists — plus the sample CTA). Section headings aligned to static: "Practicals — the hands-on half" · "Practicals — the 17-activity practicum" · "Practicals — read this first". The two webapp HazMat in-development blocks were converted from `join-band` to the same card grammar for cross-surface parity.

**H20 — ONE canonical Desk List destination. FIXED.** Census result: **profile.html** (the footer + majority + the bake's signup surface; webapp analog `/signup`). All Desk List joins in gen_certs (CFI_BANNER, PATHFIT cfi, PRACTICALS ×6) and both HazMat pages now point to profile.html; the two static home "Become a member — free" buttons unified to profile.html as well. Post-bake census: `cfi.html` carries 5 Desk List joins → profile.html, 0 → members.html. members.html remains a page (nav "Members" links untouched); buy pages and the sample player already used profile.html.

**H21 — Pathway/next blocks name the next STEP. FIXED.** gen_certs NEXTPATH (all six desks), webapp PathwayNext (all six), and the pathway cards on static home/products + webapp home/products now name the next rung with its entry price/sample: free sample on every live rung · Guide $59 · System $99; the FI-I moment names **"your FI-II Guide is $39 at your owner price"** (+ the $69 guide-owner System upgrade); "start with one packet" reassurance sits beside the full-stack presentations. HazMat pathway blocks carry the step framing without prices (the HazMat no-price guard is absolute — see H22 note).

**H22 — HazMat expectation lines. FIXED.** Both static HazMat pages and both webapp HazMat pages now state what joining gets them (launch notice the day the desk opens, first access when banks ship, free Question of the Day from the live desks meanwhile) and the build order (Awareness first, then Operations; Operations page: "the Awareness desk opens first; this desk follows"). The Operations page also gains the QOTD consolation line it lacked (Lane 4 D5). The ERG drill itself stays post-launch — not built, per scope. No dates promised, no prices (guard-verified: both static HazMat files still contain zero `$`).

**H23 — Home framing. FIXED (index.html).** `<title>` + `og:title` → "Exam Prep for Firefighters, EMTs & Fire Inspectors — The Prevention Desk"; hero lede widened to "Original exam prep for firefighters, EMTs, and fire inspectors — ICC and NFPA programs…". The meta description already named all three audiences. **Residual, flagged not fixed:** the shared footer line "Exam prep for fire inspectors and prevention professionals" appears on every site page — changing the footer string sitewide was outside H23's home-framing scope; recommend a one-line follow-up pass if the Coordinator wants it.

## Accessibility

**H7 — Four-tab grouping gets real semantics on all surfaces. FIXED.** Every certbar group is now `<span class="cb-group" role="group" aria-label="Firefighter|Fire Inspector|EMT|HazMat">` with the visual `.cb-tab` label `aria-hidden="true"` (the group label carries the name; the pill text is decoration). **EMT is its own labeled group** (tab "EMT", link "NREMT / EMT") — it no longer sits as a bare link that visually/semantically attaches to Fire Inspector. Applied to: all 40 static site files (scripted, byte-identical result — one certbar md5 across the tree), the gen_certs / buy_gen / build_pack constants (regeneration-proof), the webapp header certbar AND footer groups in `layout.tsx`. Explicitly **no** tab/tablist roles — `role="group"` + `aria-label` per the Accessibility lane. qa.py's tab-marker guard updated to the new markup shape and re-synced.
*Note:* `gen_flashcards.py` / `gen_studyplan.py` copy their chrome slices from profile.html at build time, so they inherited the new certbar automatically (pipeline green confirms).

## Sitemaps (M8)

**FIXED.** Static `sitemap.xml`: + calculators.html, kit-ff1.html, kit-fi2.html, one-pager.html (28 → 32 URLs). Webapp `app/sitemap.ts`: + /one-pager, /kit/ff1, /kit/fi2 (/legal already present from Fix Loop A — verified in the built sitemap output).

## Eric's clickable-cards ruling (Oct 17, ~9:50 PM)

**FIXED.** Every reference card is now a tappable door under the linkcard affordance law (only `a.card` / `.card.linkcard` lift):
- **App pricing:** Start Here → `demo.html` · Shelf 1 (Free samples) → `demo.html` · Shelf 2 (Members' Starters) → `library.html` · Shelf 3 (Training Packets) → `#packets` (id added to the section) · Shelf 4 (Bundles & Upgrades) → `#bundles` (id added).
- **Static products:** Shelf 1 → `sample-pack.html` (inner link removed, text kept) · Shelf 2 → `members.html` · Shelf 3 → `#tracks` (existing id) · Shelf 4 → `#bundles` (id added to the Bundles & upgrade deals section). The static Start Here card **stays static**: it is a process card carrying its own one-pager link and has no link-like styling — the ruling's informational exception.
- **Webapp products:** no shelf/reference card grid exists (the four shelves are a prose lede; the pathway cards carry multiple inline destination links and cannot honestly become single links) — **no change made there**, recorded here as the reasoned application of the ruling rather than an omission.
- App-test fixture asserts all five app targets + both new fragment ids.

## Test fixtures added

`files/app/tests/run-tests.mjs` (+4, suite now 94): BYOB honesty flags + negative-save suppression (incl. the `byobQuote([59,59]).save === -1` data-layer anchor), clickable shelf cards + fragment ids, ladder HazMat rungs 1–8, PD_BASE service-worker + Today's Mission hrefs. Vault v2 interplay was already covered by Fix Loop B's 12 fixtures — verified present, not duplicated.

## qa.py guard changes (documented, same-strength)

1. `_TAB_MARKERS` updated to the H7 markup (`cb-tab" aria-hidden="true">…`) — the guard still requires all four tabs in order inside the certbar.
2. The `🧰 Practicals` literal check (HazMat pages + six cert pages) split into `🧰` present + `Practicals —` present — H16's aria-hidden span breaks the old literal; the split check is equivalent in strength.

## Decisions taken inside the loop (Coordinator latitude, recorded)

1. **Canonical join destination = profile.html** (H20): footer + majority of surfaces + the bake's auth surface; webapp analog is /signup, which the webapp already used consistently.
2. **Pathway accent = destination rung** (H14): Lane 1 D7's first option; applied uniformly so "one accent per cert" reads as "the accent of where the pathway takes you."
3. **BYOB flag precedence:** exact bundle match (n=2) → guide-only-over-singles → Career Track four → existing 3/6 upsells. Flags are display-layer only; pricing math functions untouched.
4. **H11 left alone:** the webapp ladder sentence "each rung is the prerequisite foundation for the next" — a correction exists on file, but the Coordinator did not fold H11 into Fix Loop C; the sentence stands (only its card's accent class changed under H14).

## Observed — NOT fixed (named plainly)

1. **Stale roadmap cards** (static products + app pricing): "Firefighter II · Company Officer · HazMat · ARFF — sequenced after EMT and Firefighter I" lists live desks as future (Lane 6 G-9). No H item covers it; left untouched, flagged for a copy pass.
2. **Footer framing residual** (see H23): "Exam prep for fire inspectors and prevention professionals" in every page footer — outside the home-framing scope.
3. **Lane 2 D6** (aria-current on the certbar's current-cert link) and **Lane 2 D4** (CFI page heading skip) — accessibility nits with no H item in this loop; not touched.
4. **Lane 3 D6 quantifiers** on the Awareness page ("every firefighter pathway requires it") — H27 territory (post-launch SME), explicitly out of scope.
5. **Out of scope per assignment, untouched:** H24 (hub spec), PR3-7 (cheapest-door routing — stays backlog), H27, M9 (app Practicals), M11 (design tokens), HazMat products, skill sheets.

## What did not land

**Nothing assigned failed to land.** Every Fix Loop C item is fixed and evidenced above. The two judgment calls a reviewer should double-check: (a) the webapp products page has no shelf-card grid, so the clickable-cards ruling has no surface to act on there; (b) the FI-I "2 hours" removal is an adjacent accuracy correction made under the standing no-print law, not an assigned item.
