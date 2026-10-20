# Forensic Sweep — Lane 6B: Page-by-Page Flow & Design Reading

**Scope:** Design / visual flow only. No fixes made, no commits, no deploys. Contrast pairs are Lane 2's census; this lane cites color only as flow/consistency, with one cross-lane referral (F-6B-14).
**Basis:** Committed source. Stated HEAD was 95a486d; the tree had advanced one commit to 6c98924 ("Gated soft launch") when this lane ran. `git diff 95a486d..HEAD` touches only the gate (`webapp/proxy.ts`, `webapp/lib/gate.ts`, `webapp/app/api/gate/route.ts`, assetlinks, build note) — every page audited here is byte-identical between the two commits. Working tree page sources were otherwise unmodified.
**Live check:** `https://the-prevention-desk.vercel.app/` returns **401** with the gate holding page only (3,223 bytes, noindex) — so no live page rendering was available to this lane; all flow evidence below is from committed source + CSS arithmetic, and every phone measurement is labeled **CSS-derived estimate**, not a rendered screenshot measurement. A rendered pass at 360/390/430 remains an open verification step for the coordinator.

**Severity key:** S1 = primary action visually lost / a surface reads as a different product · S2 = hierarchy/consistency break on a primary path · S3 = rhythm/density friction · S4 = nit.

---

## Global / chrome (all webapp pages)

- **TOP THING:** The ink bookend discipline is real and consistent: ink sticky header (`--ink #20262d`, heat-gradient 6px rule under it) → paper ground → ink footer and ink `funband`/`cta-band`, with the same `.card` (white, 1px `--line`, 6px track-color top border) everywhere. One component vocabulary across webapp routes.
- **WHY-IS-THIS-HERE:** The header carries **three stacked nav systems at once** — brand row + 6-tab pill row + 9-link grouped certbar — and then the homepage adds a *fourth* (the trackbar) before any headline. Navigation outweighs content at the top of every page.

### F-6B-01 — S2 — Sticky chrome ≈164px tall on phones, before any page content
`webapp/app/globals.css`: `.site-header{position:sticky}` containing header-row + `.tabs` + `.certbar` + 6px heat rule. The stylesheet itself budgets for it: `@media (max-width:640px){ html{scroll-padding-top:164px} }` — i.e. the design's own anchor offset admits ~164px of sticky chrome = **19.4% of a 390×844 viewport, permanently**, on every scroll position of every page. FE-8 made tabs/certbar single-row *horizontally scrollable* (masked fade at right edge), which trades height for hidden doors: at 390px the 6 tabs and the 4 cert groups overflow — "My Library"/"My Profile" and the HazMat group sit off-canvas behind a fade mask with no scroll affordance beyond the mask. HeaderCompact only folds the wordmark tagline and tightens padding after 48px of scroll; the two nav rows never slim.
*Cure (one line):* Collapse certbar into the track/door system on ≤640px (one nav row + brand row ≈ ≤96px) and keep all doors reachable without horizontal scroll.

### F-6B-02 — S4 — Current-page cue changes language between the two nav rows
Tabs mark current with ember fill + amber ring (`.tab[aria-current]{background:var(--ember); box-shadow:0 0 0 2px var(--amber)}`); certbar marks current with ember *text on an amber-tint chip* (`.certbar a[aria-current]{color:var(--ember); background:#fdf3e0}`). Two different "you are here" signals 40px apart.
*Cure:* One current-state treatment for both rows.

---

## 1. Homepage — webapp `/` (`webapp/app/page.tsx`, 886 lines, 21 `<section>`/block units)

- **TOP THING:** The 4-color trackbar as the literal front door — four solid Signal-Color blocks, name-first, one tap to a desk. It is the single most "Fire Station with doors" element on the estate, and the hero-card "Desk Check standard" (550 / 6 / 100% stat row) is the strongest proof block.
- **WHY-IS-THIS-HERE:** The **ungated HazMat/Driver-Operator status paragraph** between the trust strip and the Welcome/mission section — a 90-word parenthetical lede ("Beyond the front doors: the HazMat desks are open — Awareness, with Practicals, its Test Day page, and the ERG drill live, and Operations, whose practicals… (both desks' paid packets are in development, and pricing is not set yet)…") sitting in the highest-value slot on the page, before the mission, before the Daily Size-Up. It reads as a changelog, not a door, and it breaks the hero→strip momentum the page just built.

