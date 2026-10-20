# Homepage Build — Results — 2026-10-18

**Spec:** `hidden_files/Homepage Organization Audit - 2026-10-18.md` §6 (canonical 17-step story + per-surface dispositions). Scope: the audit's 11 manager items only. Tree HEAD at start: `fb1e201`.

**Headline:** all three homepages now tell ONE story in the SAME order. The tutor has a real door at step 9 on static + app (webapp keeps its taste-early TutorQotd + TutorDemo at step 9). A named **Play & Practice** block doors the games, the Lab, flashcards, and calculators from every homepage — the Lab has its first named door on the static homepage. Static duplicates cut: buy links **16 → 8**, the repeated $320 card, the mid-page join band, and the second catalogue are gone. Codie's text and placement are byte-identical on all three surfaces (md5-verified before/after on each). Track-grid cert order NOT touched anywhere (Eric's reserved call). Corner untouched. No prices, facts, banks, or scoring changed; no new copy written — every moved/added block is existing approved copy (provenance noted per item).

---

## 1. Block-order census — BEFORE vs AFTER (render order, from the artifacts)

### Static — `files/site/index.html` (baked views censused: `views/{visitor,member,plus}/index.html`)

BEFORE (19 sections): hero · strip · QOTD · Today's Mission · Math+proof (Codie) · Built for the prevention side · welcome (mid-page) · Start where you are · Failing-is-expensive · Train like it's exam day · Two front doors · join band · Pathways · Profession · Practicals · Pick your track · Pricing · What members get · final CTA · Get the app · Ask the Desk (last).

AFTER (17 sections in source; 16 in the visitor bake — Mission is member-render only):

