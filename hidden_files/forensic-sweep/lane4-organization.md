# Forensic Sweep — Lane 4: Organization / IA

**Date:** Mon Oct 19, 2026 · **Repo:** `goals/side-business-red-tag-prep-exam-products` @ HEAD `95a486d`
**Surfaces:** webapp (`webapp/app/page.tsx` + route tree), static site (`files/site/*.html`), app/PWA (`files/app/*.html`)
**Method:** committed source only (`git show HEAD:` / `git grep HEAD` — working tree has a concurrent gated-launch lane; the 5 dirty files are records/crons, no homepage source is dirty). Full link-graph BFS from each homepage (href census per page, chrome separated from body), heading/section-order extraction by byte offset, label→destination census for every flagship, games/Lab inventory census for the kid-games law. **Live check:** `https://the-prevention-desk.vercel.app` returns **401 on every route tested** (`/`, `/cert/ff1`, `/products`, `/start-here`, `/lab`, `/help`, `/profession/wellbeing`) — the gated soft-launch wall (gate proxy at HEAD + untracked gate API in the working tree). Live page content is therefore **not fetchable by this lane**; all IA verdicts rest on committed source, which is the gate's own content. Coordinator: re-verify live behind the gate if a live pass is wanted.
**Doctrine applied:** Placement Doctrine 6 Articles; Homepage Composition Checklist (Chat Reconciliation Audit §4, pinned per that record); ruled homepage story: four track buttons → Station hero → mission M1 verbatim → Everything at the Station (10 named doors) → games band → career record (incl. resume door) → Kids Corner door → "Walk in ready. Training never stops."; FIRE INSPECTOR button lands CFI-first **by Eric's ruling — not re-flagged** (Addendum A in-body sibling doors verified instead).

**Severity counts: S1 = 1 · S2 = 3 · S3 = 8 · S4 = 5**

---

## 1. SECTION ORDER — the three homepages

Ruled order (subsequence): **tracks → hero → mission M1 → Everything (10 doors) → games band → career record → Kids Corner door → close.**

