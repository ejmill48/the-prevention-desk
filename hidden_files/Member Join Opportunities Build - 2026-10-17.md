# Member Join Opportunities Build — 2026-10-17

**Directive:** Eric (Oct 17, 2026): "More opportunities to click to become a member."
**Lane:** Conversion, all three surfaces (static site, static app, webapp).
**Status:** Built at generator/source level, full pipeline green, webapp build + lint clean. **Working tree only — NOT committed, nothing published** (site is not live).

Label law held throughout: the primary button text is **"Join free"** everywhere new; supporting microcopy only claims what a free Desk List account gives today — save your results, the member games, the member library, the daily QOTD streak. Laws held: no popups/modals/exit-intent/fake urgency; ember/red only on real links/buttons; no hover lift added to any static card; contrast pairs reused from existing audited components (`.btn`, `.locknote`-family amber bands) in both light and dark modes.

---

## 1. Inventory — BEFORE (census of the pre-build baked views + sources)

### Static site (per baked tier, 32 pages)
- Header tabs on every page: "👤 My Profile" → `profile.html` (the account route) and a "Members" nav link → `members.html`. Present, but neither says "join."
- Text "Join free": **1 occurrence in the whole site** — the home page's mobile sticky CTA.
- Footer: no join link on any page.
- Home: one "Become a member — free" button near the bottom (→ members.html).
- Cert pages (×6): a "Create a free account" text link in the sample intro + the end-screen save-gate button ("Save my full diagnostic report — free", JS-rendered). No join button at the top of the sample.
- Games hub: hero text link "Become a member — free"; **37 member-locked teasers** site-wide (`data-lock="member"`) render for visitors as a 🔒 text note only — no button.
- QOTD (home + qotd.html): answer/reveal flow carried **zero** join affordance.
- Products / buy / kit pages: no start-free path (buy.html's only join links were "join the Desk List" text links inside the CFI-I scope banners).

### Static app (8 pages)
- "Join free": **0 occurrences**. Bottom-nav Profile link on the 6 nav pages; profile page; demo diagnostic end screen has a save button (local library) but no account-join button; library page has a Desk List email capture form; the only webapp out-link was "Open your library →" (→ thepreventiondesk.com/profile) on the home Ask-the-Desk card.

### Webapp
- Header (AuthNav): **already correct** — "Log in" + "Join free" (`.nav-cta` → /signup) for signed-out visitors on every page; hidden for members. Footer already carries a "Join free" link.
- Landing: signup CTAs existed in the hero tier card, the bottom cta-band, and the sticky phone CTA — but **nothing directly under the QOTD / tutor-demo block**.
- Free sample results (`/practice/[cert]`, QuizEngine): save-gate button only — **no join button at the results moment**.
- `/products`: **no** signup/start-free element anywhere.

---

## 2. Placements added

### Static site
1. **Footer join link — every page.** "Join the Desk List — free" → `profile.html` added to the footer's link line. Implemented at the sources of the shared chrome: `gen_certs.py` FOOTER (6 cert pages + qotd + qotd-archive), `buy_gen.py` FOOTER (buy + both kit pages), the short footer in `profile.html` (propagates via the generators that copy its chrome: flashcards, study-plan), and direct footer edits in the 18 hand-maintained pages. The six DRAFT pack masters were deliberately not touched (internal, bake-excluded). **After: 32/32 baked pages carry it.**
2. **Home join band** (`index.html`): a slim `.joinband` directly after "The two front doors" and before the track shelves — "New here? Start free." + what free membership gives + Join free button.
3. **QOTD post-answer prompt** (`qotd_pool.py` → both qotd-pool.js copies): after a visitor answers, a `.qjoin` line appears under the reveal — "New question every day — join free to keep your streak and save your results." + Join free button → profile.html. Runtime-proven (below); suppressed for member/PLUS tiers.
4. **Cert pages (×6, `gen_certs.py`)**: a `.joinvisitor` line at the top of the free sample section, above the game — "Playing as a visitor — join free to save this result to your library." + Join free button. This is *in addition to* the existing end-screen save gate. State: hidden in member/PLUS baked views by CSS on the body's tier class (the surface's existing state pattern); the QOTD prompt uses the same tier check in JS.
5. **Games hub + flashcards hub lock teasers** (`view_template.js`): for a visitor facing a member lock, the baked view now appends a real **Join free** button (`.btn.joinbtn` → profile.html) under the 🔒 note — all **37 member-lock teasers** site-wide (games 9, library-style cards, calculators, glossary, timed-test, cert sample-pack cards, flashcards decks…). PLUS locks intentionally get **no** free-join button (the note already explains PLUS sits on a free account; a free button there would mislabel a paid gate). Members/PLUS see no join buttons — they get the existing ✓ open badges.
6. **Flashcards join band** (`gen_flashcards.py`): "Your piles, kept — Piles save on this device — join free for the member library…" + Join free button, between the member decks and the PLUS full-bank section.
7. **Products + buy pages start-free band**: the same `.joinband` — "Not ready to buy? Start free." + Join free + "Play the free samples" — on `products.html` (after all catalog sections, before the roadmap section) and in all three `buy_gen.py` templates (buy.html, kit-fi2, kit-ff1) after the purchase content, never inside or above a buy card.
8. **CSS** (`files/site/styles.css`): `.joinband`, `.joinvisitor`, `.qjoin`, `.joinbtn` in the audited amber-band family, dark-mode variants alongside `.locknote`'s, and the tier-hiding rules. No card gained a hover lift.