| Step | Block | Note |
|---|---|---|
| 1 | Hero | lede trimmed: the full professionals arc sentence moved to step 15 (one saying per page) |
| 2 | Trust strip + in-dev note | unchanged |
| — | Welcome line | moved here from mid-page (post-strip, all surfaces harmonized) |
| 3 | QOTD (taste, played) | unchanged |
| (member) | Today's Mission | member/PLUS render only — see §3 |
| 4 | Start where you are | moved up |
| 5 | **How it works** (NEW block, existing copy) | Desk Check definition from the cut block-9 card + the webapp's three steps, verbatim |
| 6 | The math, and the proof — up front | cost contrast ONCE + sample report + preview figure + Codie (unmoved inside it) |
| 7 | The two front doors + Pick your track (merged tail) | ONE catalogue — see §2 |
| 8 | **Play & Practice** | renamed from "Train like it's exam day" (the games page's own H1 + the nav label — existing phrases); Lab/Flashcards/Calculators doors added |
| 9 | **Ask the Desk** | moved from last block (19th) to here |
| 10 | Pathways (`#pathways`) | unchanged |
| 11 | The Profession | unchanged (Corner + officer door here, only here) |
| 12 | Practicals | unchanged |
| 13 | What members get | moved ahead of Pricing (was after) |
| 14 | Pricing, plainly | bundles/PLUS only — the Packets card (3rd printing of per-product prices) removed |
| 15 | Built for the prevention side (who-builds) | moved here; carries the hero's full-arc sentence |
| 16 | **Before you ask** (NEW compact FAQ) | see flag F2 |
| 17 | Join band (`#app`) | final CTA + Get-the-app cards + refund line merged into one section |

Chrome: the app-promo banner is demoted below the brand header in the DOM (brand first on every viewport; banner content unchanged — spec §6b manager mechanics call).

### Webapp — `webapp/app/page.tsx` (censused from source + the production build's prerendered `/` HTML)

BEFORE (14 sections + band): hero · strip · welcome · QOTD(+TutorQotd) · Start · Front doors · How it works · Tracks · Pathways · Profession · Built different · TutorDemo (13th) · Members · Pricing · Who builds · Codie · FAQ · CTA band.

AFTER: hero (Desk Check card kept) · strip · welcome · QOTD section (TutorQotd + JoinFreeBand + MissionSlot untouched) · Start where you are · **How it works → step 5** · **Math + proof → step 6 (NEW: cost-contrast card + sample report + preview figure ported verbatim from static/app; `.pvfig` styles ported to globals.css)** · **Catalogue (one section): front doors flowing into the track grid** (`id="tracks"` kept on the inner wrapper; CERT_ORDER untouched) · **Play & Practice → step 8 (NEW)** · **TutorDemo → step 9** (rendered H2 "Meet the tutor that reads your runs" confirmed in build output) · Pathways · Profession · **Practicals → step 12 (own section, from the Built-different feature)** · Built different (citation + Tab & Find pair only) · What members get · Pricing, plainly · Who builds this (M1) · Codie (**unmoved**) · FAQ · CTA band (`#app` kept).

### App — `files/app/index.html` (censused from source + baked `views/app/index.html`)

AFTER: hero (3 candidate cards only) · strip · Pathways (four tabs in words) · Math+proof (Codie unmoved) · Desk Check / streak / Mission cluster · **QOTD (risen from block ~10 to directly after the Mission cluster)** · The app — whole Desk (Play & Practice explainer) · **Ask the Desk (moved from last to directly after the explainer)** · Built for the prevention side · Practicals · Product line · What members get.

---

## 2. The 11 manager items — per item

1. **Canonical story adopted on all surfaces** — §1 censuses. Same order everywhere; per-surface renderings (app pathways high, webapp welcome post-strip) per §6c/6d dispositions.
2. **Play & Practice block + Lab/Flashcards doors (static + webapp)** — static: block renamed, three door cards added (Lab → `lab.html` — the Lab's first named door on this homepage; Flashcards → `flashcards.html`; Code Calculators → `calculators.html`), card copy quoted from each destination page's own text. Webapp: new step-8 block (features grid): Interactive Training Lab → `/lab` · Games → `/lab` (see flag F3) · Flashcards → `/library` · Code calculators → `/calculators` (moved out of Built different).
3. **Tutor to step 9** — static: section moved from position 19 to step 9. App: moved from last to just after the Play & Practice explainer. Webapp: TutorDemo moved to step 9 (its taste stays early inside the QOTD section, untouched).
4. **Sample report + preview figure ported to webapp** — verbatim (text, aria-label, figcaption) at step 6; the SVG converted to JSX (camelCase attributes; `&quot;` for the one quoted word so lint passes — rendered text identical). Static + app already carried it.
5. **Today's Mission out of the static visitor render** — bake-time scrub (see §3). Webapp MissionSlot already member-behaved; untouched.
6. **Crew card out of the app hero** — deleted from the hero row; the "For departments & training officers" card directly below the hero stays (officer path still 1 tap). The hero is the candidate's door again.
7. **Static welcome line to post-strip** — done (the tight section moved verbatim).
8. **Anchor unification** — winner: **`#crew`** (static products + app pricing already used it; webapp was the outlier). Changed: `webapp/app/products/page.tsx` (`id="crews"` → `id="crew"`) + 5 links (`layout.tsx` ×1, home ×1, `officers` ×2, `seat-assignment` ×1). Post-build census: `#crews` = 0 occurrences in the webapp; `/products#crew` renders on the homepage; `id="crew"` verified in both the webapp products source and the baked static products page.
9. **Webapp games door interim target = the Lab page** — implemented as specced (flag F3).
10. **Static FAQ compact block** — added at step 16 (four questions; see flag F2).
11. **Static app-promo banner yields first position** — implemented by DOM demotion below the header (all viewports; content unchanged).

**Static cuts (duplicates only):** "Failing is the expensive option" card CUT (its Desk Check definition sentences live on in step 5; the $320 argument now prints once, in step 6) · mid-page join band CUT (one close remains) · second catalogue CUT (FF-I/EMT cards removed from the track grid — the front doors carry them; the grid is the remaining desks, per §6a step 7) · Pricing's Packets card CUT (per-product prices print once, at the catalogue). Every unique claim/block is preserved exactly once. **Buy links: 16 → 8** (front doors 4 + one Guide door per remaining-desk card — flag F4).

## 3. Today's Mission — mechanism and tier behavior (proof)

`tier_scrub.scrub_home` (new; fail-closed both ways — markers must be present pre-scrub, absent post-scrub for the visitor tier) + `index.html` added to the bake loop's scrub list in `build_all.py` (both tooling copies updated and cmp-verified). The member surface's bytes no longer ship in the visitor view at all (the L3-01 discipline: display-hidden is not scrubbed). The homepage's inline mission script guards on the element's absence, so the removal is inert for visitors.

Baked proof: visitor `index.html` — Mission section ABSENT (16 sections; `id="homemission"` and the Mission heading both 0) · member + plus — PRESENT (17 sections). Webapp MissionSlot and the app's Mission card are member-state surfaces by construction and were not changed.

**Tutor door by tier:** the step-9 tutor blocks are doors (static → the account library; app → `tutor.html`; webapp → the live demo), rendered for all tiers as built — the tutor's own tiering (visitor taste / member / owner / PLUS) governs inside, unchanged.

## 4. Link integrity (after)

- Static baked homepages (visitor/member/plus): 49 internal hrefs each — **0 dead** (files + fragment anchors verified against the baked trees; `#tracks`, `#pathways`, `#app` all resolve; the new doors `lab.html` / `flashcards.html` / `calculators.html` resolve).
- App baked homepage: 28 internal hrefs — **0 dead**.
- Webapp homepage: every href resolves to a real route — `/lab`, `/library`, `/calculators`, `/products` (+ `#crew`, `#byob` ids verified in the products source), `/cert/[slug]` + `/practice/[cert]` dynamic routes, profession/officers/qotd-archive/signup — and the prerendered `/` HTML confirms `/lab`, `/library`, `/products#crew` in the shipped bytes.
- The audit's "no dead homepage links" state is preserved.

## 5. Verification

- **Pipeline `build_all.py`: BUILD OK** (run twice — the second bake carries the Mission scrub) — all suites green, F1/F3 guards pass, **baked a11y guard PASSED (166 pages · 148 aria-live regions, floor 132 held)**.
- **Battery at standing counts:** tei **106/106** · tutor **74/74** · voucher **22/22** · deletion **39/39** · runstate **89/89** (solo re-run; see note N2) · tierfix **38/38** · profile-library **76/76** · rank10 **60/60** · missdeck ALL GREEN · trustfix ALL GREEN · retention: substantive checks pass (its final widget-tsc step prints the pre-existing TS2591 VM quirk — verified identical at HEAD `83a8094` by the TDOC-2 lane; not a regression, untouched files).
- **Webapp:** `npm run build` ✓ compiled · `npm run lint` ✓ clean (one fix in-pass: the ported SVG's quoted "mayday," escaped as `&quot;` for JSX — rendered text identical).
- **Codie:** md5 of her card span identical before/after on static, app, and webapp. Her placement did not move on any surface.
- **Untouched, verified:** track-grid order (static grid content + webapp `CERT_ORDER`) · Corner link + Quiet Mode · T2/T1 · prices/facts/banks/scoring (the only price-bearing change is *repetition count*: identical figures, printed fewer times).

## 6. Flags (interpretations + spec friction, for the finder/manager)

- **F1 — Section count.** Static lands at 17 sections in source (16 visitor) against the spec's "~13" net line. The spec's own disposition table retains or adds more than its net line counts (How-it-works and FAQ are mandated *additions*; welcome and Mission are retained). Every duplicate the spec named is gone and the buy-link target is hit exactly; the residual delta is retained substance, per Eric's "a lot of info" charge and dissent §8.2.
- **F2 — FAQ answers' source.** The spec asked for the compact block from `faq.html`'s copy — but static `faq.html` carries only one of the four questions (real exam questions; its answer is used verbatim). `faq.html` has no free/refund/expiry Q&A anywhere (grepped: zero hits). The other three answers are the webapp homepage's approved FAQ text for the same four questions — existing approved copy, no new answers written.
- **F3 — Webapp games door.** Per the spec's interim ruling, both the Lab card and the Games card land on `/lab`; door labels name the Lab (the true destination). The webapp still has no games route — building one is the separate queue decision in §7 item 9, not improvised here.
- **F4 — Remaining-desk buy doors.** To reach the specced ~8 buy links without removing any desk from the catalogue, each remaining-desk grid card keeps ONE buy door (the Guide); those desks' System doors live on their desk pages and the Products page (verified present). FF-I/EMT keep both doors in the front doors. If the manager prefers both doors per grid card, the count becomes 12 — the de-duplication (the actual defect) is unaffected either way.
- **N1 — Headline provenance.** The Play & Practice headline is not new copy: it is the primary-nav label on the static site and the games page's own H1 (`Play & Practice`), and the webapp block uses the same words. No Eric gate needed under §7 item 2.
- **N2 — Sequencing note (self-reported).** The first battery loop overlapped my `npm run build`; runstate's dev-server boot collided (54/2). Re-run solo and sequential: **89/89**. No code implication — the standing no-concurrent-builds rule was the fix.