### Webapp `/` (section order, by source offset)
trackbar (FIREFIGHTER→/cert/ff1 · EMT→/cert/emt · HAZMAT→/cert/hazmat-awareness · FIRE INSPECTOR→/cert/cfi) → hero "Pass the exam. Work the code." + Station line → proof strip + "Beyond the front doors" note → **welcome + "Our mission" (M1 verbatim ✓)** → Daily Size-Up (QOTD + Today's Mission) → **Everything at the Station (11 doors — see S4-1)** → Start where you are → How it works → The math and the proof → The two front doors → Learn by playing → Play & Practice → Two ladders (pathways, all 9 desks) → More than the exam (Profession · Corner · Officers · Departments) → **Your career, on the record** (Profile · Resume · Interviews) → **For the whole family (Kids Corner → /start-here)** → Practicals → Built different → What's in the House → Pricing, plainly → review → Before you ask → **close "Walk in ready. Training never stops."** → Start free band.

### Static `index.html`
Primary nav + tabs + certbar → trackbar (same 4 destinations, `.html`) → hero → app promo → proof strip → beyond-front-doors note → **"Our mission" (M1 verbatim ✓)** → Built for the prevention side → Daily Size-Up + Today's Mission → **Everything at the Station (exactly the ruled 10 doors ✓)** → Start where you are → How it works → Math/proof → Two front doors → Learn by playing → Play & Practice → **Ask the Desk (standalone section)** → Pathways (9 desks) → The Profession (incl. Corner · Officers · Departments) → **Your career, on the record** → **Kids Corner → start-here.html** → Practicals → What's in the House → Pricing, plainly → Before you ask → **close** → **"Get the app" section AFTER the close (S4-2)**.

### App `index.html`
Header nav → trackbar (same 4 destinations; inspector/hazmat land on webapp `/cert/*`) → hero + welcome line → **Start where you are (BEFORE mission — S2-3)** → Desk Check / streak / Today's Mission → proof strip → beyond-desks note → **"Our mission" (M1 verbatim ✓, but 5th block)** → **Everything at the Station (10 doors, different set — S3-7)** → Math/proof → The Daily Size-Up → Learn by playing → The app — the whole Desk → Ask the Desk → Two pathways (9 desks) → Practicals → **Your career, on the record** → **Kids Corner → start-here.html** → Built for the prevention side → The product line → What's in the House → **close**. **No "Pricing, plainly" section and no quiet Corner/Departments row (S2-3).**

### Divergences (summary)
1. Games band is **not** immediately after Everything on any surface — Start / How-it-works / Math / Two-front-doors intervene (W, S); Math + Daily intervene (A). All three agree with *each other*, none matches the ruled sequence. → **S2-2**
2. App puts Start-where-you-are + member furniture **before** the mission; W/S put mission 3rd. → **S2-3**
3. App lacks Pricing + quiet-row sections; static adds a post-close Get-the-App section; webapp inserts Daily Size-Up between Mission and Everything (member furniture preserved per Signal Colors record — noted, not graded).

---

## 2. TAP TABLES (taps from homepage; body door first, chrome in parentheses)

| Flagship | Webapp | Static | App |
|---|---|---|---|
| FF-I | 1 (track/certbar/pathways) | 1 (certbar/pathways) | 1 (pathways→webapp) |
| FF-II | 1 | 1 | 1 (pathways) |
| Driver/Operator | 1 (certbar/pathways) | 1 | 1 (pathways) |
| FI-I | 1 | 1 | 1 |
| FI-II | 1 | 1 | 1 |
| CFI | 1 (track button — ruled landing) | 1 (ruled) | 1 (ruled) |
| EMT | 1 (track) | 1 (track) | 1 (track) |
| HazMat Awareness | 1 (track) | 1 (track) | 1 (track) |
| HazMat Operations | 1 (certbar/pathways); 2 via track→Awareness body | 1; 2 via track | 1 (pathways) |
| Products | 1 `/products` | 1 `products.html` | 1 `pricing.html` (labelled Pricing) |
| PLUS | 1 `/products#plus` (own Everything door) | 1 `members.html` (Membership tab / What's-in-the-House) | 1 `pricing.html` ("bundles & PLUS"); PLUS Bay itself in `library.html` |
| Play & Practice / games | 1 → `/app/` (leaves surface, S3-6) | 1 `games.html` | 1 `demo.html#demo-top` (anchor lands above games, S3-7) |
| Training Lab | 1 `/lab` | 1 `lab.html` | 1 `demo.html#lab` |
| Tutor (Ask the Desk) | 1 `/profile#ask-the-desk` (anchor verified in profile page; signed-out clicks route to `/#tutor-demo` via ProfileDoorLink) | **2 via mislabelled door (S2-1)**; profile branch dead-ends | 1 `tutor.html` |
| Departments | 1 `/departments` (body card) | 1 `departments.html` | 1 (nav + body) |
| Kids Corner / Division | 1 `/start-here` | 1 `start-here.html` | 1 `start-here.html` |
| Mental Health Corner | 1 `/profession/wellbeing` | 1 `wellbeing.html` | **NO DESTINATION (S1-1)** |
| Help | 1 `/help` (footer) | 1 `help.html` | 1 `help.html` (footer) |
| Profile | 1 `/profile` | 1 `profile.html` | 1 `profile.html` |
| Resume help | 1 `/profession/success/resume` | 1 `resume.html` | 1 → webapp resume (cross-surface, labelled "Continues on the website") |

**Worst offenders:** (1) App Mental Health Corner — no page exists on the surface; (2) Static tutor — 2 taps through a door labelled "Ask the Desk" that lands on Membership; (3) everything else is 1 tap (2 only for HazMat Ops via the track-button path, with a 1-tap certbar/pathways alternative on W/S).

---

## 3. FINDINGS

### S1
**S1-1 — App surface: the Mental Health Corner has no home, and a door bearing its name points at the crisis subpage.**
Every app page's footer (12/12 `.html` files) renders `First responder mental health resources — Mental Health Corner →` with `href="help-now.html"` — the Help Now crisis-lines page. Static and webapp use the identical label for the Corner *home* (`wellbeing.html` / `/profession/wellbeing`) and carry Help Now as a separate door. The app has no wellbeing/Corner page at all; its only body door is "💚 Help Now" (Start section). A flagship is orphaned on one surface and its named door misdirects — the exact "a mention is not a door" failure, on the one section whose charter demands clarity. *Cure (proposed): give the app a Corner home (native page or a labelled door to the webapp Corner) and point the footer label at it, keeping Help Now as its own door.*

### S2
**S2-1 — Static homepage: "Ask the Desk" is three doors to three destinations, two of which are not the tutor.**
Everything-at-the-Station door `💬 Ask the Desk` → `members.html`; the standalone Ask-the-Desk section's `Ask the Desk →` → `profile.html`; cert pages + members page use the same label → `../app/tutor.html` (the real tutor). `profile.html`'s href census contains **no** tutor link, so the profile branch dead-ends for the labelled purpose; the members branch reaches the tutor only on tap 2. Same label, three destinations, on the primary path of a flagship. *Cure: point both homepage Ask doors at `../app/tutor.html` (as cert pages already do).*
**S2-2 — Games band does not follow Everything at the Station on any surface.**
Ruled sequence is Everything → games band. Built: W and S insert Start-where-you-are, How-it-works, Math/proof and The-two-front-doors between them (games at section ~12–13); A inserts Math/proof + Daily Size-Up. The surfaces agree with each other but not with the ruled story (One Story holds; Eye-Path/ruling does not). *Cure: move the Learn-by-playing/Play & Practice band directly after Everything on all three, or re-rule the sequence in the Design record so the checklist matches the build.*
**S2-3 — App homepage breaks the ruled order at the top and omits two ruled blocks.**
Start-where-you-are + Desk Check/Today's Mission run **before** "Our mission" (mission is the 5th block; W/S: 3rd, directly after hero). The app home also has no "Pricing, plainly" section and no quiet Corner/Departments row (Departments appears early, inside Start; Corner absent — see S1-1). *Cure: reorder app home to tracks → hero → mission → Everything, and add the pricing + quiet-row blocks in app form.*

### S3
**S3-1 — Nav parity: three different top-nav sets.** Webapp tabs (6): Products · The Profession · Training Lab · The Daily Size-Up · My Library · My Profile. Static: primary nav (10): Home · Products · First-Due Samples · Membership · Play & Practice · Code Calculators · FAQ · About · Contact · Help & Contact, **plus** tabs (5): Products · The Profession · The Daily Size-Up · Get the App · My Profile. App top nav (6): Home · Pricing · Demo · Library · Departments · Profile. Only Products≈Pricing and Profile are common. Lab is a top tab only on webapp; Library is absent from static nav entirely; Departments is top+bottom nav only in the app; Get the App is a tab only on static. *Cure: one canonical tab set in the Design record, surface adaptations listed explicitly.*
**S3-2 — Static bottom nav is dead code.** `files/site/bottomnav.js` defines the mobile bottom bar (Home · Products · QOTD · App · Profile) and is precached by `sw.js`, but **no static page includes the script** (`git grep bottomnav` over `files/site/*.html` = 0 hits) — the static surface has no bottom nav at HEAD, while the app's bottom nav is baked into every page. *Cure: include it or delete it; don't precache an unshipped nav.*
**S3-3 — "First-Due Samples": same label, three destinations.** Static → `sample-pack.html` (dedicated page); webapp → `/products#samples` (anchor on Products); app → `library.html` (samples as a library section). *Cure: pick one canonical home per surface type and label the others as what they are.*
**S3-4 — Static carries two competing help/contact doors.** Header nav places `Contact` (→ `contact.html`) immediately beside `Help & Contact` (→ `help.html`); both pages exist and cross-link. Webapp collapsed this to one `/help` with `/contact`→`/help` 307 redirect (next.config.ts, with `/faq`, `/support`, `/buy`, `/plus` aliases — clean); app has help only. *Cure: retire `contact.html` into `help.html` with a redirect stub, as `advice.html` was retired.*
**S3-5 — Dead-end bodies (chrome rescues, body offers no contextual "what next").** Static body-link census (header/footer/nav stripped): `about.html` 1 body link (app only), `faq.html` 1 (app), `calculators.html` 1 (app), `flashcards.html` 1 (profile), `posters.html` 1 (app), `timed-test.html` 1 (app), `updates.html` 1 (app), `interviews.html` 2, `glossary.html` 2, `mh-resources.html` 1 (contact; Corner stand-down is deliberate, but the body itself offers no onward door). Webapp: `/legal` body has **0** links. Article 6 ("Every Surface Answers What Next?") fails at body level on these. *Cure: one contextual next-door block per page (NextPath pattern) — not more chrome.*
**S3-6 — Webapp Play & Practice / Flashcards doors leave the surface or the name.** Everything door `🎮 Play & Practice` and the games band's "Play a round" → `/app/` (the PWA, outside the webapp route tree); there is no webapp games hub. `🃏 Flashcards` door → `/library` (no flashcards-named destination). Destinations work, but neither door lands on a page that bears its name on its own surface. *Cure: a webapp `/practice` (games) hub page, or rename the doors to name the app explicitly (static cert pages already print "(Continues on the website)" honesty lines for this pattern).*
**S3-7 — App Everything door set + Play anchor.** App's 10 doors substitute `👤 Join the Desk — free` for the ruled PLUS and Get-the-App doors (PLUS has no named door in the app's Everything; Get-the-App is rationally absent in-app, but the substitution is unrecorded), and `🎮 Play & Practice` → `demo.html#demo-top` lands at the demo's top, above the games (Lab's `#lab` anchor is exact). *Cure: record the app door-set variant in the checklist; anchor Play to the games section of demo.*
**S3-8 — `/kit/ff1` has no Products door.** Webapp `/products` links only `/kit/fi2`; `/kit/ff1` is reachable via the owner-only Library link (`lib/library.ts`) + sitemap. Asymmetric with FI-II, whose kit is a public Products door. Deliberate concierge gating explains the library path, not the products asymmetry. *Cure: add the FF-I kit door beside FI-II's on /products, or record the asymmetry as ruled.*

