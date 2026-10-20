# Lane 1 — Fresh-Eyes Audit (FIND-ONLY, NO FIXES) — 2026-10-19

**Surfaces audited (local, HEAD f8dd5c5):** webapp source (`webapp/app/**`, `webapp/components/**`, `webapp/app/globals.css`) + webapp prerender output (`webapp/.next/server/app/**`); static `files/site/**`; app `files/app/**`; fresh bake `~/workspace/tmp-build/views/` (visitor/member/plus + app).
**Spec read first:** `files/Cadet Tab and Header Layout - Team Digestion - 2026-10-19.md` (incl. Eric's state-aware amendment in its "As built" tail) and `files/Brand Playbook.md`.
**New-eyes discipline:** findings below were drafted from the surfaces themselves before opening any build record or the integration recheck. The cross-check against the recheck is a separate section at the end; disagreements are preserved, not averaged.
**Quarantine:** EG-1…EG-5 content, emt-028, 8A×4 / 8B×2 items, the 61 DRAFT tips, shirt words, PF micro-batch content — none encountered in the scoped surfaces. The CFI desk **label/presentation** question was encountered (certbar lead "Fire Inspector" → CFI desk): **quarantined, not audited** — only the href target was verified, as charged.
**Grades:** S1 money/safety/trust broken · S2 major function/truth defect · S3 minor defect/friction · S4 nit/polish. Method stated per finding.

---

## 1. CADET HUB + ROOMS

### L1-01 — CLEAN — Webapp hub + rooms door map: every door resolves to the page its label promises
Method: extracted every `href` from `webapp/app/cadet/page.tsx` (12), `academy/page.tsx` (6), `emt-class/page.tsx` (4); resolved each against the route tree, incl. dynamic routes (`app/cert/[slug]` with `generateStaticParams` over `lib/certs.ts` slugs `cfi/emt/ff1/ff2/fi1/fi2`; `app/practice/[cert]` gated by `isCertSlug` + `notFound()`), and confirmed prerendered HTML exists (`webapp/.next/server/app/cadet.html`, `cadet/academy.html`, `cadet/emt-class.html`, `cert/ff1.html`, `cert/emt.html`).
Hub doors: Academy → `/cadet/academy` ✓ · EMT Class → `/cadet/emt-class` ✓ · Road In → `/profession/success/hiring-road` ✓ (×2, chooser card + door grid) · Pick Your Track → `/#tracks` ✓ (`id="tracks"` present in `webapp/app/page.tsx`) · Set Yourself Up for Success → `/profession/success` ✓ · Free Credentials & Readiness → `/start-here` ✓ · Daily Size-Up → `/qotd` ✓ · teen bridge → `/start-here` ✓ · Join free → `/signup` ✓.
Academy room: Road In ✓ · Watch-Outs → `/profession/success/watch-outs` ✓ · free sample → `/practice/ff1` ✓ · FF-I desk → `/cert/ff1` ✓ · back → `/cadet` ✓.
EMT room: free sample → `/practice/emt` ✓ · EMT desk → `/cert/emt` ✓ · back → `/cadet` ✓.

### L1-02 — CLEAN — Static hub + rooms door map: every door resolves
Method: anchor extraction restricted to `<main>` of `files/site/cadet.html` (12 links), `cadet-academy.html` (5), `cadet-emt-class.html` (4); each target file checked on disk; `index.html#tracks` verified (`id="tracks"` present in `files/site/index.html`). Same result in bake `views/visitor/cadet*.html` (bake cadet.html differs from source only by the injected tier script + footer scripts).
Hub: academy/emt-class/hiring-road/profession/start-here/qotd/profile(Join free) all exist and match labels. Rooms door to their cert desks (`ff1.html`, `emt.html`) and back to `cadet.html`. ✓

### L1-03 — S4 — Static rooms compress the sample door into the desk door (labels promise a sample, link lands on the desk)
Surfaces: `files/site/cadet-academy.html`, `files/site/cadet-emt-class.html` (and bake copies).
Method: main-only anchor extraction (see L1-02) vs webapp room sources.
The webapp rooms carry **two** distinct doors (free sample → `/practice/…`, desk → `/cert/…`). The static academy room carries **one**: "The Firefighter I desk — play the free sample →" → `ff1.html`. The static EMT room carries two anchors that **both** land on `emt.html` ("The EMT desk — play the free sample →" and "The EMT desk →"). The targets are the promised desks and both desks do carry the free 15-question sample on-page (verified: 7 "free sample" / 7 "15-question" hits in each of `ff1.html`, `emt.html`), so nothing is dead — but the static sample door is a label on the desk door, not a door to a sample. Friction only.

### L1-04 — CLEAN — Safeguarding line: exact spec line present on the hub, both surfaces
Spec line: *"Accounts are for adults (18+). Kids Corner is free, needs no account, and collects no information from children."*
Method: byte-exact string search. `files/site/cadet.html`: **present verbatim** (inside the teen-bridge paragraph in `<main>`). Webapp: present verbatim in rendered output — `webapp/.next/server/app/cadet.html` byte search = true (in source `page.tsx` it is the same sentence, line-wrapped). The line does **not** appear on either room page on either surface; the spec charges it to the hub only, so that is compliant, noted for the record. Both hubs also carry a second, different 18+ sentence earlier ("Accounts at the Desk are for adults (18+); exploring costs nothing…" static / "Accounts at the Desk are for adults (18+)" webapp) — duplication, not contradiction.

### L1-05 — CLEAN — Zero buy doors in the Cadet hub body; rooms door to cert desks + free samples only
Method: `<main>`-only extraction + commerce-token scan of main content (`buy`, `/buy`, `checkout`, `lemonsqueezy`, `$`, `PLUS`, `products`, price) on static hub/rooms and full href lists on webapp hub/rooms.
Hub body (both surfaces): the only conversion ask is **Join free** (`/signup` webapp · `profile.html` static). Webapp hub even states it: "Nothing is sold on this page." Static hub main: zero commerce tokens, zero buy/product hrefs.
Rooms (both surfaces): doors are cert desks, free samples, Profession rooms, back-to-Cadet — no buy links, no prices. The one `$` in the static EMT room's main is the **$104 NREMT attempt fee** under the heading "After the class: the exam, honestly priced" — exam-fee teaching content, not a Desk price or a buy door.
**Chrome census (separate, as charged):** on static `cadet.html` *outside* `<main>`, estate furniture carries commerce-adjacent doors: Primary nav "Products" → `products.html` and "Membership" → `members.html`; tab "🛒 Products" → `products.html`; footer carries "Try a free sample" → `sample-pack.html` and "Join free" → `profile.html`. No `buy.html` link anywhere on the Cadet pages' chrome. Webapp chrome likewise carries the Products tab. This is standard site chrome, present on every page, not hub body content.

### L1-06 — CLEAN — Kids Corner fence: no link from hub/rooms to any kids-directed surface
Method: full-file href census of all six hub/room files (webapp + static) + estate search for kids-directed pages.
No kids-directed page exists anywhere in the estate (no `*kid*` / `*junior*` file in `files/site`, `files/app`, or `webapp/app/**`). No hub/room href points at one; the string `kids-corner` appears **0 times** in all six files. The only Kids Corner presence is **text** inside the teen-bridge paragraph (2 mentions static hub, 3 webapp hub), where it is named as "in preparation" — the bridge talks *about* it and links to the adult page instead (L1-07). Fence intact in both directions on the surfaces checked.

### L1-07 — CLEAN (with S4 note) — Teen bridge lands on the adult Start Here page; `#kids-corner` anchor exists there
Method: followed the bridge href on both surfaces; anchor census on the target.
Webapp hub bridge paragraph → `href="/start-here"`; static hub → `href="start-here.html"`. That page is the adult Division Start Here page ("Start Here — Free Credentials & Readiness"). `id="kids-corner"` exists on it on **every** surface: `webapp/app/start-here/page.tsx`, `files/site/start-here.html`, `files/app/start-here.html`, and bake `views/visitor/start-here.html` (a card: "Kids Corner — and Junior Firefighter…", status "In preparation").
**S4 note:** the bridge href carries **no** `#kids-corner` fragment — it lands at the top of Start Here, not at the Kids Corner card. Both halves of the charged test pass as written (lands on start-here ✓; anchor exists ✓); the fragment is simply unused.

### L1-08 — S4 — Hub door label vs digestion door map: "First Application Kit" ships as "Set Yourself Up for Success"; Daily Size-Up is an extra door
Method: hub door grid (both surfaces, identical) lined up against the digestion §E1 adapted door list (Hiring Road · Going to the Academy? · EMT Class Coming Up? · Pick Your Track · Free Credentials & Readiness · First Application Kit → Profession rooms · Teen Bridge).
Built grid: Academy ✓ · EMT Class ✓ · Road In ✓ · Pick Your Track ✓ · Free Credentials ✓ · Daily Size-Up (not in the §E1 door list; the digestion's content map does list the Daily Size-Up among existing beginner content) · **"🎯 Set Yourself Up for Success" → `/profession/success`** stands where "First Application Kit (→ Profession rooms)" was specced. The target is the correct parent — Resume / Interviews / Watch-Outs / Inspector Careers all live under `/profession/success` (routes verified) — so the door lands on the right rooms under a different name. Label/map mismatch only.

### L1-09 — S3 — Cadet tab is FIRST on webapp and static, but the app navs carry no Cadet door at all
Method: tab/nav order extraction. Webapp `ChromeNav.tsx` TABS[0] = `🎓 Cadet` → `/cadet`, confirmed in prerender (Cadet precedes Products in `cadet.html` and `index.html` prerenders). Static: first tab in `<nav class="tabs">` on every page checked = `🎓 Cadet` → `cadet.html`.
App: neither the top Primary nav nor the bottom nav on `files/app/index.html` / `profile.html` (Home · Pricing · Demo · Library · Departments · My Career) contains Cadet. The app's only Cadet door is a card inside the homepage "Start where you are" section → `href="/cadet"` with the caption "Continues on the website" (the target exists as the webapp route). Both sides: the digestion's build order promised an "app door" for E1, and a door exists — but on the two surfaces that lead their chrome with Cadet, the app leads with nothing; a beginner opening the app finds Cadet only mid-homepage. Cadet-first is a two-surface fact, not a three-surface one.

---

## 2. HEADER (representative pages ×3 surfaces)

Pages: webapp home + FI-I cert page via layout source + prerenders (`index.html`, `cert/fi1.html`, `cadet.html`); static `index.html` + `fi1.html` + `cadet.html`; app `index.html` + `profile.html`.

### L2-01 — CLEAN — Webapp state-aware control: ONE control, signed-out "Log in" → /login, signed-in "My Career" → /profile
Method: source read of `webapp/components/AuthNav.tsx` (the only account control rendered by `webapp/app/layout.tsx`'s header row).
Exactly one `<Link className="career-door">` per state: `!user` → "Log in" (door glyph) → `/login`; `user` → "My Career" (ladder glyph) → `/profile`. No second Log in link, no Join free, no name, no Log out in the header (Log out lives on the member home, per the amendment's design). Eric's amendment is implemented as written.

### L2-02 — S4 — Webapp prerendered HTML ships the state-aware control EMPTY
Method: byte inspection of prerenders. `webapp/.next/server/app/index.html` and `cadet.html` both contain `<nav class="mainnav authnav" aria-label="Account"></nav>` — AuthNav returns an empty nav until client auth state is `ready`, so the static HTML of every webapp page has **no** right-zone control at all; "Log in" / "My Career" appears only after hydration. (The tab labelled "My Career" *is* in the prerender, via ChromeNav — a different door with the same name.) Not a spec violation — the control logic is proven in source (L2-01) — but any audit or crawler reading only prerendered HTML will report the door missing, and there is a first-paint interval with an empty right zone.

### L2-03 — S3 — Static state-aware door: the flip works, but BOTH states href the same page — "Log in" lands on the account/signup page, not a login flow
Method: header markup extraction on static `index.html` / `fi1.html` / `cadet.html`; CSS state rules in `files/site/styles.css`; bake variant diff.
Markup (all pages identical): ONE `<a class="career-door" href="profile.html">` containing two state spans — `cd-login` ("Log in") and `cd-career` ("My Career"). CSS: `.career-door .cd-career{display:none}` by default; `body.tier-member …` / `body.tier-plus …` hide `cd-login` and show `cd-career`. Files/site source ships `<body>` with no tier class, so the **visitor default is "Log in"** ✓. The bake injects the tier per variant — verified `<script>document.body.classList.add('tier-visitor'|'tier-member'|'tier-plus')</script>` immediately after `<body>` in all three bake variants (index + cadet). The charged static criterion (single door, visible state flips via tier body classes, visitor default = Log in) is **met**.
The divergence: unlike the webapp (where the two states have different hrefs), the static door's href is `profile.html` in **both** states. A signed-out visitor tapping "Log in" lands on the My Career account page, whose main leads with a **signup** form ("Create your free account — Email / Password") and carries the pointer text "Already have an account? Sign in — Sign-in happens on the web…". Both sides: the static surface has no login page by design (auth lives on the webapp), and the landing page does acknowledge sign-in — but the amendment's "Log in (one tap to the login flow, exactly as before)" is only half-true on static: one tap reaches an account page that *describes* sign-in happening elsewhere.

### L2-04 — CLEAN — Station chip: links home, accessible name "Back to the Station" at every width (webapp + static)
Method: markup + CSS. Webapp `StationChip.tsx`: `<Link href="/" aria-label="Back to the Station" title="Back to the Station">` — the aria-label is a constant attribute, width-independent. Static: `<a class="station-chip" href="index.html" aria-label="Back to the Station" title="Back to the Station">` on all representative pages. The centered brand pair is a second home link on both surfaces (webapp `brand-center` → `/`, static `brand` → `index.html`).
Visible-label note (S4, recorded not graded as a failure): CSS swaps the *visible* span at **721px** (`.st-full` shows ≥721px, "Station" below) on both surfaces; the digestion's spec text said the full phrase would appear at ≥480px. The digestion's own as-built tail already flags the 721px reality; from the surfaces alone: accessible name = full phrase at every width ✓ (the charged test), visible phrase = ≥721px.

### L2-05 — S3 — App header has no Station chip and no home control in the header brand; brand is centered, but stacked — not the three-zone row
Method: header markup extraction, `files/app/index.html` + `profile.html`; app `styles.css` incl. its final Cadet/Header block.
App header: mark + wordmark (stacked, centered — final CSS block: `header{flex-direction:column;align-items:center;text-align:center}`), then a centered Primary nav **inside** the header. There is **no** Station chip, no "Back to the Station" control, and the brand mark/wordmark is **not a link** (the nav's "Home" is the header's home door; the bottom nav also has Home). The charged app criterion — **My Career in bottom nav + top nav — is CLEAN**: "My Career" → `profile.html` appears in both the top Primary nav and the bottom nav on both representative pages.
Both sides: the digestion scoped the app as "phase 2 (centered top brand; bottom-nav Profile → My Career)" — centered brand ✓ and My Career ✓ are delivered; the three-zone geometry and Station chip were never in the app phase-2 line. Reported as a divergence from the E3 geometry, with the phase-2 scoping stated.

### L2-06 — CLEAN — Brand centering: the three-zone grid genuinely centers the brand (webapp + static)
Method: CSS read. Webapp `globals.css`: `.header-row{display:grid;grid-template-columns:1fr auto 1fr;align-items:center}` with `.brand-center{justify-self:center}`, `.station-chip{justify-self:start}`, career door at end (`.authnav` in the third 1fr zone; `.career-door` in static carries `justify-self:end`). Static `styles.css` E3 block: identical grid; `header .brand{justify-self:center}`. Equal 1fr side zones + center-justified auto middle = the brand sits on the page centerline regardless of side-control widths. ✓ App: centered by flex-column alignment instead (L2-05).

### L2-07 — CLEAN on targets; the brief's expected count is stale — certbar lead links: 224 found (56 pages × 4), not 212 (53 × 4)
Method: full census — regex extraction of `cb-tab cb-lead` anchors over **all** HTML files in `files/site` (59 files) and bake `views/visitor` (59 files), cross-tabulated per page; webapp checked in `ChromeNav.tsx` source + prerenders.
Result: **56 pages × 4 leads = 224** on static source and, identically, 224 in the bake. The 3 pages without a certbar are exactly the Mental Health Corner pages — `wellbeing.html`, `help-now.html`, `mh-resources.html` — i.e., the Corner stand-down working as designed, not missing bars. The brief's "53 pages" undercounts the current estate (59 HTML files, 56 certbar-bearing). The build is not short; the expectation is.
Targets — **uniform on all 56 pages, no exceptions**: Firefighter → `ff1.html` (FF-I desk) ✓ · Fire Inspector → `cfi.html` (CFI desk) ✓ · EMT → `emt.html` ✓ · HazMat → `hazmat-awareness.html` (Awareness desk) ✓.
Webapp certbar (ChromeNav CERT_GROUPS + prerender `index.html`/`cert/fi1.html`, `cb-lead` count = 4 each): Firefighter → `/cert/ff1` ✓ · Fire Inspector → `/cert/cfi` ✓ · EMT → `/cert/emt` ✓ · HazMat → `/cert/hazmat-awareness` ✓. Same four targets, both surfaces.

### L2-08 — S3 — Header height budget: webapp at-rest arithmetic reproduces 168px exactly, but the compact state sums to ≈150px by the shipped constants, not ≈138px; total permanent chrome is 232px, not 244px; static has no compact state and a different stack
Method: arithmetic from shipped CSS constants only (`webapp/app/globals.css` ≤640px blocks; `--tap:44px`; `files/site/styles.css`). No rendering/measurement available in this lane — this is constant arithmetic, stated as such.
**Webapp at rest (≤640px):** header-row = 8 top pad + 44 (tallest zone content: station chip / career door `min-height:var(--tap)`; the C4 simplified cut is 40px (mark-name corrected Oct 19, 2026; "Bc" in the original audit text is retired naming — the measurement stands), wordmark tagline `small` is `display:none` on phone) + 0 bottom = **52** · tabs = 6+6 pad + 44 (`.tab{min-height:var(--tap)}`) = **56** · certbar = 6+6 pad + 44 (`certbar a{min-height:var(--tap)}`) = **56** · heat rule `.site-header::after` = **4** (phone override; base is 6). **Total sticky header = 168px ✓** — exactly the digestion's figure; zero added height from the three-zone row is confirmed by constants (the row is still floored by the same 44px tap target as before).
**Webapp total permanent chrome:** the bottom sticky CTA's spacer is `height:calc(64px + env(safe-area-inset-bottom))` (≤860px block) → 168 + 64 = **232px** before safe-area, not 244 (244 assumed a 76px CTA).
**Webapp compact (scrolled, `data-compact="true"`):** header-row = 4 top pad + 44 (the mark steps to 32px, but **the station chip and career door keep `min-height:44px`** — no compact rule lowers them) = **48** · tabs = 2+2 + 44 = **48** · certbar = 2+4 + 44 = **50** · heat = **4**. **Total = 150px, i.e. ≈12px over the ≈138px compact figure.** The compact savings the CSS actually delivers are 18px (168→150), not 30px (168→138): the 44px tap-target floor on all three rows caps what padding trims can save. Both figures are presented; the surfaces support 150.
**Static:** different stack, no compact state exists (`data-compact` / `compact` occur 0 times in static CSS/JS). At ≤640px: header (the only `position:sticky` element; tabs/certbar are non-sticky siblings that scroll away) = 12 top pad + 44 row + 12 bottom pad + 3px ember `border-bottom` = **≈71px sticky**; Primary nav is `display:none` at ≤640px (`@media(max-width:640px){nav{display:none}}` — the classed `.tabs`/`.certbar` survive on specificity). Counting all top rows as the digestion did for the webapp: 71 + tabs 56 (6+6+44) + certbar 56 (6+6+44) = **≈183px at rest**. The V-02 budget numbers (168/138/244) are webapp numbers; they do not transfer to the static stack in either direction — static's sticky footprint is smaller, its all-rows total is larger than the webapp's 168.

---

## 3. UNIFIED HOMEPAGE STORY PARITY ×3

Method: section-by-section extraction from the three sources themselves (`webapp/app/page.tsx` by `<section>` blocks + component slots; `files/site/index.html` and `files/app/index.html` by `<main>` `<section>` splits + heading census). No canonical order imported — the table below is the three extracted orders lined up.

**Extracted orders (slot : webapp / static / app):**
1. Hero + track buttons — all three ("Pass the exam. Work the code."; tracks carry `id="tracks"` on webapp + static; the app's hero track cards are a `<nav>` without the `tracks` id)
2. Mission — all three (see L3-01)
3. Daily Size-Up (QOTD) — all three (webapp also embeds a `TutorQotd` slot inside this section)
4. Today's Mission — all three (webapp `MissionSlot` inside/after QOTD; static its own section; app its own section, preceded by two extra Desk Check slots — L3-07)
5. Everything at the Station — all three (door sets: L3-05)
6. Games band "Learn by playing" — all three, **immediately after Everything** (L3-02)
7. Play & Practice (dedicated section: Lab / Games / Flashcards / Calculators doors) — webapp ✓ · static ✓ · **app ✗** (L3-03)
8. Start where you are — all three (card sets differ: L3-06)
9. How it works — webapp ✓ ("Find it fast. Know why. Walk in ready." + 3 step cards) · static ✓ · **app ✗ as a named slot** (app comment maps it to its App section — L3-04)
10. The math, and the proof — up front — all three (review quote placement differs: L3-08)
11. The two front doors (FF-I + EMT product doors + crew card) — webapp ✓ · static ✓ · **app ✗** (L3-04)
12. Ask the Desk / tutor — webapp ✓ (`TutorDemo`, between Front Doors and Ladders) · static ✓ (own section, same slot) · app ✓ (own section, after Math — no Front Doors precede it)
13. Pathways / ladders — all three (heading wording differs on all three: L3-09)
14. Profession / "More than the exam" — all three (heading: webapp + app "More than the exam"; static "🧭 The Profession — getting in, and staying in")
15. Your career, on the record — all three
16. For the whole family — all three
17. Practicals — the hands-on half — all three
18. Built… — all three (heading: webapp "Built different, on purpose"; static + app "Built for the prevention side")
19. What's in the House — all three
20. Pricing, plainly — all three (internal shelves differ; app adds a separate "The product line" section before it)
21. Who builds this / first-reader review — webapp ✓ (two slots: "Written and reviewed by working professionals" + "What the first reader said") · static ✗ as slots (the quote lives inside slot 10 — L3-08) · app ✗ as slots (same)
22. Before you ask (FAQ) — webapp ✓ · static ✓ (same 4 questions, verified) · **app ✗** (app comment maps it to the Library page — L3-04)
23. Get the app — webapp ✗ (door only, in Everything + games band) · static ✓ (own late section: iPhone / Android / rig-and-recliner) · app — replaced by "The app — the whole Desk, in your pocket" at slot ~9.5, a different position
24. Closing — all three end on "Walk in ready. Training never stops."; webapp + static add a final CTA band "Start free. Upgrade when you're ready."; the app folds join CTAs into its finalband and has **no separate Start-free band**.

### L3-01 — CLEAN — Mission paragraph is character-identical across all three homepages
Method: extracted the M1 paragraph from each surface (tag-stripped, whitespace-normalized, entity-normalized) and diffed. All three produce the identical 258-character string: *"The Prevention Desk helps the fire service train, advance, and learn — exam prep, hands-on training, and career support built by working professionals and grounded in the code — because training never stops, and looking out for each other is part of the job."* — matching Brand Playbook M1 verbatim. Zero divergence.

### L3-02 — CLEAN — Games band sits immediately after the Everything section on all three
Method: section adjacency in the extracted orders. Webapp: Everything (section 2) → funband "Learn by playing" (section 3) ✓. Static: Everything (section 4) → "Learn by playing" (section 5) ✓. App: Everything (section 6) → "Learn by playing" (section 7) ✓. No intervening section on any surface.

### L3-03 — S2 — App homepage has no Play & Practice section — the section that gives the Lab, games, flashcards, and calculators their named doors exists on webapp + static only
Method: section census (above). Webapp §"Play & Practice": four doors (Interactive Training Lab → `/lab`; Games → `/app/`; Flashcards → `/library`; Code calculators → `/calculators`). Static §"Play & Practice": Lab / limited games / full suite / Flashcards / Code Calculators doors. App: after "Learn by playing" (which carries only two links: "🎮 Play a round" → `demo.html#demo-top`, "🧪 Open the Training Lab" → `demo.html#lab`) the next section is "Start where you are" — no Play & Practice heading, no flashcards door, no calculators door as a section. Mitigating fact, stated: the app's Everything grid still doors Play & Practice → `demo.html#demo-top`, Training Lab → `demo.html#lab`, Flashcards → `demo.html#deck-picker`, so the destinations are one tap away — but the named section that the other two surfaces give these doors (and that the placement doctrine's "flagships get a named door" rule is about) is absent on the app. The app's in-source DN-2 comment (L3-04) documents remappings for How-it-works / Pricing / FAQ / Profession — it does **not** mention Play & Practice.

### L3-04 — S2 — App homepage drops three more named story slots (How It Works, The Two Front Doors, Before You Ask) — documented in-source as deliberate remapping
Method: section census + reading the app's own HTML comment immediately before its finalband (a "technical story (DN-2)" note in `files/app/index.html`).
Missing as named slots on the app: **How it works** (the 3-step "Take the free diagnostic / See exactly where you stand / Train the system"), **The two front doors** (the FF-I and EMT Sample Pack / Guide / System doors + crew card — the homepage's main product doors), **Before you ask** (the 4-question FAQ; the app *does* carry the FAQ's answers nowhere on its homepage).
Both sides, as charged: the app file itself documents the remapping as intentional — *"How it works = 'The app — the whole Desk, in your pocket' above; Pricing, plainly = 'The product line' + the 'Pricing, plainly' section above (both door pricing.html); Before you ask (FAQ) = the Library page; the Profession = the quiet row above + the Profession door card inside Start where you are."* So the divergences are (a) real — the unified 17-step story is not slot-identical on the app — and (b) declared by the app surface itself as a deliberate device-form mapping, not an accident. The Front Doors remapping is **not** covered by the DN-2 note: no app slot stands in for the two front doors on the homepage (products live behind Pricing/Library doors).

### L3-05 — S3 — Everything grid: same 10 doors on webapp + static; the app swaps one door and two app doors are absolute web paths
Method: door-grid extraction from all three Everything sections (labels + hrefs).
Webapp and static label sets are **identical** (10): Daily Size-Up · First-Due Samples · Guides & Exam Systems · Play & Practice · Training Lab · Flashcards · Run the Numbers · Ask the Desk · Practicals · Get the App.
App (10): same first nine labels, but door 10 is **"👤 Join the Desk — free" → `profile.html`** instead of "Get the App" (a sensible in-app swap — stated, not faulted). Target divergences worth recording: app "🧮 Run the Numbers" → `href="/calculators"` and "🧰 Practicals" → `href="/practicals"` are **absolute webapp paths** inside the app surface (the app has no calculators or practicals page of its own; they resolve only if the webapp is mounted at the domain root beside the app). Static "💬 Ask the Desk" → `../app/tutor.html` crosses from the site surface into the app folder (the file exists: `files/app/tutor.html`). Webapp "💬 Ask the Desk" → `/profile#ask-the-desk`. Three surfaces, three different Ask-the-Desk targets — each internally plausible, none identical.

### L3-06 — S3 — "Start where you are" card sets diverge: the app drops the "No cert yet" beginner card and carries 7 cards vs 4
Method: card extraction from the Start section on all three.
Webapp + static (identical 4): No cert yet — just looking? · Headed to the academy? · EMT class coming up? · Switching to prevention?
App (7): Headed to the academy? · EMT class coming up? · Switching to prevention? · **🎓 Cadet** · 🧭 The Profession · 🏢 For departments & training officers · 💚 Help Now. The app is the only surface whose Start section doors to Cadet (see L1-09) — and the only one missing the "No cert yet — just looking?" card, i.e. the exact beginner the Cadet build was for. Both facts from the same extraction.

### L3-07 — S4 — App-only extra slots: two Desk Check sections and "The product line"
Method: section census. The app carries two no-heading Desk Check slots between its QOTD section and Everything (webapp/static carry the Desk Check material inside the Math/proof section), and a "The product line" section immediately before "Pricing, plainly" that neither other surface has. Order noise, not missing content.

### L3-08 — S3 — The Codie Harrington review: quote is byte-identical on all three, but it sits in a different slot on the webapp vs static/app
Method: quote extraction + position mapping (offsets vs section heads). The quote core (extraction window around "An excellent resource… — Codie Harrington, preview tester / Printed verbatim, with her permission. / Codie prepped with a preview of the Desk, then passed her ICC Fire Inspector I exam.") is **identical on all three surfaces** — the quote itself was not touched anywhere.
Placement: **webapp** — dedicated late-story slots after Pricing ("Written and reviewed by working professionals" + "What the first reader said", before the FAQ). **Static** — no dedicated slot; the quote sits at the tail of "The math, and the proof" section, immediately before "The two front doors". **App** — same early position as static (tail of Math/proof, immediately before "Ask the Desk"). One story, two different placements for its only social proof.

### L3-09 — S4 — Slot heading wording diverges on three shared slots
Method: heading census. Pathways slot: webapp "Two ladders, one Desk" · static "🗺️ The pathways — every certification, one desk" · app "Two pathways, one desk" — three wordings for one slot. Built slot: webapp "Built different, on purpose" · static/app "Built for the prevention side". Profession slot: webapp/app "More than the exam" · static "🧭 The Profession — getting in, and staying in". Slots align; names don't.

### L3-10 — S2 — Webapp homepage doors six links to `/app/`, a route the webapp itself does not contain
Method: href census of `webapp/app/page.tsx` + route/redirect/prerender check.
Six homepage links point at `/app/`: the Everything doors "🎮 Play & Practice — in the Desk app" and "📱 Get the App", the games band's "🎮 Play a round", the Play & Practice section's games door, and two "What's in the House" list items (limited games; Lookup Racer/crossword). The same href is used on cert pages too (`/cert/[slug]`, hazmat, driver-operator: "Start the 10-question sprint — in the Desk app →").
Against the webapp surface alone, `/app/` is dead: there is **no** `webapp/app/app/` route, **no** `/app` entry in `next.config.ts` redirects (only /faq, /support, /contact, /buy, /plus), and **no** prerendered page for it in `.next/server/app/`.
Both sides: the bake contains a full app surface (`views/app/`) whose natural mount point is `/app/` — if the consolidated deploy mounts it there, every one of these links resolves, and the static site's `../app/tutor.html` door (L3-05) presumes exactly that sibling layout. From the local surfaces this lane may audit, the mount is **unverifiable** (the live build is behind a password gate this lane has no access to, by design). Graded S2 on the webapp-surface evidence, with the deploy-mount condition stated: if `/app/` is not mounted in production, the homepage's games/app doors 404.

---

## 4. APP CORNER DOORS

### L4-01 — CLEAN — Every app page's footer carries BOTH Corner doors as separate anchors with correct targets
Method: footer anchor extraction over **all** app pages — source `files/app/*.html` (13 pages) and bake `views/app/*.html` (12 pages).
Every page, both copies: "First responder mental health resources — Mental Health Corner →" → **`wellbeing.html`** and a separate "Help Now →" → **`help-now.html`**. 13/13 source, 12/12 bake, no exceptions, no page where one door substitutes for the other (including on `wellbeing.html` and `help-now.html` themselves).

### L4-02 — S3 — The bake's app surface is missing `tests.html`
Method: directory census. Source app = 13 HTML pages; bake app = 12. The missing page is `tests.html` (its source footer is correct per L4-01). Every other source page is present in the bake. Whether the exclusion is intentional cannot be determined from the surfaces; the deployed-from-bake app would simply not have the tests page.

### L4-03 — CLEAN — `wellbeing.html` doors to Help Now are present and multiple
Method: full anchor census of `files/app/wellbeing.html` (bake identical in links). Three distinct doors to `help-now.html`: body link "The full Help Now page →", the door card "🆘 Help Now — The crisis lines and first-responder li…", and the footer "Help Now →". Same on `files/site/wellbeing.html` (which additionally doors to `mh-resources.html`, a page the app surface doesn't carry).

### L4-04 — CLEAN — Commerce census over `wellbeing.html` raw bytes: zero
Method: strip-nothing byte counts over the raw files (`files/app/wellbeing.html` 7,839 bytes; bake copy 7,881; `files/site/wellbeing.html` 8,384). Counts on the app wellbeing (site identical): `$` 0 · `buy` 0 · `price` 0 · `PLUS` 0 · `checkout` 0 · `lemonsqueezy` 0 · `shop` 0 · `Pricing` 0 · `products` 0 · `sign up`/`signup` 0 · `Join` 0. The Mental Health Corner sells nothing inside itself — the Brand Playbook's one register exception holds on the page itself.
Precisely stated furniture: the app wellbeing page carries **no top nav and no bottom nav at all** (quiet surface; body class `tier-visitor quiet`); its non-Corner links are the footer row only (`library.html` "Members, Glossary & FAQ", `departments.html`, mailto, `help.html`, `/legal`) plus the Help Now doors. None is a commerce CTA.

### L4-05 — CLEAN (census as charged) — Crisis numbers: exactly which are on `wellbeing.html` vs only on `help-now.html`
Method: visible-text + `tel:`/`sms:` href census on both pages, app surface (site pages carry the identical number sets — verified).
**On `wellbeing.html` itself:** **988** — Suicide & Crisis Lifeline, call or text 988, chat 988lifeline.org (`tel:988` ×3) · **Crisis Text Line** — text HOME to **741741** (`sms:741741` ×2) · **Veterans Crisis Line** — dial 988 then press 1, text **838255** (`sms:838255`), chat veteranscrisisline.net. That's the complete set: three lines.
**Only on `help-now.html`:** **SAMHSA National Helpline 1-800-662-HELP (4357)** (`tel:+18006624357`) + TTY **1-800-487-4889** · **Fire/EMS Helpline (NVFC Share the Load) 1-888-731-FIRE (3473)** (`tel:+18887313473`) · **Safe Call Now (206) 459-3020** (`tel:+12064593020`). Help Now carries the wellbeing three *plus* these.
**On neither page:** 911 appears nowhere on either Corner page (count 0 on both) — recorded as a census fact, not graded: both pages are crisis-line pages that door to each other, and wellbeing's three lines are the primary US crisis lines.

---

---

## Cross-check against the prior integration recheck (read only after the findings above were drafted)

Source: `hidden_files/integration-recheck/Recheck - Integration - 2026-10-19.md`. **Different build point:** the recheck ran at git HEAD `8a49ed6` against a live Vercel deployment; this lane ran at HEAD `f8dd5c5` against local surfaces only. Small numeric differences (e.g. wellbeing byte sizes: recheck 7,947 bake / 7,905 source; this lane 7,881 bake / 7,839 source) are consistent with the different HEAD and are not treated as disagreements.

**Agreements (independent methods, same results):**
- Cadet hub body buy doors = 0 on both surfaces, with the same chrome caveat (2 chrome `products.html` links on the static page) — recheck §10 = L1-05.
- Safeguarding line verbatim on both hub surfaces — §10 = L1-04.
- Cadet tab first (webapp + static) — §10 = L1-09 (first half).
- AuthNav: one state-aware control in source; **empty in server-rendered markup** until hydration; signed-in rendered state not run by either lane — §11 = L2-01 + L2-02.
- Webapp at-rest header arithmetic = **168px** with the identical breakdown (52 + 56 + 56 + 4) — §7 = L2-08 (first part).
- Story parity spine: games band immediately after Everything on all three; M1 verbatim on all three; Codie review rides inside Math & proof on static + app and is a standalone late slot on webapp; webapp founder block before the review; static's extra "Get the app" section; app's extra "The product line"; heading-wording variants — §6 = L3-01, L3-02, L3-07, L3-08, L3-09.
- App Corner: wellbeing commerce census = 0; crisis numbers split (988 / 741741 / 838255 on wellbeing; the other four only on help-now); footer Corner doors correct on every app page — §3 = L4-01, L4-04, L4-05.

**Disagreements / differences — preserved, not averaged:**
1. **App Play & Practice section (L3-03, S2 here).** The recheck's §6 spine lists the games position as verified on all three, noting parenthetically "(Learn by playing + Play & Practice on webapp/static; Learn by playing band on app)". It records the same surface fact but does **not** count the missing Play & Practice section as a deviation. This lane does (S2): the section is the named door for Lab/games/flashcards/calculators on the other two surfaces, and the app's DN-2 note never mentions it. The fact is agreed; the grading is not.
2. **App How It Works (part of L3-04).** The recheck treats the app's "The app — the whole Desk, in your pocket" section as the How-it-works slot *verified* via the DN-2 mapping. This lane reports the named slot as absent-with-mapping-documented. Same fact, different verdict framing; both preserved.
3. **`/app/` liveness (L3-10, S2 here).** The recheck's live probe (§1) found `GET /app/` → 308 → `/app` → the 401 gate page on deployment `dpl_7NWxta…` — i.e. at HEAD `8a49ed6` the deployed estate **does** mount something at `/app/`. That evidence cuts against the worst case of L3-10 for that deployment. It does not change this lane's surface finding (no route/redirect/prerender in the webapp at `f8dd5c5`), and this lane could not probe the live gate by design. Disagreement is methodological (live probe vs local-only) and versioned (different HEAD); both records stand.
4. **Bake app page count (L4-02, S3 here).** The recheck notes in passing "(13 in files/app, incl. tests.html)" against 12 baked pages without flagging it. This lane flags the missing `tests.html` in the bake as S3.
5. **Coverage the recheck does not have** (no contradiction — different charge): the certbar lead census and the brief's stale 212 expectation (L2-07); the static career door's single-href behaviour (L2-03); the compact-state arithmetic 150 vs 138 (L2-08); the static header stack (L2-08); app Cadet absence from navs (L1-09); Start-card and Everything door-set divergences (L3-05, L3-06); the 911 absence on both Corner pages (L4-05).
6. **Kids Corner href precision:** the recheck's §6 "Kids Corner door href: webapp `/start-here#kids-corner` exactly" refers to the **homepage Family-section door** — verified here too (all three homepages carry the fragment on that door). This lane's L1-07 concerns the different **Cadet hub teen bridge**, which omits the fragment. No conflict; the two doors behave differently, which is itself worth the record.

## Summary counts
- CLEAN verdicts: L1-01, L1-02, L1-04, L1-05, L1-06, L1-07, L2-01, L2-04, L2-06, L2-07 (targets), L3-01, L3-02, L4-01, L4-03, L4-04, L4-05.
- S1: none. S2: L3-03, L3-04, L3-10. S3: L1-09, L2-03, L2-05, L2-08, L3-05, L3-06, L3-08, L4-02. S4: L1-03, L1-08, L2-02, L3-07, L3-09 (+ S4 notes inside L1-07, L2-04).
- No fixes made anywhere in this lane. No gate password sought or used.
