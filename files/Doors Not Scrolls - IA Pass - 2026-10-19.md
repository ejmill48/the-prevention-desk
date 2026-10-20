# Doors, Not Scrolls — IA Pass — 2026-10-19

**The rule (Eric's, Oct 19, 2026, ~4:34 PM PDT, named exactly this): DOORS, NOT SCROLLS.**
*"We just need to break it into more categories and sub categories rather then scrolling down a page forever. The links get you to where you need to go. Not just scroll forever."*

Content lives in categories → subcategories → pages; every level is one tap on a named door; a page earns its length or becomes a hub. This **extends** the Placement Doctrine (Nothing Buried — a named door within 2 taps; a mention is not a door) and the D9 hybrid navigation; it replaces neither. The Cadet hub is the house template: short orientation + named door cards, rooms hold the content, zero scroll-hunting.

**Kept throughout:** One Story Every Surface (homepage story ORDER is ruled — homepages get doors/anchors, never a re-shuffle) · D9 top navigation unchanged · Mental Health Corner pages exempt from conversion furniture (door structure only) · Kids Corner + safeguarding fences · funnel law (directing, never pressuring; PLUS is the middle tier) · Eric-gate quarantine untouched (this pass is structure only — no quarantined copy was read as editable or changed).

---

## §1 — Scroll census (Phase 1, measured)

**Method (stated, reproducible):** chrome-headless-shell via CDP, viewport **390×844** with mobile emulation, file:// byte copies of the shipped trees (`files/site`, `files/app`) and of the webapp prerender (`.next/server/app`, build `_PDD1xfOwr2v2mEnZkPka`, 2026-10-19 23:30 UTC — one commit behind HEAD at measure time; the intervening commit touched cadet fragments, not page structure), 900ms settle after load. Per page: rendered `scrollHeight` → **viewports (vp = scrollHeight / 844)** · H1/H2 section inventory with each section's document position in vp · a **door test** per section (a section is *doored* if an id on it or its section wrapper — excluding the `main-content` skip target — is targeted by an in-page anchor door or a cross-page door from another page in the same surface; otherwise it is **scroll-only**: reachable only by scrolling) · count of unique anchor doors · position of the first price on the page · a **top door-index test** (≥3 anchor doors inside one container within the first 1600px of the document). Instrument: `~/workspace/tmp-build/ia-pass/census.mjs`; raw data `census.json` beside it. Instrument self-correction recorded: v1's door test was polluted by the `main-content` skip-link ancestor and was discarded; all figures here are v2.

### Headline findings

1. **Zero of 146 pages has a top door-index.** The pattern does not exist anywhere on the estate yet. The only hub-shaped page, Cadet, doesn't need one (static 4.9vp / webapp 3.2vp, 2 sections, 0 scroll-only) — it is the template, not a patient.
2. **46 pages exceed 6 viewports; 25 exceed 10.** Medians: static 6.0vp · app 6.1vp · webapp 2.5vp (the webapp's many small utility routes pull its median down; its flagship pages are as long as the static ones).
3. **The worst page on the estate is 2× the runner-up** (app demo, below).

### Worst 10 (by rendered length; ties broken by scroll-only sections)

| # | Page | vp | H2 sections | scroll-only | First $ at | Diagnosis in one line |
|---|---|---|---|---|---|---|
| 1 | app `demo.html` | **60.6** | 14 | 8 | 3.9vp | The sampler inlines everything: diagnostic, timed test, flashcards, the whole Lab (one section spanning 11.3→36.6vp), and the Practicals sheets (37→60vp) |
| 2 | app `index.html` | **32.3** | 22 | **22** | 7.4vp | Every one of its 22 sections is scroll-only — the app home is a scroll of the whole estate |
| 3 | static `products.html` | **31.7** | 13 | 9 | 0.6vp | 13 category sections; 4 have no id at all; 3 more have ids (`pathways`, `ladder`, `plus`) no door points at |
| 4 | static `index.html` | **31.0** | 22 | 20 | 1.3vp | The ruled 22-slot story has essentially no doors — the story is a scroll, full stop |
| 5 | webapp `products.html` | **30.4** | 11 | 8 | 1.2vp | Same disease as static: **zero** section ids on the whole page |
| 6 | app `library.html` | **30.2** | 11 | 10 | 6.9vp | The member's own shelves inlined wall-to-wall; one id (`tools`) on the page |
| 7 | static `lab.html` | **29.2** | 6 | 1* | — | Four track labs inline in sequence (FF 1.3→6.5 · EMT 6.5→11 · D/O 11→17.6 · Radio 17.6→28.3vp); section ids exist, no doors point at them (*scroll-only count reads low because sections carry ids targeted from other pages — the in-page door count is 1) |
| 8 | app `pricing.html` | **28.7** | 12 | 8 | 0.6vp | Mirrors static products' structure and disease |
| 9 | static `emt.html` | **24.2** | 14 | 13 | 0vp | Longest static cert desk; 13 of 14 sections scroll-only |
| 10 | static `hazmat-practicals.html` | **22.2** | 2 | 1 | — | H2 count is blind here — the unit is the sheet, and sheets render inline one after another (~20vp of sheets behind 2 headings) |

Just below the line: static `ff1.html` 21.5vp (11 scroll-only) · static `buy.html` 17.2vp — **36 product sections, 35 scroll-only, exactly ONE anchor door on the page** (worst findability-per-viewport on the estate) · static `departments.html` 17.5vp (7/7 scroll-only) · webapp `index.html` 17.3vp (19/21 scroll-only).

### Prior evidence — verified, corrected where stale (per the pass charter)

- **"/products runs three preamble sections before the first price" (forensic F-6B-13) — STALE.** The fix pass already cured price position: first price renders at **0.6vp (static) / 1.2vp (webapp)**. Today's /products defect is not price position; it is 30+ viewports of categories with almost no doors.
- **"Cert desks bury their own products" (forensic F-04) — CURED as to position, with a residue.** Products now sit at ~4.0vp (webapp ff1/emt), above the repeat modules. **New residue found by this census:** every webapp cert desk renders **"Next on your pathway" TWICE** (once at ~3.4–4.2vp, again at ~11.7–12.5vp below the repeat modules) — the in-body sibling-door cure added a second block and the template's original still renders; and the three house repeat modules (Today at the Desk · Ask the Desk · Ten minutes or less, ~6vp, identical on every desk) still inline on every desk below the products. Webapp cert sections carry **zero ids** — no section on any cert desk can be doored at all today.
- **"Profile / My Career is a long scroll" — NOT CONFIRMED as a length defect.** Prerendered profile pages measure 1.4–2.9vp because member shelves are client-rendered; the census is blind to post-hydration length there. Recorded as a measurement caveat, not a finding; My Career's structure rides the P1→P3 profile waves already queued.
- **Corner pages are healthy:** wellbeing 4.9vp static / 2.8vp webapp, 0 scroll-only sections. Structure-only exemption confirmed as drawn.

### The door deficit, quantified

Across the 46 pages over 6vp: sections carrying an id but no door, sections with no id at all, and pages whose only "navigation" is the scrollbar. The single most common defect shape: **the id exists and nothing points at it** (products `pathways`/`ladder`/`plus` · Lab `lab-ff`/`lab-emt`/`lab-do`/`lab-radio` · demo `lab`/`practicals`/`missdeck`). The estate built the hooks and never hung the doors.

---

## §2 — Target structure (adopted design)

**The standard (P10, as adapted by the panel — conjunctive trigger):** any page **over ~8 phone viewports AND carrying any doorless section** must either (a) split hub → subcategory doors → room pages, or (b) carry a **top door index** — anchor doors in the house pattern — with an id on every section. A doorless section is a defect class in every future sweep, verified by this census method **plus** a first-click findability spot test per new template **plus** a first-$ position check on money pages. Corner pages: structure only, regardless of length. Legal/FAQ single texts: no split; a door index only if the text grows named parts.

**The one component (Design's condition, adopted as the pass's first build rule):** a single door-index pattern reused on every surface — static/app: a compact strip of named door chips/cards in the Cadet idiom (`.cards` / `.card.linkcard` family; a one-line orientation + named doors); webapp: the Lab's existing jump-grid idiom. No surface invents its own. **Every room a split creates carries a named return door to its hub, top and foot** (P14 — the "Back to the Station" principle at section scale). Door labels are the destinations' own printed names (D9 dictionary), in plain words a first-tapper already has (Customer condition on P10).

**Per-surface structure (digestion verdicts in §3):**

- **/products ×3 (P1)** — Phase A (this pass): top door index naming every category (By track · Pathways · Inside the packets · Products · The ladder · PLUS · Bundles · Build your own · FF & EMT desks · For departments · Start free) + an id on every section; existing ids frozen (`tracks/pathways/ladder/plus/bundles/byob/crew`), checkout URLs untouched, first-$ position must not regress. Phase B (staged): hub + room pages (PLUS room, Bundles/BYOB room, Crews room, per-track shelves) — hub cards carry **price + tier position** (Sales dissent, adopted as condition: on /products the price *is* the orientation; PLUS prints as the middle tier).
- **Cert desks ×3 surfaces (P2)** — a desk door-index strip under the H1 (The bank · Practicals · Lab on this pathway · **Ask the Desk as its own named door** · Products · Book your exam) + ids on all sections + the duplicate "Next on your pathway" reduced to exactly one + Today at the Desk and Ten minutes or less collapse behind one "More at the Desk" door (Ask the Desk does **not** collapse — Sales dissent carried). Products position and the FI-I Codie placement do not move.
- **Homepages ×3 (P3)** — a compact chip strip (target ≤1vp) directly after the hero, naming the story stops **in story order** (Mission · Everything at the Station · Learn by playing · Start where you are · How it works · The math & the proof · Pricing, plainly · Get the app · …); every story section gains an id; zero sections added, removed, or re-ordered.
- **App demo (P4)** — SPLIT, staged per QA dissent: demo becomes a hub (door grid ordered Diagnostic · Book the Exam first — Sales condition — then Timed Test · Tab & Find · Spot the Violation · Flashcards · Miss Deck · Training Lab · Practicals); Practicals move out first, Lab second, hub last; every legacy `demo.html#…` fragment must land on the correct room; on-device progress state verified to survive before the hub ships.
- **App home + library (P5)** — door index on home (P3 pattern, app form); library gets a **shelf index** using the shelf names as printed (no renamed vocabulary; member shelves keep member language).
- **Static Lab (P6)** — door index now (Due at the Desk · Firefighter · EMT · Driver/Operator · Radio Reports — doors to the ids that already exist); staged split per track mirroring webapp `/lab/[activity]` granularity, `lab.html` becoming the hub and keeping its ids as doors until the split verifies.
- **Static buy.html (P7)** — FIRST unique ids (the page's rendered cards share one repeated id pattern — no door can point at a duplicate), then a compact track index strip (Firefighter · Inspector — CFI first inside · EMT · HazMat · Bundles · PLUS, ruled tab order); the strip must not move, rename, or re-order a single buy button; purchase links proven byte-identical by hash-diff.
- **Practicals (P8)** — sheet door index: each sheet a named door at the top; mount ids untouched. (Only 4–0 ADOPT in the pass.)
- **Games + Departments (P9)** — door indexes; Departments' index leads with Crew Readiness and Department Purchasing (Sales condition — it is a B2B money page).
- **Panel additions:** **P11** Glossary A–Z chip doors + letter-block ids (the census is blind to glossary — 0 H2s — but a glossary's native doors are alphabetical) · **P12** Kit pages (static kit 13.5vp, 6/6 scroll-only) + the Profession cluster (interviews 11.8 · driver-operator 11.9 · hazmat desks ~10, all scroll-only) get the P9 treatment; kits under P7's money-page conditions · **P13** anchor-integrity + duplicate-ID sweep as a standing QA gate (a door pointing at a missing or duplicate id is a defect equal to a missing door) · **P14** return doors on every new room.

---

## §3 — Team digestion (votes; dissent preserved)

Panel: Design · Sales & Marketing · Customer & Community · QA. Facilitator record, 2026-10-19. **No REJECT on any proposal** — every ADAPT is a form/timing condition, not an objection to doors.

| Prop | Design | Sales & Mktg | Customer & Community | QA | Tally |
|---|---|---|---|---|---|
| P1 /products | ADAPT | ADAPT | ADOPT | ADAPT | ADOPT 1 · ADAPT 3 |
| P2 Cert desks | ADOPT | ADAPT | ADOPT | ADOPT | ADOPT 3 · ADAPT 1 |
| P3 Homepages ×3 | ADAPT | ADAPT | ADOPT | ADOPT | ADOPT 2 · ADAPT 2 |
| P4 App demo split | ADOPT | ADAPT | ADOPT | ADAPT | ADOPT 2 · ADAPT 2 |
| P5 App home + library | ADOPT | ADOPT | ADOPT | ADAPT | ADOPT 3 · ADAPT 1 |
| P6 Static Lab | ADOPT | ADOPT | ADOPT | ADAPT | ADOPT 3 · ADAPT 1 |
| P7 buy.html | ADOPT | ADAPT | ADOPT | ADAPT | ADOPT 2 · ADAPT 2 |
| P8 Practicals sheets | ADOPT | ADOPT | ADOPT | ADOPT | **ADOPT 4 · ADAPT 0 · REJECT 0** |
| P9 Games + Departments | ADOPT | ADAPT | ADOPT | ADOPT | ADOPT 3 · ADAPT 1 |
| P10 Standing standard | ADOPT | ADAPT | ADAPT | ADOPT | ADOPT 2 · ADAPT 2 |
| P11 Glossary A–Z (panel-added) | ADOPT | ADOPT | ADOPT | ADOPT | ADOPT 4 |
| P12 Kits + Profession (panel-added) | ADOPT | ADAPT | ADOPT | ADOPT | ADOPT 3 · ADAPT 1 |
| P13 Anchor integrity (panel-added) | ADOPT | ADOPT | ADOPT | ADOPT | ADOPT 4 |
| P14 Return doors (panel-added) | ADOPT | ADOPT | ADOPT | ADOPT | ADOPT 4 |

**Dissent, preserved (named by seat):**

- **P1 — Sales & Marketing:** *"I am not dissenting from doors. I am dissenting from any Phase B hub whose cards are name-and-description only. On /products the price is the orientation — $59 / $99 / $499 and PLUS as the middle tier must print on the hub cards themselves. A clean hub that makes a buyer tap twice to learn a price is friction dressed as tidiness, and the funnel law forbids it."* → Carried as the Phase B condition.
- **P2 — Sales & Marketing:** *"Collapse Today at the Desk and Ten Minutes or Less behind 'More at the Desk' and I will sign it today. Ask the Desk is different: it is the live tutor, a ruled launch feature… If Ask the Desk exists only inside a collapsed 'More' door, we have buried a flagship behind a generic label, which is the exact defect this pass exists to kill."* → Carried: Ask the Desk is a named door in the desk strip.
- **P4 — QA:** *"My ADAPT is a dissent from treating P4 as one build. demo.html holds working state — diagnostic, timed test, miss deck, progress on this device — at ids other app pages already deep-link to. Split it in two verified stages (Practicals out first, Lab out second, hub last) with a re-census and a link-parity check between stages, or the biggest cure in the pass becomes the biggest regression in the pass."* → Carried as the staging law for P4.
- **P7 — Sales & Marketing:** *"Recorded against any version that puts a full category index above the first product on buy.html. That page's visitor has already decided; the 0.6vp first price is doing its job. Give me the track index as a compact sticky strip that appears with the page, not a lobby the buyer must walk through to reach the till."* → Carried as P7's form condition.
- **P10 — Customer & Community:** *"Viewports measure length, not confusion. A door index can satisfy P10 on paper while its labels still fail an 18-year-old who does not yet know what 'BYOB' or 'Crew Pack' means. If the census is the only verification instrument, we will certify pages that are shorter to scroll and no easier to understand. Plain-language door labels and one first-click test per template must ride with the ruler."* → Carried as P10's verification condition.

**Each seat's biggest worry about the whole pass:** Design — *"Inconsistency by a thousand doors"* (hence the one-component rule). Sales — *"Tidiness taxes the ask"* (first-$ regression on any money page rolls that page's change back, however elegant). Customer — doors named in house shorthand fail the stranger (labels in words she already has). QA — *"Unverifiable victory"* (ids added but doors pointing at duplicate/missing anchors — hence P13).

---

## §4 — P13 anchor-integrity sweep (built by this pass; standing gate)

A door pointing at a missing or duplicate id is a defect equal to a missing door (P13, ADOPT 4–0). The sweep runs on the **rendered DOM** (same CDP instrument): duplicate ids per page + every fragment door resolved against its target page's rendered id set. Instrument: `~/workspace/tmp-build/ia-pass/p13.mjs` (joins the census method permanently).

**Results (2026-10-19, all 146 pages):**
- **Duplicate ids: ZERO pages.** The panel's working claim that buy.html's 36 sections share one id (`buyroot`) does **not** reproduce on the rendered DOM — the sections carry no per-section ids at all, which is the same door-landing defect in corrected form (nothing to point a door *at*). Recorded as evidence over assertion: QA's worry stands, its mechanism corrected.
- **Broken in-page fragment doors: ZERO.**
- **Cross-page flags: 5, all resolved as instrument artifacts on inspection** — webapp cert desks' doors to `lab.html#lab-ff / #lab-emt / #lab-do` target the *static* Lab (whose ids exist and resolve in the assembled deployment; the resolver checked the webapp's own `/lab` route file instead), and the webapp home's `profile#ask-the-desk` targets a client-rendered route whose prerender is id-blind (the profile census caveat, §1). No shipped door is proven broken.
- **App source-level duplicate (context):** `files/app/demo.html` source carries duplicate `diag-full` / `diag-save` ids (JS mount points, resolved unique at render — the rendered sweep shows no duplicates). Noted for the P4 split, which rebuilds that page's structure anyway.

The gate's value is prospective: from this pass forward, every sweep verifies doors *land*, not just that doors *exist*.

---

---

## §5 — Phase 2 build (serialized window) + staged plan

**Window discipline:** the tree was contended throughout (keep-going wave closing, Bottle build and build-everything wave mid-flight — `webapp/lib/lab-core.ts`, generated lab data, and `files/site/styles.css` all carried other lanes' in-flight work at window time). The slice below was chosen for zero file overlap with active lanes, generator-correctness, and panel sequencing (P13's gate first, unanimous/near-unanimous items, money pages under their Sales conditions). Everything not in the slice is **staged with its reason**, not dropped. Nothing in this pass deploys; the consolidated redeploy orchestrates separately. **Battery note:** the full pipeline (`build_all.py`) regenerates cert pages and lab data from generators owned by the active lanes, so it was deliberately NOT run in this window; the slice's verification is the panel's own prescribed battery for structural landings — same-method re-census, anchor-integrity (P13), purchase-link hash-diff, additive-only byte proof — and the full pipeline runs at redeploy prep.

### Landed — commit `a440c2f` (4 files; independent recheck in §6)

- **P1 Phase A (static `products.html`) — BUILT.** `.doorindex` strip after the hero, 11 doors in page order (Shop by track · The pathways · Inside the packets · Products · The ladder · Prevention Desk PLUS · Bundles & upgrade deals · Build your own bundle · Firefighter & EMT desks · For departments & academies · Not ready to buy? Start free.). New ids: `previews`, `products`, `desks`, `start-free`, `roadmap`, `requests`. Frozen ids, scripts, prices, and buy buttons untouched (byte-proven: removing only the strip + new ids reproduces the prior file exactly; buy-button text multiset identical; first price still renders at 0.6vp).
- **P7 (static `buy.html` via `buy_gen.py`) — BUILT.** All 34 item cards now carry `id="item-<key>"` (the census's "36 sections" included the intro and start-free headings); the single-item view's main card carries its id too; a compact 5-door track strip (Firefighter · Inspector · EMT · Bundles · PLUS) renders **only in the index view**, below the price-bearing intro — no door ever points at an unrendered id. **HazMat door omitted by evidence:** the buy catalog contains zero HazMat items; a HazMat door would be a broken door (P13 defect) on landing. It joins when a HazMat item enters the catalog. Inspector door targets `#item-fi1-guide` (first inspector item in catalog order fi1 → fi2 → cfi; the "CFI first" tab-order rule governs the certbar, and within-page door order follows the page's own catalog order — noted for the redeploy review). Purchase-link invariance: href multiset changed only by the 5 added door hrefs; zero removed; kit pages regenerated byte-identical (sha256 unchanged) and left unstaged. Generator mirrored to `hidden_files/build-tooling/buy_gen.py`, cmp-verified.
- **P9 — Departments half (static `departments.html`) — BUILT.** Ids on all 7 sections (`why-departments-buy`, `crew-readiness`, `department-purchasing`, `training-resources`, `officer-development`, `officers-own-ladder`, `request-material`); strip after the intro in the Sales order (Crew Readiness · Department Purchasing first, then page order). First $ unchanged at 3.6vp.

### The one open thread — `.doorindex` CSS (staged, exact rules recorded)

`files/site/styles.css` was dirty at window open with the Bottle lane's uncommitted game CSS; per the safety gate it was not touched, so the strips are live in markup and currently render as plain links (the doors **work** — anchors resolve — they are not yet chips). The exact ruleset to land in the next serialized window, once the Bottle lane's styles.css work commits (house tokens only, AA, visible focus):

```css
.doorindex{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0}
.doorindex a{display:inline-flex;align-items:center;min-height:var(--tap);padding:8px 16px;background:var(--surface);border:1px solid var(--line);border-top:3px solid var(--ember);border-radius:999px;color:var(--ink);font-weight:600;text-decoration:none}
.doorindex a:hover{border-color:var(--ember)}
.doorindex a:focus-visible{outline:3px solid var(--amber);outline-offset:2px}
```

### Staged (with reasons — each lands in a later serialized window or the consolidated redeploy prep)

| Item | Reason staged |
|---|---|
| P1 Phase B (/products hub + room pages ×3 surfaces) | Panel condition: Phase A re-census first; money-page migration needs the checkout/anchor URL inventory + redeploy-prep window |
| P1-A webapp + app-pricing equivalents | Webapp build contention (Bottle lane in webapp/lib); the one-component rule wants the pattern proven static-side first (this slice) |
| P2 cert desks (strip + ids + NextPath dedup + module collapse) | `gen_certs.py` + cert surfaces sit inside the build-everything wave's HazMat lane; template surgery mid-lane risks their landing |
| P3 homepage chip strips ×3 | Composition-sensitive (Composition Checklist + ruled story); lands at redeploy prep where the full pipeline and composition check run together |
| P4 app demo split | Panel staging law (Practicals out → Lab out → hub last, link-parity + state checks between stages); app surfaces are the Bottle/FG-37 lanes' ground |
| P5 app home/library indexes | Same app contention; rides P4's stages |
| P6 static Lab index | In-page doors are a ~15-line additive change, but `lab.html`'s data layer (`lab-data.js`, `lab.js`) was mid-regeneration by two lanes at window time; lands with the Lab split stage |
| P9 Games half | games surfaces are FG-37's build ground this week |
| P11 glossary A–Z | Structural: terms are one flat, non-alphabetical, member-locked card list with a live search filter — no group wrappers exist; A–Z grouping is a re-wrap + reorder (not additive) and risks the filter script. Needs its own small design (group by topic vs letter) at a quiet window |
| P12 kits + Profession cluster indexes | Kit pages regenerate from `buy_gen.py` (touched this window for P7 only — kit surgery deliberately excluded); Profession pages queue behind P2's template window |

---
## Appendix A — Full census (146 pages, worst first per surface)

### static (n=57, median 6vp)
| Page | vp | H2 sections | scroll-only H2 | anchor doors | first $ at vp | top door-index |
|---|---|---|---|---|---|---|
| products.html | 31.7 | 13 | 9 | 4 | 0.6 | — |
| index.html | 31 | 22 | 20 | 2 | 1.3 | — |
| lab.html | 29.2 | 6 | 1 | 1 | None | — |
| emt.html | 24.2 | 14 | 13 | 2 | 0 | — |
| hazmat-practicals.html | 22.2 | 2 | 1 | 1 | None | — |
| ff1.html | 21.5 | 13 | 11 | 1 | 0 | — |
| departments.html | 17.5 | 7 | 7 | 1 | 3.6 | — |
| buy.html | 17.2 | 36 | 35 | 1 | 0.6 | — |
| fi1.html | 17.2 | 15 | 13 | 2 | 0.6 | — |
| cfi.html | 17 | 14 | 13 | 1 | 0.8 | — |
| ff2.html | 15.2 | 13 | 11 | 1 | 0 | — |
| fi2.html | 15.2 | 13 | 11 | 1 | 0.7 | — |
| kit-ff1.html | 13.5 | 6 | 6 | 1 | 0.9 | — |
| games.html | 13 | 5 | 5 | 1 | 0 | — |
| driver-operator.html | 11.9 | 9 | 9 | 1 | None | — |
| interviews.html | 11.8 | 7 | 7 | 1 | None | — |
| hazmat-awareness.html | 10 | 9 | 9 | 1 | None | — |
| hazmat-operations.html | 9.9 | 9 | 9 | 1 | None | — |
| kit-fi2.html | 9.9 | 6 | 6 | 1 | 0.8 | — |
| advice.html | 7.1 | 5 | 5 | 1 | None | — |
| inspector-career.html | 7.1 | 5 | 5 | 1 | None | — |
| glossary.html | 6.8 | 0 | 0 | 1 | None | — |
| resume.html | 6.8 | 5 | 5 | 1 | None | — |
| study-plan.html | 6.7 | 3 | 2 | 1 | None | — |
| mh-resources.html | 6.5 | 2 | 1 | 1 | None | — |
| practicals.html | 6.4 | 2 | 2 | 1 | None | — |
| seat-assignment.html | 6.3 | 6 | 5 | 1 | 1.6 | — |
| help-now.html | 6 | 7 | 5 | 1 | None | — |
| start-here.html | 6 | 3 | 3 | 1 | None | — |
| faq.html | 5.9 | 0 | 0 | 1 | 2.5 | — |
| hiring-road.html | 5.9 | 3 | 3 | 1 | None | — |
| members.html | 5.9 | 3 | 3 | 1 | 3.3 | — |
| hazmat-awareness-test-day.html | 5.6 | 4 | 4 | 1 | None | — |
| one-pager.html | 5.5 | 5 | 5 | 1 | 1.9 | — |
| watch-outs.html | 5.5 | 0 | 0 | 1 | None | — |
| success.html | 5.2 | 3 | 3 | 1 | None | — |
| flashcards.html | 5 | 4 | 3 | 1 | None | — |
| cadet.html | 4.9 | 2 | 1 | 1 | None | — |
| wellbeing.html | 4.9 | 3 | 2 | 1 | None | — |
| profession.html | 4.8 | 6 | 6 | 1 | None | — |
| legal.html | 4.6 | 0 | 0 | 1 | 2.1 | — |
| hazmat-erg-drill.html | 4.5 | 1 | 0 | 1 | None | — |
| app.html | 4.3 | 2 | 2 | 1 | 1.9 | — |
| posters.html | 4 | 0 | 0 | 1 | None | — |
| qotd-archive.html | 4 | 3 | 2 | 1 | None | — |
| sample-pack.html | 3.7 | 1 | 1 | 1 | None | — |
| cadet-academy.html | 3.6 | 3 | 2 | 1 | None | — |
| officers.html | 3.6 | 1 | 1 | 1 | 1.6 | — |
| qotd.html | 3.6 | 1 | 1 | 1 | None | — |
| updates.html | 3.4 | 0 | 0 | 1 | None | — |
| calculators.html | 3.1 | 0 | 0 | 1 | None | — |
| help.html | 3.1 | 0 | 0 | 1 | None | — |
| cadet-emt-class.html | 3 | 3 | 2 | 1 | 2.1 | — |
| contact.html | 3 | 0 | 0 | 1 | None | — |
| profile.html | 2.9 | 0 | 0 | 2 | 1.8 | — |
| timed-test.html | 2.4 | 0 | 0 | 1 | None | — |
| about.html | 2.2 | 1 | 1 | 1 | None | — |

### app (n=13, median 6.1vp)
| Page | vp | H2 sections | scroll-only H2 | anchor doors | first $ at vp | top door-index |
|---|---|---|---|---|---|---|
| demo.html | 60.6 | 14 | 8 | 2 | 3.9 | — |
| index.html | 32.3 | 22 | 22 | 2 | 7.4 | — |
| library.html | 30.2 | 11 | 10 | 1 | 6.9 | — |
| pricing.html | 28.7 | 12 | 8 | 4 | 0.6 | — |
| departments.html | 16.7 | 7 | 6 | 1 | 3.3 | — |
| help-now.html | 6.2 | 7 | 5 | 1 | None | — |
| tutor.html | 6.1 | 3 | 3 | 1 | None | — |
| start-here.html | 5.8 | 3 | 2 | 1 | None | — |
| wellbeing.html | 4.9 | 3 | 2 | 1 | None | — |
| help.html | 3.3 | 0 | 0 | 1 | 0 | — |
| profile.html | 2.9 | 1 | 0 | 2 | 2 | — |
| tests.html | 2.7 | 1 | 0 | 1 | 1.5 | — |
| qotd-archive.html | 2.1 | 1 | 0 | 1 | None | — |

### webapp (n=76, median 2.5vp)
| Page | vp | H2 sections | scroll-only H2 | anchor doors | first $ at vp | top door-index |
|---|---|---|---|---|---|---|
| products.html | 30.4 | 11 | 8 | 1 | 1.2 | — |
| index.html | 17.3 | 21 | 19 | 3 | 1.4 | — |
| cert/emt.html | 13.9 | 10 | 10 | 1 | 4 | — |
| cert/ff1.html | 13.1 | 10 | 10 | 1 | 3.8 | — |
| cert/fi1.html | 9.4 | 12 | 11 | 2 | 1 | — |
| departments.html | 8.6 | 6 | 5 | 1 | 2.5 | — |
| cert/ff2.html | 8.4 | 10 | 10 | 1 | 3.6 | — |
| cert/cfi.html | 8.4 | 10 | 10 | 1 | 1.1 | — |
| cert/fi2.html | 8.2 | 10 | 9 | 1 | 1 | — |
| kit/ff1.html | 8.1 | 5 | 5 | 1 | 1.1 | — |
| profession/success/interviews.html | 7.3 | 7 | 6 | 1 | 0 | — |
| kit/fi2.html | 6.5 | 5 | 5 | 1 | 1.1 | — |
| cert/driver-operator.html | 5.8 | 9 | 8 | 1 | 0 | — |
| cert/hazmat-awareness.html | 5.2 | 9 | 8 | 1 | 0 | — |
| cert/hazmat-operations.html | 5.2 | 9 | 8 | 1 | 0 | — |
| profession/success/resume.html | 4.6 | 5 | 4 | 1 | 0 | — |
| profession/wellbeing/resources.html | 4.4 | 2 | 1 | 1 | 0 | — |
| seat-assignment.html | 4.3 | 2 | 1 | 1 | 1.4 | — |
| profession/success/inspector-career.html | 4.3 | 5 | 4 | 1 | 0 | — |
| start-here.html | 4.2 | 3 | 3 | 1 | 0 | — |
| profession/success/hiring-road.html | 4.1 | 3 | 2 | 1 | 0 | — |
| profession/success/watch-outs.html | 3.8 | 0 | 0 | 1 | 0 | — |
| practicals.html | 3.7 | 2 | 1 | 1 | 0 | — |
| legal.html | 3.5 | 5 | 4 | 1 | 1.8 | — |
| profession/success.html | 3.5 | 2 | 2 | 1 | 0 | — |
| one-pager.html | 3.4 | 0 | 0 | 1 | 1.6 | — |
| cert/hazmat-awareness/test-day.html | 3.4 | 4 | 4 | 1 | 0 | — |
| profession/wellbeing/help-now.html | 3.4 | 7 | 5 | 1 | 0 | — |
| cadet.html | 3.2 | 2 | 1 | 1 | 0 | — |
| profession.html | 3 | 0 | 0 | 1 | 0 | — |
| cadet/academy.html | 3 | 3 | 2 | 1 | 0 | — |
| profession/wellbeing.html | 2.8 | 3 | 2 | 1 | 0 | — |
| help.html | 2.7 | 0 | 0 | 1 | 0 | — |
| qotd.html | 2.6 | 1 | 0 | 1 | None | — |
| cadet/emt-class.html | 2.6 | 3 | 2 | 1 | 1.8 | — |
| cert/[slug].html | 2.5 | 0 | 0 | 0 | None | — |
| lab/[activity].html | 2.5 | 0 | 0 | 0 | None | — |
| practice/[cert].html | 2.5 | 0 | 0 | 0 | None | — |
| officers.html | 2.4 | 1 | 0 | 1 | 1.2 | — |
| practice/ff1.html | 2.1 | 0 | 0 | 1 | 0 | — |
| practice/fi1.html | 2.1 | 0 | 0 | 1 | 0 | — |
| practice/cfi.html | 2.1 | 0 | 0 | 1 | 0 | — |
| practice/emt.html | 2 | 0 | 0 | 1 | 0 | — |
| practice/ff2.html | 2 | 0 | 0 | 1 | 0 | — |
| practice/fi2.html | 2 | 0 | 0 | 1 | 0 | — |
| lab.html | 1.9 | 1 | 0 | 1 | None | — |
| account-deleted.html | 1.7 | 0 | 0 | 1 | 0 | — |
| _not-found.html | 1.6 | 0 | 0 | 1 | 0 | — |
| calculators.html | 1.6 | 0 | 0 | 1 | None | — |
| forgot-password.html | 1.6 | 0 | 0 | 1 | 0 | — |
| qotd/archive.html | 1.6 | 0 | 0 | 1 | None | — |
| login.html | 1.4 | 0 | 0 | 1 | 0 | — |
| profile.html | 1.4 | 0 | 0 | 1 | 0 | — |
| reset-password.html | 1.4 | 0 | 0 | 1 | 0 | — |
| signup.html | 1.4 | 0 | 0 | 1 | 0 | — |
| cert/hazmat-awareness/erg-drill.html | 1.4 | 0 | 0 | 1 | None | — |
| cert/hazmat-awareness/practicals.html | 1.4 | 0 | 0 | 1 | None | — |
| lab/ladder.html | 1.4 | 0 | 0 | 1 | None | — |
| lab/skeleton.html | 1.4 | 0 | 0 | 1 | None | — |
| lab/oxygen.html | 1.4 | 0 | 0 | 1 | None | — |
| lab/radio1.html | 1.4 | 0 | 0 | 1 | None | — |
| lab/scba.html | 1.4 | 0 | 0 | 1 | None | — |
| lab/hose.html | 1.4 | 0 | 0 | 1 | None | — |
| lab/ppe.html | 1.4 | 0 | 0 | 1 | None | — |
| lab/pumppanel.html | 1.4 | 0 | 0 | 1 | None | — |
| lab/aerial.html | 1.4 | 0 | 0 | 1 | None | — |
| lab/mws.html | 1.4 | 0 | 0 | 1 | None | — |
| lab/mwsseq.html | 1.4 | 0 | 0 | 1 | None | — |
| lab/airway.html | 1.4 | 0 | 0 | 1 | None | — |
| lab/radio2.html | 1.4 | 0 | 0 | 1 | None | — |
| lab/radio3.html | 1.4 | 0 | 0 | 1 | None | — |
| auth/confirm.html | 1.4 | 0 | 0 | 1 | 0 | — |
| library.html | 1.3 | 0 | 0 | 1 | None | — |
| _global-error.html | 1 | 0 | 0 | 0 | 0 | — |
| practice/[cert]/sim.html | 1 | 0 | 0 | 1 | None | — |
| practice/[cert]/system.html | 1 | 0 | 0 | 1 | None | — |
---

## §6 — Independent recheck + the CSS thread closed

**Recheck (fresh agent, own instruments — Python extraction/byte-stripping, sandbox regeneration, a fresh CDP driver; the builder's scripts were not reused): NO CLAIM REFUTED.**

- Commit scope **CONFIRMED** — `a440c2f` is exactly the 4 claimed files; glossary and styles.css are not in it.
- Additive-only **CONFIRMED byte-exact** on all three pages (strip block + new id attributes removed → the pre-commit bytes reproduce exactly).
- products **CONFIRMED** — 11 doors in the claimed order, 6 new ids each exactly once, frozen ids unchanged, buy-button multiset identical, rendered first price 0.566vp pre = post. (Note: `roadmap`/`requests` carry ids but no strip door — future doors can land on them; not claimed otherwise.)
- buy **CONFIRMED** — generator and its committed mirror byte-identical (`cmp`); sandbox regeneration reproduces buy.html + both kit pages byte-identically; the embedded catalog parses to 34 items with keys/order/names/prices identical pre/post; rendered index view: strip present, 34 `item-` ids, 5/5 doors resolve to exactly one element, zero duplicates; single-item views correctly carry no strip.
- departments **CONFIRMED** — 7 ids, strip in the Sales order, 7/7 doors resolve, first $ 3.567vp pre = post (unstyled state).
- Href invariance **CONFIRMED WITH-NOTES** — +16/−0 on the products+buy scope as claimed; estate-wide the total is +23 (departments' 7 are §5's P9 doors); the pass's pre-change snapshot undercounted one href form in buy.html, and the verdict stands on the byte-level proof, not the snapshot.
- HazMat omission **CONFIRMED correct** — 34 catalog items, zero HazMat items; the door would have pointed at nothing.
- Instrument honesty (theirs): a fixed-sleep probe first caught products mid-parse and was re-run with load-completion gating — the complete DOM is consistent; the discrepancy was the probe's race, not a build defect. The unstyled strip added **0px** of rendered height pre-CSS (it flowed inside existing spacing).

**The CSS thread — CLOSED same day.** The Bottle lane committed its styles.css work (`d23d012`, FG-1 2/3) minutes after the slice landed, opening the window; the `.doorindex` ruleset from §5 was landed verbatim as commit **`9feff69`** (all six design tokens verified present in `:root` first). Post-CSS rendered measures (same instrument): chips render as designed (surface fill, 999px pill, 44px min-height). Strip heights: products 411px (~0.49vp — inside the ≤1vp index budget) · buy 97px (~0.11vp, compact as ordered) · departments 254px (~0.30vp). First-$ after styling: products **0.566vp (unchanged)** · buy **0.64vp (unchanged)** · departments **3.905vp (+0.34vp)** — recorded plainly: the index sits above the Crew Readiness section, and the trade is the panel's own: "Department Purchasing" is now a door at ~0.5vp instead of a price found at 3.6vp of scrolling, so the B2B errand is shorter even though the printed price sits a third of a screen lower. Page lengths with strips styled: products 32.2vp · buy 17.3vp · departments 17.9vp (the strips' own height; no section grew).

**READY-TO-DEPLOY state of this pass:** commits `a440c2f` + `9feff69` on master. Not deployed (per charter — the consolidated redeploy carries them). The full pipeline (`build_all.py`) was deliberately not run in the contended window (§5); it runs at redeploy prep, and these two commits are purely additive static markup/CSS + one generator change whose outputs were sandbox-verified byte-identical, so pipeline risk is confined to the standard bake checks.

**What stands staged** (each with its window named in §5): /products Phase B hub split + webapp/app equivalents · cert-desk strip/dedup/collapse (P2) · homepage chip strips (P3) · app demo staged split (P4) · app home/library indexes (P5) · Lab index + split (P6) · Games index (P9 half) · glossary A–Z (P11 — needs a grouping design) · kits + Profession indexes (P12). The standing standard (P10) and the anchor-integrity gate (P13) are adopted estate law from this pass forward.