### Static app (`files/app/`)
9. **Demo diagnostic end screen** (`demo.html`): in the not-saved gate, under the save button — Join free button → `https://thepreventiondesk.com/signup` (the app's account convention is absolute webapp URLs, cf. its existing /profile out-link) + one line on what the account holds.
10. **Demo closing CTA row**: a third button, "Join free" → webapp signup, beside pricing/library.
11. **Library page**: Join free button in the "Members — The Desk List" section, beside the existing email capture form.
12. **Pricing page**: a "Start free" card (amber edge, same card language) after the Start-here card — what the free account gives + Join free button → webapp signup.

### Webapp
13. **Header**: no change needed — AuthNav already shows "Join free" beside "Log in" for signed-out visitors on all pages (verified, §1).
14. **New component `components/JoinFreeBand.tsx`**: client, auth-aware — renders nothing until auth is known and nothing for signed-in users. Light amber band (`.join-band` in globals.css, dark-mode variant added).
15. **Landing**: JoinFreeBand directly under the QOTD/TutorQotd block — "Keep the streak — join free." (the pre-existing sticky phone CTA remains).
16. **`/products`**: JoinFreeBand after the catalog/crews sections at the foot of the page, linking /signup.
17. **Free sample results (`components/QuizEngine.tsx`)**: in the sample Desk Check report, signed-out users (auth known) now get a Join free button → /signup with the "Playing as a visitor —" line, in both the saved and unsaved branches of the report. Members never see it.

---

## 3. Verification evidence

- **Full pipeline** `python3 ~/workspace/tmp-build/build_all.py` → **BUILD OK**: generators → site qa.py **ALL CHECKS PASSED** (38 pages) → app tests **42 passed / 0 failed** → bake ( pack masters excluded, 18 exclusions) → baked a11y guard **PASSED** (104 pages, aria-live 136 ≥ floor 132) → Security F1 guard passed → ZIPs written.
- **Webapp**: `npm run build` clean (all routes incl. /signup, /products, /practice/[cert] prerendered); `npm run lint` exit 0. The three new placements are present in the built chunks (landing "Keep the streak", products "Not ready to buy? Start free.", QuizEngine "Playing as a visitor").
- **Baked census — AFTER (per tier, 32 pages)**: "Join free" occurrences **1 → 13**; footer "Join the Desk List — free" **0 → 32/32 pages**; `.joinband` blocks **6** (home, products, buy, kit-fi2, kit-ff1, flashcards); `.joinvisitor` lines **6** (every cert page); member-lock teasers **37**, each gaining a runtime Join free button for visitors. App bake: "Join free" **0 → 5** across demo/library/pricing.
- **Runtime proofs (node, baked artifacts)**: baked `view.js` executed against stub lock cards — visitor+member-lock ⇒ locknote + `a.btn.joinbtn "Join free" href=profile.html`; visitor+PLUS-lock ⇒ note only; member/PLUS tiers ⇒ no join button, ✓ badges instead. Baked `qotd-pool.js` executed — answering as a visitor appends the `.qjoin` prompt with the Join free link; as a member tier, nothing is appended.
- **Placement order checks (baked HTML)**: home — front-doors < join band < track shelves ✓; cert page — sample section < visitor line < game ✓; products — crew section < start-free band < roadmap ✓.
- **Click targets**: every new href resolves — `profile.html` and `sample-pack.html` exist in every baked tier; qa.py's link crawl passed with the new links in place; webapp `/signup` route built; the app's absolute `https://thepreventiondesk.com/signup` matches the webapp's real signup route and the app's existing absolute-URL account convention.
- **State behavior**: bands + visitor lines are markup-present in member/PLUS bakes but `display:none` under the body tier classes (and the QOTD prompt is never created); webapp bands/results button render only when auth resolves signed-out. Footer links remain visible to all tiers by design (invitation chrome, like the pre-existing "Members" nav link).

## 4. Chosen NOT to add, and why

- **Webapp header**: already has the exact placement requested (AuthNav) — duplicating it would be clutter, not conversion.
- **PLUS-lock teasers**: no Join free button — a free button on a paid gate mislabels it; the locknote already states PLUS builds on a free account.
- **Timed-test / glossary / calculators pages (site)**: no extra bands — they already gain the footer link and (where locked) the lock-button; more bands would interrupt tools mid-use.
- **Kit pages' concierge content**: band added only at the foot with the other buy pages; nothing inserted into the materials/walkthrough flow.
- **App pitch/tests/qotd-archive pages**: pitch is an internal-facing page and tests is a harness; the archive is PLUS-gated content, not an intent moment for free signup.
- **members.html (site)**: it IS the join landing page; it gained only the footer link like every page.

## 5. Cross-workstream note (not this build's work)

The pipeline's first run stopped at site qa: `products.html BYOB picker logic missing`. Cause: a parallel workstream's **BYOB tiered extension** (2–6 picks: $119/$169/$219/$269/$319, with a `BYOB_TRACK4` declaration) had landed in `products.html` / app `data.js` / webapp `lib/products.ts`, and qa.py's extraction regex required `byobCalc` to immediately follow `BYOB_PRICES`. The picker's anchor math still satisfies all four original qa anchor cases. My only accommodation: relaxed that one regex in `qa.py` (`\s*` → `.*?` between the two) so the guard executes the real `byobCalc` again — assertions unchanged. **The BYOB extension itself is not verified by this report**; its owner should extend the qa anchor set with 4/5/6-pick cases. Also: `~/workspace/tmp-build` edits (gen_certs, buy_gen, gen_flashcards, qotd_pool, view_template, qa) should be re-synced into the goal's `hidden_files/build-tooling/` copies by the Coordinator/Keeper, per the standing sync rule.