### S4
**S4-1 — Webapp Everything has 11 doors vs the ruled 10** (adds `⭐ Prevention Desk PLUS` as its own door; static/app fold PLUS elsewhere). Count divergence, not a burial.
**S4-2 — Static close is not last:** a "Get the app" section (install instructions) renders **after** "Walk in ready. Training never stops." + "Start free" band.
**S4-3 — Adjacent overlapping department doors** (W + S home): `🏢 Officers & Departments` (→ officers) and `🏛️ For Departments` (→ departments) sit side-by-side in the same section with near-identical promises (crew seats $69/seat appears in both blurbs).
**S4-4 — Naming nits:** certbar "Firefighter 1 / Firefighter 2" (arabic) vs body "Firefighter I / II" (roman) on W + S; static bottomnav (unshipped, S3-2) labels the Daily Size-Up "QOTD"; app footer compresses three destinations into one link labelled "Members, Glossary & FAQ" → `library.html` with no fragment (the three sections do exist on that page).
**S4-5 — App `tests.html`** (automated test runner) is reachable only by typing the URL, carries no noindex, and is not in any nav — a dev utility on a customer surface (see §4 judgment list).

---

## 4. ORPHAN ROUTES — full census

**Static (56 pages):** BFS from `index.html` reaches every content page in ≤2 taps (all 41 homepage-linked pages at 1; `hazmat-awareness-test-day`, `hazmat-erg-drill`, `hazmat-practicals`, `kit-ff1`, `kit-fi2`, `mh-resources`, `one-pager`, `posters`, `seat-assignment`, `study-plan`, `timed-test`, `watch-outs` at 2). Unreached, with judgment: `404.html` (deliberate), `offline.html` (service-worker fallback, deliberate), `advice.html` (meta-refresh redirect stub → `inspector-career.html`, deliberate — but it **is** in `sitemap.xml`, a stub in the sitemap is a nit for the SEO lane).
**App (12 pages):** all reachable ≤2 (`qotd-archive` via library/profile at 2). Unreached: `tests.html` — dev utility, judgment: should be excluded/noindexed at deploy (S4-5).
**Webapp (45 route patterns):** all content routes reachable from home in ≤2 via body + layout chrome (ChromeNav tabs + certbar + footer). Utility/email-link routes, listed separately by judgment: `/account-deleted` (post-delete landing), `/auth/confirm` (email link), `/reset-password` (email link; `/forgot-password` itself is doored from `/login` + `/help`), `/login` + `/signup` (AuthNav doors), `/qotd/archive` (PLUS-gated, doored from home + `/qotd`), `/lab/[activity]` (doored from `/lab`), `/practice/[cert]` + `/sim` + `/system` (doored from cert pages, library, profile), `/kit/ff1` (owner-library door only — S3-8). Alias redirects `/faq /support /contact /buy /plus` → real doors (next.config.ts) — clean, no orphan-by-guessing.