### F-6B-03 — S1 — Primary CTA falls at/below the fold at 390×844
Reading order on phone is: sticky header (~164px, F-6B-01) → trackbar (padding 18 + eyebrow ~20 + trackbtn min-height 56 ≈ 100px, and the buttons' descriptive spans are `display:none` ≤640px so they are name-only) → hero. Inside the hero (CSS-derived estimate): padding-top 26 + eyebrow ~20 + H1 at `clamp(2.3rem,…)`/1.05 wrapping to 3 lines ≈115 + station-line ≈3 lines ≈75 + lede (≈68 words of biography at 1.15rem ≈ 10–11 lines ≈ 300) → the `.cta-row` ("Start free — pick your certification" / "See products & prices") lands at roughly **y≈820–880 of an 844px viewport — at or below the fold**. The page's primary action is the *fifth* thing the eye is offered, after a credential picker, a headline, a station explainer, and a full professional biography. The Home Base first-viewport test (Who / What / Who's behind it / Why join / Next click) fails on the last item: the next click is not visible.
*Cure:* Move the biography sentence out of the hero lede (it already lives in the founder section) so the CTA row rises above the fold; keep the trackbar but let the hero lead.

### F-6B-04 — S2 — Eye-path starts with the picker, not the promise
The trackbar renders *before* the hero in DOM and visually ("Start with your credential" is the first text on the page). First-time visitors are asked to self-classify into a credential before being told what the Desk is or why it exists — the classification question precedes the value proposition, and at phone size the four buttons are stripped to bare names (spans hidden), so a newcomer gets four unexplained color blocks.
*Cure:* Hero first, trackbar immediately under it (the `#tracks` anchor and sticky CTA already point there).

### F-6B-05 — S2 — Homepage repeats its own rooms: mission ×3, Play ×3, PLUS ×3, pricing ×3
21 blocks in reading order: trackbar → hero → trust strip → HazMat note → Welcome+missionband → Daily Size-Up (+JoinFreeBand + MissionSlot) → Everything-at-the-Station doorgrid (11 doors) → Start where you are → How it works → Math & proof → Two front doors (6 product cards) → crew card → funband ("Learn by playing") → Play & Practice features → TutorDemo → Pathways → Profession → Career record → Family/Kids door → Practicals → Built different → What's in the House (3 tiers incl. PLUS) → Pricing plainly (3 more buy cards) → Founder (mission restated verbatim a 3rd time) → Codie review → FAQ → finalband → cta-band → sticky CTA. The mission sentence appears in the missionband, again in the founder block; "Play & Practice" is a doorgrid door, a funband, and a features section; PLUS is sold in the doorgrid, the tier grid, and again on `/products`. This is the structural source of the panel complaint "the page never ends": the page is not long because it has much to say, but because it says several things three times.
*Cure:* One appearance per room on the homepage (doorgrid = the index; delete the standalone funband and fold Play & Practice into it; founder block keeps the mission, missionband goes).

### F-6B-06 — S3 — Doorgrid contains two doors to the same room with different names
In "Everything at the Station": "🎮 Play & Practice" → `/app/` and "📱 Get the App" → `/app/` sit in the same 11-door grid, and "🃏 Flashcards" → `/library` while the Play & Practice features section below routes flashcards through the app. The grid that exists to end hunting introduces a which-door-is-real question inside itself.
*Cure:* One `/app/` door, labeled for the action ("Play & Practice — in the app").

### F-6B-07 — S3 — Imagery: the entire homepage has exactly one illustration
The only artwork on the page is the inline SVG preview-question figure (`pvfig`) in the Math & proof section — genuinely good (a real question, correct answer marked, SOURCE CHECK chip). Everything else is type, emoji, and color blocks; the founder block's "avatar" is a text disc reading "PD". The Fire Station metaphor has no visual anchor — no apparatus, no station, no people — so "one place with doors" reads as "one long corridor of cards." Emoji function as the icon system throughout (doors, features, tabs, statuses), rendering differently on every OS and at text weight next to Archivo headlines.
*Cure:* Commission one station/brand illustration system (the pvfig style is the seed) and demote emoji to status labels only.

---

## 2. Tracks / certbar system (cross-page)

- **TOP THING:** The certbar's per-cert underline system — each cert link carries a 3px inset underline in its own Signal Color (`.acc-fi2/fi1/cfi/ff1/ff2/emt/hazaw/hazop/do` in globals.css), and the same `acc-*` color becomes the 6px top border of that cert's cards on every page. Quiet, consistent, learnable.
- **WHY-IS-THIS-HERE:** The homepage trackbar's **Firefighter button is the wrong track color**: `.t-ff{background:#3e5c7a}` — that hex is `--c-ff2` (Firefighter II steel blue). FF-I's own accent everywhere else is `--c-ff1 #e39b2d` (amber: certbar underline, `acc-ff1` card tops, homepage FF-I cards). A visitor who learns "amber = Firefighter I" from the certbar and cards meets a blue Firefighter button at the front door, and "FIRE INSPECTOR" is solid ember `#b3271e` — which everywhere else is the *generic brand/buy* color, not an inspector color (inspector certs are fi1 flame / fi2 ember / cfi blue in the accent system, so the button is simultaneously one cert's color and the house color). The four trackbar buttons are a *second, incompatible* color mapping laid over the first.

### F-6B-08 — S2 — Two competing track-color mappings (trackbar vs accent system)
Evidence: globals.css lines 1458–1461 (`.t-ff #3e5c7a`, `.t-emt #0e7c7b` ✓ matches `--c-emt`, `.t-haz #6c4ab0` = hazaw only, `.t-insp #b3271e`) vs lines 25–33 (`--c-ff1 #e39b2d`, `--c-ff2 #3e5c7a`, …). EMT is the only button that matches its accent. Identical mismatch is baked into both other surfaces (`files/site/styles.css:597ff`, `files/app/styles.css:544` use the same four hexes).
*Cure:* Retire the trackbar palette; trackbar buttons take the track accent as their ground (with ink text where the accent is amber — amber never carries white text, see F-6B-14 referral) or as a full-width top rule on an ink button.

### F-6B-09 — S3 — Track color is a hairline everywhere except the one place it's a button
On cert/product pages the buy buttons are uniformly the heat gradient (`.btn{background:var(--heat-text)}`) or ink (`.btn.alt`) regardless of track — track identity survives only as a 6px card top-border and 3px certbar underline. Signal Colors in practice are a *labeling* system, not the button system; a user inside the EMT desk presses the same red gradient as inside FI-II. Defensible as discipline (one primary-action color house-wide), but then the trackbar's full-color buttons are the exception that breaks the rule it implies.
*Cure:* Decide and state the rule in the design system: either track-tinted primary buttons inside a desk, or house-heat everywhere including the trackbar.

---

## 3. Desk (cert) pages — `/cert/[slug]` + standalone hazmat / driver-operator

- **TOP THING:** The template's hero is the best first viewport on the estate: cert name, one-line blurb, and *both* actions (free sample = `.btn.light`, Exam System = `.btn.alt`) above an exam-facts strip. It answers What / Next click immediately — the model the homepage should copy.
- **WHY-IS-THIS-HERE:** **The Daily Size-Up, again.** Every cert page embeds "Today at the Desk" (the same QOTD the homepage leads with and `/qotd` hosts) plus a full "🎓 Ask the Desk" tutor section and a "⏱ Ten minutes or less" section — three house-wide modules interleaved *before* the page's own products section, which arrives last (`{cert.short} products` after NextPath, ~line 317 of 392).

### F-6B-10 — S2 — On desk pages, the products are the last thing on the page
Order: hero → facts strip → (FI-I edition tab) → path note → bank-coverage card wall → Practicals → Lab → Today at the Desk (QOTD) → Ask the Desk → Ten minutes or less → NextPath → **products** → JoinFreeBand. A visitor who arrived ready to buy scrolls past five sections, two of which (QOTD, tutor) are identical on every desk. The free-sample-first funnel explains sample prominence; it does not explain the buy cards ranking below a daily-question module.
*Cure:* Products directly under bank coverage; QOTD/tutor modules move below products or into the sidebar-equivalent slot they occupy on the homepage.

### F-6B-11 — S3 — "What the bank covers" is a wall of near-identical mini-cards
One card per domain containing only a domain name and "N questions in the bank" — up to a dozen visually identical white cards with a colored hairline, no per-domain action. At phone width this is a long single-column stack of sameness between the hero and everything else.
*Cure:* Domain list becomes a compact ruled table/rows with counts right-aligned; cards reserved for things you can open.

### F-6B-12 — S4 — Desk pages are three different templates wearing one name
`/cert/[slug]` (9 sections), `/cert/hazmat-awareness` and `/cert/hazmat-operations` and `/cert/driver-operator` are separate hand-built pages with different section vocabularies ("What this certification is / Who needs it / How certification actually happens" vs the slug template's "What the bank covers"). Adjacent desks read as cousins, not siblings — most visible in HazMat, where the two desks sit side by side in the certbar.
*Cure:* Fold the standalone desks onto the slug template (in-development states as template variants).

---

## 4. Products & PLUS — `/products` (10 sections, per-cert sections + BYOB + bundles + PLUS + crew)

- **TOP THING:** Per-cert product sections reuse the homepage card exactly (status label, includes list, list/price/save stack, one BuyButton) — the same component looking the same on both pages it appears, which is the consistency standard the rest of the estate should be judged against.
- **WHY-IS-THIS-HERE:** The **Sprint waitlist card inside the buying grid** — a product that is "not on sale yet," with a "Join the Sprint waitlist" button styled as a `.gbtn` among real BuyButtons. In a grid where every other button takes money, one button that takes an email blurs what a button on this page *does*.

### F-6B-13 — S2 — /products opens with three preamble sections before the first price
Order: "samples" header section → AccuracyProof section → "Where each desk sits" section → *then* per-cert product sections, each followed by its own SampleReport. The page titled Products spends its first viewport(s) on framing; and PLUS — given a doorgrid door, a homepage tier, and its own `#plus` anchor — gets its full section *after* BYOB and Bundles, although the homepage tier sells it as the middle rung of the house.
*Cure:* First product card in the first viewport after the H1; AccuracyProof folds into the header section; PLUS section order mirrors the homepage tier order (Desk List → PLUS → packets).

### F-6B-14 — CROSS-LANE REFERRAL to Lane 2 (not a measured finding of this lane)
Profile PLUS term cards (see §8) use `acc-ff1` (amber top border) for every term, and the homepage SAMPLE REPORT pill is amber-bordered `#FDF3E0` ground with ink text. This lane flags no contrast pair — but if Lane 2's census has not covered (a) white `.trackbtn span` text on `.t-haz #6c4ab0` / `.t-emt #0e7c7b` at 0.74rem and (b) `.save` green `#2f6b2f` on white inside product cards, both are worth a measured look.

---

## 5. Play & Lab — `/lab`, `/app/` door, games

- **TOP THING:** The Lab page's status honesty is visually disciplined: every activity card carries the same status chip system ("Free members" / "PLUS" / "In review") in the same slot, so a wall of activities stays scannable and nothing unbuilt pretends to be open.
- **WHY-IS-THIS-HERE:** The Lab page's mid-page sales interruption — "The Lab is the warm-up's next level" section with a "See PLUS and the packets →" button sits *between* the access-check and the activity sections themselves, i.e. the visitor meets the upsell before the first activity card.

### F-6B-15 — S3 — Play & Practice has three front doors and no single room
From the homepage alone, play is reachable as: doorgrid "Play & Practice" → `/app/`, funband "🎮 Play a round" → `/app/`, features "Games … live in the Desk app" → `/app/`, features "Training Lab" → `/lab`, doorgrid "Training Lab" → `/lab`, tab bar "🧪 Training Lab" → `/lab`. The webapp's own games live in the *app surface* (`/app/` static shell), so the primary surface's Play story permanently hands the user to a different-looking surface mid-task (see §10).
*Cure:* One Play hub route on the webapp that hosts Lab + routes to app games with a single labeled door.

---

## 6. Tutor — TutorDemo (homepage), cert-page Ask the Desk, profile Ask the Desk

- **TOP THING:** The recorded-demo framing — "▶ Recording — a sample exchange, not a live chat" tag on the demo card, with the tutor's "Pace, not a promise" answer printed in full. The one place the estate shows the product working instead of describing it, and it labels itself honestly.
- **WHY-IS-THIS-HERE:** The homepage doorgrid's Ask the Desk door does not go to the tutor or the demo — it's a `ProfileDoorLink` to `/profile#ask-the-desk`, i.e. "💬 Ask the Desk — The tutor" routes a logged-out visitor to their profile page. The demo that would answer them is a section further down the same homepage with no door pointing at it (`#tutor-demo` is linked from nowhere on the page).

### F-6B-16 — S2 — Tutor's three appearances use three different names/frames
Homepage section: eyebrow "Ask the Desk", H2 "Meet the tutor that reads your runs." Cert pages: H2 "🎓 Ask the Desk — the Desk's tutor". Profile: an `ask-the-desk` card. Doorgrid: "💬 Ask the Desk". Same feature, four labels, and the live tutor itself lives inside Profile — a destination no first-time visitor associates with asking a question.
*Cure:* One name ("Ask the Desk"), demo section gets the doorgrid door, live tutor linked from the demo's closing line (it currently links only to `/signup`).

---

## 7. Departments & Officers — `/departments`, `/officers`

- **TOP THING:** `/departments`' "Department purchasing" section — the only B2B page on the estate that states its process (quote promise, seats) in the same card grammar as the consumer pages.
- **WHY-IS-THIS-HERE:** **Each other.** The homepage Profession section lists "🏢 Officers & Departments" (`/officers`) and "🏛️ For Departments" (`/departments`) as adjacent cards, and the two pages then duplicate each other section-for-section: "Why officers put their crews on the Desk" ≈ "Why departments buy"; "Training Resources — the starter shelf" ≈ "Training-resources directory"; crew seats on both; "The Bureau Plan — in development" ≈ "The Inspector's Ladder". A training officer cannot tell from either door which room is theirs, and both cannot be the departmental front door.

### F-6B-17 — S2 — Two departmental doors, one audience, mirrored content
Evidence: `webapp/app/officers/page.tsx` (5 sections) and `webapp/app/departments/page.tsx` (6 sections) headings above; homepage presents them side by side with near-identical card copy ("Crew seats, cohort reports…" / "Crew Exam System seats from $69/seat, department purchasing…").
*Cure:* Merge into one Departments page with an Officers room inside it; `/officers` redirects.

---

## 8. Kids Corner / Division — `/start-here`

- **TOP THING:** The page itself is calm and correctly un-sold: H1 "Start Here — free credentials & readiness," Division framing up top, Kids Corner card placed last under "For families," accounts-are-for-adults stated in the lede. Inside the room, the discipline holds.
- **WHY-IS-THIS-HERE:** The homepage door that leads here is labeled **"🧒 Kids Corner"** with copy about "the family room in preparation" — but the page it opens is primarily an **adult** free-credentials pathway list (FEMA IS, CERT, CPR/AED, Stop The Bleed, extinguisher, naloxone), with Kids Corner as one card near the bottom.

### F-6B-18 — S2 — Door name and room name disagree (Kids Corner ≠ Start Here)
A parent tapping "Kids Corner" lands on an adult credentialing page; an adult looking for free pathways has no reason to tap a door labeled Kids Corner. The Division — the actual organizing name, used in the page's own cite line — appears in no door on the homepage.
*Cure:* Door renamed "Start Here — the Division (free pathways & Kids Corner)" to match the room it opens.

---

## 9. Mental Health Corner — `/profession/wellbeing` (+ help-now, resources)

- **TOP THING:** This is the best-disciplined surface in the estate: ChromeNav renders *nothing* on Corner routes, QuietBody strips tabs/certbar/checkout chrome, commerce vocabulary vanishes, and the page leads with "If you need help right now" above "Who this is for." The stand-down is implemented in render code, not CSS hiding — the flow itself calms down. It is the proof the rest of the estate's discipline claims are achievable.
- **WHY-IS-THIS-HERE:** On the Corner's own index, "In this corner" — a contents/navigation section — sits *below* the crisis block and audience block, which is correct for crisis but means a non-crisis visitor (the Corner's stated second audience: families, supporters) scrolls past two sections to find the map of what's here. Stated as the why-item; this lane judges the trade **correctly resolved in favor of crisis-first** and records no finding against it.
- **Finding:** none — stated explicitly for hierarchy. One S4 below.

### F-6B-19 — S4 — Corner H1 carries a 💚 emoji where the rest of the Corner is emoji-free
`💚 Mental Health Corner` in a green heart is the only decoration on an otherwise deliberately plain surface; every other Corner heading is bare type.
*Cure:* Drop the emoji from the Corner H1; keep it in doors that point *to* the Corner from commercial pages.

---

## 10. Help — `/help`

- **TOP THING:** The four-card triage (Write to us / Account & access / Buying & refunds / Before you write) — each card answers in place (refund policy printed *on* the Help page, not behind a link) and the Mental Health separation card at the bottom ("The Mental Health Corner is not product support… call or text 988 first") is exactly the right piece of visual citizenship.
- **WHY-IS-THIS-HERE:** The "❓ Before you write" card routes exam questions to **the one-pager** — a page that appears in no nav, no doorgrid, and no footer, so Help's own wayfinding depends on the estate's least-discoverable page.

### F-6B-20 — S4 — Help has no search and no FAQ accordion; at 2 sections it is the shortest primary page
Fine today; recorded so the coordinator knows this lane walked it. No severity finding beyond the one-pager note above.

---

## 11. Profile — `/profile` (593 lines, effectively one continuous section)

- **TOP THING:** "Start studying — free" and "My diagnostics — Desk Check history" cards: the profile leads a returning member back into work, with their own readiness history, before it sells anything.
- **WHY-IS-THIS-HERE:** The **"Simulate purchases" card** — a test-mode artifact rendered in the same card grammar as real account features at the bottom of a member's profile. Whatever its build purpose, visually it announces "this page is a demo" to exactly the users the page must convince otherwise. (If it is gated to test accounts only, this downgrades to S4 — source shows the card in the member render path; this lane could not verify gating from page source alone.)

### F-6B-21 — S2 — PLUS upsell cards on Profile all wear Firefighter I's color
`webapp/app/profile/page.tsx` line ~543: the PLUS term cards map renders `className="card acc-ff1"` for **every** term — amber FF-I top borders on a house product that has nothing to do with the Firefighter track. It teaches the user that the top-border color is decoration, undoing the accent system the cert pages trained them on. The enclosing upsell card additionally uses an 8px solid **amber** top border (`borderTop:"8px solid var(--amber)"`, line ~531) as pure emphasis — amber doing decoration work, the exact habit the Signal Colors discipline exists to prevent (amber carries no text here, so this is a discipline finding, not a contrast referral).
*Cure:* PLUS cards take the house treatment (ember top border / `.tier.featured` grammar from the homepage), amber reserved for FF-I content only.

### F-6B-22 — S3 — Profile is a single ~400-line scroll of stacked card rows with no in-page nav
Details form → status card → Start studying / Diagnostics → library-ish rows → Ask the Desk → PLUS upsell → Simulate purchases, all as undifferentiated `.cards` rows under one H1 (rendered up to three times across auth states). Returning users land here from the doorgrid tutor door (`#ask-the-desk` anchor) mid-page — the anchor is the only wayfinding the page has.
*Cure:* Sticky in-page sub-nav chips (Details / Diagnostics / Ask the Desk / PLUS) matching the doorgrid's labels.

---

## 12. Cross-surface consistency — static `files/site/` and app `files/app/`

- **TOP THING (both surfaces):** The 17-step story *exists on all three surfaces by design* — the app index even carries an HTML comment mapping its renderings to the canonical 17 (DN-2), and the same pvfig illustration, trackbar, mission text, and review copy recur. The intent of one story is documented in the code itself.
- **WHY-IS-THIS-HERE (static):** The static homepage's header stacks **a 9-link Primary nav, the tab bar, AND the certbar** above the trackbar — one more nav layer than the webapp — and its tab set is a *different set* (includes "📱 Get the App" as a tab, which the webapp deliberately removed per its naming dictionary; lacks Training Lab and My Library).

### F-6B-23 — S1 — The three surfaces tell the same story in three different orders, with different doors
Section order, homepage: **Webapp** — trackbar, hero, strip, HazMat note, mission, QOTD, doors, start, how, math, front doors, play… **Static** — trackbar, hero, **mission (2nd)**, "Built for the prevention side," QOTD, **Today's Mission**, doors, start, how, math, front doors, play, tutor-as-card, pathways… **App** — trackbar, hero, start, (readiness/streak/mission cards), doors, math, QOTD (at ~⅔ depth), funband, "the whole Desk in your pocket," tutor-as-card, pathways, practicals, career, family, prevention side, product line, tiers. The Daily Size-Up is step ~5 on webapp, ~5 on static, ~11 on app. A user who learns the Station on the web and opens the app is in a rearranged building with the same furniture. Static also retains a section the webapp dropped ("Built for the prevention side") and vice versa (webapp's HazMat status paragraph exists on neither other surface).
*Cure:* Freeze the canonical 17 order in one shared manifest and generate all three homepages from it; drift becomes a diff, not a discovery.

### F-6B-24 — S2 — Static surface's tab bar contradicts the webapp's naming/door rules
Static tabs: Products, The Profession, Daily Size-Up, **Get the App (as a primary tab)**, My Profile. Webapp tabs: Products, The Profession, **Training Lab**, Daily Size-Up, **My Library**, My Profile. Same user, same account concept, two different main menus — and the static menu omits the Lab door the placement doctrine calls a flagship.
*Cure:* One tab dictionary, applied to static chrome (it is generated — regenerate from the dictionary).

### F-6B-25 — S3 — App shell: fixed bottom nav is the best phone chrome on the estate — and exists only in the app
`files/app/styles.css:99` — `.bottomnav` fixed, ink, 6 doors with icon-over-label, active state = white + 3px amber top rule, body padding-bottom compensates (64px + safe-area). Total burden ~64px vs the webapp's ~164px sticky top stack + 64px sticky CTA bar (~228px combined on the homepage). The surface with the *least* capable layout engine has the *most* phone-honest chrome; the primary surface never adopted its own app's solution.
*Cure:* Webapp phone chrome converges on the app pattern (slim top brand bar + bottom door nav) or formally documents why not.

### F-6B-26 — S3 — Imagery coherence across surfaces: one illustration, three crops of nothing
Static and app homepages reuse the same pvfig SVG (good), but no surface has photography or a second illustration; the app adds only its logo-mark. Share/OG imagery is a single shared `og-image.png` on all three. The estate's visual identity in practice = ink + heat gradient + emoji + one SVG. Coherent, but thin — and the emoji layer is the only "artwork" most pages have, which is why pages read as documents rather than a place.
*Cure:* See Ideas I-2.

---

## Findings summary

| ID | Sev | Page/route | Finding (short) |
|---|---|---|---|
| F-6B-03 | S1 | webapp `/` @390px | Primary CTA at/below fold behind trackbar + biography lede |
| F-6B-23 | S1 | site + app + webapp home | Same story, three orders/door sets — surfaces read as different buildings |
| F-6B-01 | S2 | all webapp | ~164px sticky chrome (19% of 844) + off-canvas nav doors behind fade mask |
| F-6B-04 | S2 | webapp `/` | Trackbar precedes hero: classification before value proposition |
| F-6B-05 | S2 | webapp `/` | Mission ×3, Play ×3, PLUS ×3, pricing ×3 across 21 blocks |
| F-6B-08 | S2 | all surfaces | Trackbar palette ≠ accent palette (FF button wears FF-II blue; Inspector button wears house ember) |
| F-6B-10 | S2 | `/cert/*` | Products last on desk pages, below QOTD + tutor modules |
| F-6B-13 | S2 | `/products` | Three preamble sections before first price; PLUS ordered after bundles |
| F-6B-16 | S2 | tutor (all) | Four names/frames; doorgrid tutor door routes to Profile, demo unlinked |
| F-6B-17 | S2 | `/departments` + `/officers` | Mirrored duplicate pages behind adjacent homepage doors |
| F-6B-18 | S2 | `/` → `/start-here` | Door labeled "Kids Corner" opens adult pathways page |
| F-6B-21 | S2 | `/profile` | PLUS cards hardcoded `acc-ff1` amber; amber used as generic emphasis border |
| F-6B-24 | S2 | static chrome | Static tab set contradicts webapp door dictionary (Get the App tab; no Lab/Library) |
| F-6B-06 | S3 | webapp `/` | Two doorgrid doors → same `/app/` destination, different names |
| F-6B-07 | S3 | webapp `/` | One illustration on the whole homepage; emoji as the icon system |
| F-6B-09 | S3 | cross-page | Track color = hairline only; buttons are house heat everywhere except trackbar |
| F-6B-11 | S3 | `/cert/*` | Bank-coverage = wall of identical count-only cards |
| F-6B-15 | S3 | `/lab`, play | Three front doors to Play; Lab upsell precedes first activity |
| F-6B-22 | S3 | `/profile` | One unbroken card scroll, no in-page nav |
| F-6B-25 | S3 | webapp vs app | App's 64px bottom nav is better phone chrome than webapp's ~228px combined |
| F-6B-26 | S3 | all surfaces | Imagery = one SVG + emoji estate-wide |
| F-6B-02 | S4 | webapp chrome | Two different "current page" visual languages in adjacent nav rows |
| F-6B-12 | S4 | hazmat / D-O desks | Standalone desk templates diverge from slug template vocabulary |
| F-6B-19 | S4 | Corner | Lone 💚 emoji in Corner H1 on an otherwise bare surface |
| F-6B-20 | S4 | `/help` | Help leans on the undiscoverable one-pager |

**Counts: S1 = 2 · S2 = 11 · S3 = 8 · S4 = 4 · Total = 25** (plus 1 cross-lane referral, F-6B-14, uncounted).

**Sections walked (14):** global chrome · homepage · tracks/certbar · desk pages · products/PLUS · Play/Lab · tutor · Departments/Officers · Kids Corner/Division · Corner · Help · Profile · app shell · static surface. **Two-find completion: every section above carries an explicit TOP THING and WHY-IS-THIS-HERE item; the Corner's hierarchy item is recorded as "none — stated explicitly" by judgment (crisis-first order endorsed), with its S4 nit filed separately.**

---

## IDEAS (not findings)

| # | Idea | Proposed owner |
|---|---|---|
| I-1 | **Bay-door homepage:** rebuild the homepage first viewport as literal apparatus-bay doors — the four track doors as full-height bay panels under one station sign (wordmark + tagline), primary "Start free" as the watch-office door; everything else below is "inside the station." Kills F-6B-03/04 by construction. | Design Manager |
| I-2 | **House illustration kit:** extend the pvfig SVG style into ~8 spot illustrations (station front, bay doors, watch office, bunkroom=Corner door, training tower=Lab, apparatus=Driver/Operator) in ink/heat/track palette; replaces emoji-as-artwork estate-wide over time. | Design Manager |
| I-3 | **One-manifest homepages:** a single `home-story.json` (17 steps, doors, order) rendered by webapp, static generator, and app shell; CI diff fails on drift. | Platform & Ops |
| I-4 | **Desk-page "second viewport" rule:** every cert page's products (or in-development notice) must begin within the second phone viewport; house modules (QOTD/tutor) move to a fixed "Today at the Desk" rail below products. | Certification Managers (per desk) + Design |
| I-5 | **Chrome diet pilot:** trial the app's bottom-nav pattern on the webapp for ≤640px (brand bar slim top, 5 doors bottom, sticky CTA absorbed into it) behind a flag; measure sample-start rate before/after. | Platform & Ops + Sales & Marketing |
| I-6 | **Departments merge with an Officers Room:** single `/departments` with a clearly badged Officers room (crew seats, cohort reports) — the Bureau door from the homepage Profession grid points into the room, not a twin page. | Sales & Marketing |