## 5. BURIED TREASURE — verification (check #6)

- **Lab:** named door in Everything on all 3 homepages (1 tap) **and** in-body on **all 9 static cert pages** ("Open this pathway's Lab →" / "Open the Training Lab →" — anchored `#lab-ff`/`#lab-emt`/`#lab-do` on FF/EMT/D-O, unanchored on inspector + HazMat pages, a nit) and on all webapp cert pages (`/lab`, D/O anchored `/lab#lab-do`). Prior sweep's "Lab missing from inspector/HazMat cert pages" = **CURED on static + webapp**. App has no cert pages (desks live in demo/webapp) — Lab door is `demo#lab`.
- **Practicals hub:** 1 tap from all 3 homepages; in-body "Open the Practicals hub →" on all 9 static cert pages; webapp hub (`/practicals`) rows door every desk incl. HazMat subpages (test-day / practicals / erg-drill at 2 taps from home).
- **Profession hub:** 1 tap from all 3 homepages (tabs/body); its child doors (Road In, Success, resume, interviews, inspector-career, wellbeing, Start Here) reachable at 2.
- **Tutor:** home doors per §2 (static flawed, S2-1); cert-level: all 9 static cert pages carry a named in-body "Ask the Desk — the Desk's tutor" section → `../app/tutor.html` ✓; webapp cert pages → `/profile#ask-the-desk` ✓.
- **Resume help:** named door in the career block on **all 3 homepages** (prior "buried/absent" = **CURED**).
- **Departments:** named door on all 3 homepages (prior "absent on 2 of 3" = **CURED**).
- **CFI sibling doors (Addendum A):** webapp `NextPath` renders in-body sibling doors on all 6 slug desks (CFI's are full `doorlink` doors to FI-I + FI-II); dedicated D/O + HazMat pages carry in-body sibling links; static cert pages carry the NEXTPATH block. The ruled CFI-first landing itself is **not** flagged, per instructions.

## 6. KID-GAMES PLACEMENT LAW — census (check #7)

**Verdict: CLEAN — zero kid games built or listed outside Kids Corner / Division surfaces.**
Method: estate-wide grep (`junior|kids corner|sparky|kid…game|stop, drop…`) over customer surfaces + full title census of every game inventory: static `games.html` headings (Mini-Exam, Flashcards, Tab & Find, Spot the Violation, 2× Fire Code Crossword, Word Search, Games-by-track sprints for FI-II/FI-I/FF-I/FF-II/CFI/EMT, Lab, PLUS Archive), static `lab.html` + webapp `/lab` LAB-13 sections (Firefighter Label-the-Gear · EMT Gate Circuit · D/O apparatus · Radio Reports · Anatomy Lab), app `demo.html` headings (diagnostic, timed modes, Tab & Find, Spot the Violation, Flashcards, Lab packs, Radio Reports, Anatomy, HazMat Practicals). **Every listed game is an exam-track game; no kid-named or kid-directed game, listing, or placeholder appears in any Play/Lab inventory.** Kids mentions exist only where the law puts them: the homepage Kids Corner doors (all 3 → Start Here), `start-here` pages (all 3), Profession hub doors, and the safeguarding line ("Accounts are for adults (18+)…") on profile/legal/signup. The Start Here pages label Kids Corner / Junior Firefighter **"In preparation"** in their own card, state the Desk runs no junior program and can't enroll, and promise nothing for sale — honest pointers, exactly as required.

## 7. DEAD-END PAGES (check #8)
No page traps a user (chrome + "Back to the Station" brand door exist on every non-Corner page; Corner pages carry their reduced, deliberate chrome with index/profession/wellbeing cross-doors). Body-level dead ends are S3-5. The CFI dead-end cited in prior sweeps is cured (Addendum A doors, §5). Webapp `/legal` is the single zero-body-link page. App `qotd-archive.html` body offers only Home links (nav rescues).

---

## 8. TWO-FIND DISCIPLINE — per section (Addendum, Eric Oct 19 ~1:59 PM)

Format: **TOP** = single best-organized element · **WHY** = the element that doesn't belong / earns nothing / confuses ("none" stated explicitly where honest).

### Homepage story blocks
- **TOP:** Everything at the Station — one named door per flagship, same door names on all three surfaces; it is the checklist's core and it exists everywhere.
- **WHY:** The two-front-doors block (FF-I + EMT product cards with prices) sitting between "How it works" and the games band — a sales block interrupting the story the ruling sequenced (and the direct cause of S2-2's displacement).

### Tracks (four buttons + certbar + pathways)
- **TOP:** The four track buttons themselves — identical names, order, and landing logic on all three surfaces; FIRE INSPECTOR→CFI is the ruled landing and its Addendum A sibling doors are in-body on every inspector desk.
- **WHY:** The certbar *also* listing all 9 desks directly under the track buttons on W/S — two competing track systems stacked within the first screen (buttons say "pick a track," certbar says "skip the track"). One of them is chrome doing the other's job.

### Desks
- **FF-I:** TOP — anchored Lab door (`lab.html#lab-ff`) + Practicals-hub door + NextPath, the fullest door set of any desk. WHY — none found; this desk is the template the others should match.
- **FF-II:** TOP — NextPath points *up* to Driver/Operator and *across* to FI-I, the only desk whose pathway door names both ladders. WHY — its Lab door shares FF-I's `#lab-ff` anchor while claiming "the same gear its sheets examine" — the LAB-13 cross-listing note exists on the Lab page but not on this desk, so the shared anchor reads as a mistake.
- **Driver/Operator:** TOP — honest build-order framing with Desk List join instead of a fake storefront. WHY — a full "Ask the Desk" tutor section on a desk whose written bank is in development: the tutor door promises exam help the desk itself says isn't built yet.
- **FI-I:** TOP — NextPath prices the whole inspector climb in one paragraph ($236 all-in owner path) — the best "what next, what will it cost" door on any desk. WHY — Lab door is the generic unanchored `lab.html` while FF/EMT/D-O desks get pathway anchors; inspector Lab content "builds on the same engines" is the vaguest door copy on any cert page.
- **FI-II:** TOP — the kit concierge door (`/kit/fi2` from Products + desk) — the only desk with a public kit door (see S3-8 for the asymmetry it creates). WHY — an outbound ICC shop link (`shop.iccsafe.org/fire-inspector-ii.html`) in the desk's link set: the only desk that doors a user off-estate mid-pathway.
- **CFI:** TOP — Addendum A full sibling doors (FI-I →, FI-II → as `doorlink` doors, not inline mentions) — the cured dead-end is now the model for ruled-landing + sibling-door pattern. WHY — none found at IA level (the CFI-I-pipeline vs 1030-desk naming question belongs to the content/pricing lanes, not organization).
- **EMT:** TOP — anchored Lab door (`#lab-emt`, Gate Circuit) matching its practicals story (BVM/Oxygen stations named in the pairline). WHY — none found; door set mirrors FF-I's template.
- **HazMat Awareness:** TOP — the richest sub-door set of any desk (Test Day · Skill Sheets/Practicals · ERG Drill, all in-body, all live) — a flagship with its whole sub-estate doored. WHY — none found.
- **HazMat Operations:** TOP — in-body doors to Practicals + Lab + Awareness sibling despite being in-development; it borrows Awareness's estate honestly instead of faking its own. WHY — its pathway door names FF-I/FF-II/Awareness but the desk's own practicals/test-day are "in development" with no named door back to the Awareness practicals that *are* live (the hub covers it at 2 taps; the desk page doesn't say so).

### Products
- **TOP:** Samples living on the Products page itself (`/products#samples`, 3 sample-pack doors) — proof before price, one tap from home on W/S.
- **WHY:** The one-pager door riding on Products (and Departments, and Officers) — a print artifact with three doors and no audience named on any of them; it reads as an internal document that escaped.

### PLUS
- **TOP:** Webapp's Everything door (`⭐ Prevention Desk PLUS → /products#plus`) — PLUS is the only flagship besides the tracks with its own named door inside Everything on any surface.
- **WHY:** PLUS has no consistent home: `/products#plus` (W), `members.html` (S), pricing page + a "PLUS Bay" inside `library.html` (A). Three surfaces, three answers to "where does PLUS live" (see S3-3 family).

### Play / Lab
- **TOP:** The Lab's LAB-13 pathway organization — every activity listed inside the pathway it teaches, identically on static `lab.html` and webapp `/lab`; the kid-games boundary is printed in the map's own design record and honored in the build (§6).
- **WHY:** Webapp's Play door exiting to `/app/` (S3-6) — Play is the one flagship the webapp refuses to house, so its door is a forwarding address while every other flagship gets a room.

### Tutor
- **TOP:** Cert-page tutor sections (all 9 static desks, named "Ask the Desk — the Desk's tutor" with a direct button) — the tutor is doored at the exact moment of need, after the sample autopsy.
- **WHY:** The static homepage's Ask doors (S2-1) — the flagship's own front door is the only place its label doesn't lead to it.

### Departments
- **TOP:** Departments is now doored on all three homepages + app top/bottom nav — the prior sweep's "exists only in the app" gap is fully cured.
- **WHY:** The side-by-side `Officers & Departments` / `For Departments` pair (S4-3) — two doors, overlapping blurbs, adjacent placement; a department buyer cannot tell which one is theirs.

### Kids Corner / Division
- **TOP:** The Start Here page itself — adult pathways (FEMA IS, CERT, CPR, Stop The Bleed, extinguisher, naloxone) as honest pointers with limits printed, and the Kids Corner card labelled "In preparation" with the no-enrollment honesty line. The door is honest about being a pointer.
- **WHY:** The homepage door is labelled "Kids Corner" but lands on a page titled "Start Here — free credentials & readiness" whose kids content is one card at the bottom — a parent tapping "Kids Corner" meets an adult credential map first. The label promises the family room; the page leads with the adult shelf.

### Mental Health Corner
- **TOP:** The quiet-row placement on W/S homepages + footer door on every page with commerce chrome stood down on Corner routes (webapp render-code suppression) — placement matches the charter: present everywhere, sold nowhere.
- **WHY:** The app surface's footer mislabel (S1-1) — on the one surface a responder is most likely to open in the field, the Corner's name opens the crisis page instead. (Webapp/static: no WHY item found.)

### Help
- **TOP:** Webapp's alias discipline — `/faq`, `/support`, `/contact` all 307 to the one `/help` door; guessed URLs land on the real door instead of a 404.
- **WHY:** Static's `Contact` + `Help & Contact` adjacency (S3-4) — the alias lesson was applied on webapp and never back-ported.

### Profile
- **TOP:** Profile as the tutor's house on webapp (`/profile#ask-the-desk`, state-aware ProfileDoorLink routing signed-out visitors to the homepage tutor demo instead of a login wall) — the smartest single door mechanism in the estate.
- **WHY:** Static `profile.html` carrying the homepage's Ask-the-Desk section link (S2-1) while containing no tutor link itself — profile is asked to be the tutor's door on the one surface where it isn't.

### App shell
- **TOP:** The baked bottom nav (Home · Pricing · Demo · Library · Departments · Profile on every page, identical to the top nav) — the only surface whose chrome is perfectly self-consistent.
- **WHY:** The app shell has no certbar and no QOTD/Daily Size-Up door in either nav — the two things the other surfaces' chrome guarantees (all 9 desks, the daily habit) exist in the app only as body content on the home page; leave home and both vanish from chrome.

---

## 9. IDEAS (not findings) — backlog format

> Ideas only. Nothing below is a defect claim, a severity, or a cure for a finding above.

- IDEA-L4-01: Add a "You are here in the Station" breadcrumb line to the 9 cert pages using the track→desk path (mirrors NextPath wording). — Owner: Design Manager
- IDEA-L4-02: Publish the tap table (§2) as a standing QA checklist re-run on every homepage bake, the way batteries check code. — Owner: QA Manager
- IDEA-L4-03: One "Station map" page (sitemap-for-humans) linked from the footer, auto-generated from the route trees so it cannot drift. — Owner: Platform & Ops
- IDEA-L4-04: Give demo.html internal anchor doors (`#games`, `#lab`, `#flashcards`) a fixed in-demo mini-nav so Play/Lab/Flashcards doors land on named sections. — Owner: App lane (Certification Manager — EMT desk for demo content)
- IDEA-L4-05: A/B the Everything door order once (PLUS position) after launch traffic exists; keep the ruled 10-door set constant during the test. — Owner: Sales & Marketing Manager
- IDEA-L4-06: Add "Start Here for departments" cross-door from Officers to Departments pages to disambiguate the pair by audience ("Buying seats? → Departments · Training officers? → Officers"). — Owner: Customer & Community Manager
- IDEA-L4-07: Print the Division's adult/ family split on Start Here as two labelled shelves ("For the community" / "For families — in preparation") so the Kids Corner door's landing matches its label. — Owner: Design Manager
- IDEA-L4-08: Quarterly orphan-route sweep as a cron-fed checklist using the BFS method in §4 (script exists in lane scratch; promote to build-tooling). — Owner: QA Manager

---

*Audit only — no fixes, commits, or deploys made by this lane. Scratch (link-graph scripts + BFS output) in `/tmp/lane4/`.*
