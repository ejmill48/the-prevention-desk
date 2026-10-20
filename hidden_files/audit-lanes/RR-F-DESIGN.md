# RR-F — Fresh-Eyes Design Review (New Designer, No Prior Involvement)

**Subject:** The Prevention Desk, bake `c48c94f` — static views (`~/workspace/tmp-build/views/`: visitor / member / plus / app), webapp source (`webapp/app/globals.css` + page components).
**Method:** Cold walk of home (all three surfaces), cert pages (CFI, FF-I, EMT), products/buy, games, profile/library, Profession hub, Mental Health Corner, dark mode, mobile CSS, print CSS — plus my own instruments: WCAG contrast computed in sRGB from the shipped hex values, full-selector audits of hover/cursor rules, token-usage counts, type/radius/breakpoint inventories, and cross-surface file hashes. Read-only; nothing edited.
**Scope:** Visual/design judgment only.

---

## (1) PLAIN VERDICT

# DOESN'T LIKE IT

Reasons, in one breath: the foundations (palette, logo, body-text contrast, dark mode) are professionally sound, but what a visitor actually *experiences* is three different home pages wearing one logo, a single white-card template stretched over every kind of content — products, games, career advice, and crisis resources alike — emoji doing the work of an icon system, a commerce chrome stack that follows you onto the crisis page, and microtype (down to 9px) aimed at an audience that includes 52-year-old inspectors. It reads as a well-kept template, not a designed product. **I would not put my name on it as-is** — I would put my name on the design *system underneath it* after one consolidation pass (see Ideas). The gap is execution and restraint, not taste in colors.

---

## (2) FINDINGS — severity order

### S1 — Would embarrass the brand in public

**S1-1. The Mental Health Corner is visually indistinguishable from the sales floor — including on the crisis pages.**
Evidence: `visitor/wellbeing.html` and `visitor/help-now.html` still render the full commerce chrome: the pill tab bar containing **🛒 Products**, the complete certifications marketing bar (10 cert links), and the fixed bottom nav. Only the app-promo banner is suppressed. There is **zero** dedicated styling for the Corner: grep for `wellbeing`, `corner`, `mh-`, `help-now` in both the static stylesheet and `webapp/app/globals.css` returns **0 rules**; the webapp wellbeing page is built from the same `card / cards / lede / status` classes as a product page. The 988 number — the single most important string on the page for a worried spouse at 2 a.m. — sits at body size inside prose and cards, with no display treatment, no quieter palette, no removal of the heat/ember sales language around it. The copy promises "a quiet corner… free of selling"; the *design* does not keep that promise — a 🛒 pill sits above the crisis lines. The design system found budget to give games a bespoke "arcade cabinet" treatment; the Corner got none. For this audience and this brand claim, that is the most damaging visual fact in the bake.

**S1-2. It is not one product: three homes, three compositions, two forked stylesheets.**
Evidence: the static home hero is a single column with a stats strip; the webapp home hero is a two-column `hero-grid` with a "Desk Check standard" `hero-card` and different stats (550 questions / 6 certifications — figures that appear nowhere on the static home); the app home is a third composition (audience cards, no hero card, no tabs, no certbar — its header nav is 7 plain text links where the site has pills + certbar). The app stylesheet is a separate fork: 495 lines vs. the site's 554, different MD5 (`fb7b62c…` vs. `3da7e49…` — visitor/member/plus are at least identical to each other). Component naming diverges for the same job (`.pd-bottomnav` on the site, `.bottomnav` + `.appbar` in the app; `.cta`, `.btn`, and `.gbtn` coexist as three button classes). A candidate who samples on the web, buys in the webapp, and studies in the app crosses three subtly different products. The logo is the only thing holding the family together (see Strengths) — that is not enough at arm's length.

### S2 — Looks cheap, dated, or cluttered to a cold visitor

**S2-1. Card monotony + zero imagery + emoji iconography = dated template feel.**
Every content type — certification, product, game, career door, crisis resource — is rendered as the same white box: 1px `#e3ded2` border, 6px colored top border, 8–10px radius, 24px padding. Counts from the shipped HTML: **55 cards on the static home, 69 cards and 163 price mentions on Products**. There is no photography, illustration, or texture anywhere in the views beyond the SVG logo and the OG image; visual variety is supplied by emoji — **33 emoji on the static home alone** (📱×3, 🎯×3, 🚒×3…), 21 on Games, 24 on the app home — used as headings, nav icons, and card markers. The Design System says "sparing, functional"; the bake is not sparing. To the 18-year-old this reads corporate-dad; to the training officer deciding on crew seats, it reads homegrown. The Profession hub suffers most: its two "doors" and the officers' section are three more identical cards — the hub has no visual identity of its own (webapp `profession/page.tsx` uses only `card/cards/lede/status`).

**S2-2. Density walls on the two pages that must convert.**
Static home: **3,324 words, 19 sections, 16 `<h2>`s**. Products: **3,937 words, 16 sections, 69 cards**. There is no visual triage — no featured product, no size/weight hierarchy among cards, no breathing "shelf break" — so the eye gets a spreadsheet of equal-weight boxes and prices. A first-time visitor cannot tell in five seconds what the flagship is. This is the clutter a spouse or a chief will bounce off, however good the underlying prices are.

**S2-3. Microtype aimed at the wrong eyes.**
The type inventory includes `.62rem` (wordmark tagline), `.72rem` (badges, bottom-nav labels, certbar group labels), `.78rem`, and — the outlier that should never ship — **crossword clue numbers at 9px** (`.xw .num{font-size:9px}`), plus px stragglers (32px hero h2 legacy rule, 13px crossword input). Slate `#5A6570` passes AA on Paper at **5.42:1**, but at 0.72rem it is functionally light for older eyes, glare, and station lighting. A brand whose credibility audience is veteran inspectors cannot set its wayfinding furniture at sizes a 52-year-old needs readers for.

**S2-4. Mobile chrome stack buries the content.**
Above the first content line on a phone, a visitor carries: sticky header (logo + two-line wordmark + heat rule), the 5-pill tab row, and the wrapping certbar (10 links + 4 group labels at 0.72–0.92rem — multiple wrapped rows at 360px wide) — while the **primary `<nav>` is `display:none` at ≤640px**, so the header keeps its height but loses its function — plus a fixed bottom nav below (the 62px `body.has-bottomnav` spacer exists, credit where due). Four chrome layers, two of them duplicating each other (tabs vs. hidden nav vs. bottom nav), before any exam content. It feels anxious, not confident.

### S3 — Real defects, smaller blast radius

**S3-1. The signature heat gradient cannot carry white text — and the shipped product quietly knows it.**
Computed on the specified gradient `linear-gradient(100deg,#8C1D15,#B3271E 45%,#E4572E 80%,#E39B2D)`: white text scores **9.12:1** at Ember Dark, **6.51:1** at Ember, **3.68:1** at Flame (fails AA normal, passes large only), **2.34:1** at Amber (fails everything). Any white label crossing the 80–100% zone is illegible by the numbers. The bake survives only because the actual primary buttons *don't* use the spec gradient — they use a two-stop `ember → flame-text #C1411E` (white on it: 6.51 → **5.19:1**, passes). So the brand book's signature treatment and the shipped buttons disagree; the next person who "applies the brand gradient to buttons" per spec will ship a contrast failure. Meanwhile `var(--heat)` is used exactly **twice** in the site stylesheet (header rule, plan-progress fill) — the signature is nearly absent from the product that bears it.

**S3-2. The FF-I accent disappears.**
Firefighter I's track color, Amber `#E39B2D`, measures **2.34:1 on white / 2.13:1 on Paper** — as card top-borders, certbar underlines, and badges it is a pale wash that effectively vanishes on the cream background. The entry product for the youngest audience — the one that most needs wayfinding pop — has the weakest visual presence of the six tracks (for comparison: CFI blue 5.17:1, EMT teal 5.01:1, FF-II steel 6.96:1, HazMat purple 6.47:1 — all read clearly). Accents are decorative until they're the only track signal on a wall of 55 identical cards; then they're functional, and this one fails functionally.

**S3-3. Hero accent text is position-dependent on the gradient.**
`.hero .accent` / webapp eyebrow `#FFC46B` over the hero's lightest stop (`#B3271E`) computes **4.14:1** — fine for the large display line (≥3:1 large-text), but the webapp home also sets its small eyebrow ("ICC · NFPA · NREMT EXAM PREP") in the same color over the same gradient; where that text lands on the ember end it is below AA for small text. The hero's body copy is safe (`#FFE9D6` on `#B3271E` = **5.54:1**; cta-note `#FFD9C2` = **4.95:1**) — the eyebrow/accent is the one soft spot, and it's the first line read.

**S3-4. Token theater: the "system" is sediment.**
Spacing tokens `--sp-1…--sp-7` are defined and used **0 times** in both the site stylesheet and the webapp. `--radius` is used 3 times against **38 hardcoded `border-radius` values** spanning 4/6/8/10/12/14/20/99/999px. The site stylesheet carries **five `.hero` rules, three `.btn` rules, and three separate `@media print` blocks** whose final behavior (print masthead shown) is produced by the third block overriding the second's `display:none !important` — it works, but by cascade archaeology across ~25k characters, not by design. Breakpoints sprawl (480/560/640/860, plus 700 in the webapp). Type sizes: ~28 distinct values in the site CSS and ~32 in the webapp, including sizes that exist once. Nothing here is user-visible breakage — it's why every surface drifts: there is no single source anyone is actually building from.

**S3-5. Print works, but only just, and inconsistently across surfaces.**
The webapp print block is genuinely designed (chrome hidden, cards flattened, `break-inside: avoid`, black-on-white enforced). The static file reaches a similar place only via the three-block pile-up in S3-4, and the one page whose whole job is to be printed — the one-pager that Products pushes to training officers and partners — depends entirely on that global cascade. An officer's printed handout is a brand artifact; it deserves one deliberate print stylesheet, tested as a deliverable, not an emergent property.

### S4 — Polish

- **S4-1.** Legacy flat `.cta` (solid ember, 6px radius) survives in an earlier cascade layer under the gradient `.btn` (10px radius) — two primary-button silhouettes in one file; pages read fine only because later rules win.
- **S4-2.** The stats strip gradient differs between site (`ink → #3A2A20 → ember-d`) and webapp (`#571307 → #8C1D15 → #B3271E`) — same component, two recipes.
- **S4-3.** Games' `.hero h2{font-size:32px}` px rule and similar one-off px sizes break the otherwise rem-based scale.
- **S4-4.** QOTD's amber border + warm wash is the friendliest surface on the site — and nothing else borrows its warmth; the ritual feels imported from a nicer product.

---

## (3) FRESH DESIGN IDEAS — for the build–adapt–expand pool

**Idea 1 — "Quiet Mode": a real design variant for the Mental Health Corner (and Help Now).**
One body class (`.quiet`) + one alternate stylesheet block: suppress the tab pills, certbar, app promo, and bottom-nav commerce items entirely (footer keeps a single "Help Now" link); drop all emoji and gradients; switch the surface to flat Paper with Ink text; set crisis numbers in Archivo 800 at ≥2rem as tappable rows; widen line-height to 1.8. Buildable in a day — it's a CSS variant plus a template flag — and it converts the Corner's copy promise ("quiet, free of selling") into something a visitor can *see* is true. This is the single highest-trust design move available.

**Idea 2 — A drawn icon set in the logo's own language, replacing emoji.**
Commission/draw 12 single-weight stroke icons (flame, open book, shield, ladder, hose, cross/Star-of-Life, gauge, hard-hat, clipboard, compass, heart-hands, building) derived from the existing logo's geometry (the shield/flame/book mark is genuinely good — extend it). One SVG sprite, `currentColor`, tinted per track. Emoji stays only where it's the user's own content (🔥 streak counts). This one change removes most of the "dated template" read in S2-1 and gives the app, site, and social cards a shared visual vocabulary the emoji font lottery (Apple vs. Samsung renderings) currently denies them.

**Idea 3 — Track crests: give each certification a header band, not a 6px border.**
Replace the card top-border with a tinted header band per track: a deep-tint field of the track color carrying the cert name in white (or, for FF-I amber, Ink text — computed **6.52:1**, the only legible pairing for that color) plus the track icon from Idea 2. Cards instantly become scannable at wall scale (fixes S2-1/S2-2 triage and S3-2's vanishing amber in one move), cert pages get a proper "desk" identity, and the pathway ladders can be drawn as ascending crests — a collectible, return-visit visual ("your ladder, filling in") that fits the pathway strategy without a single cartoon.

**Idea 4 — One hero, ported everywhere; and one photographic moment.**
Adopt the webapp home's two-column hero (copy + Desk Check card — the strongest composition of the three) as the *only* hero, and port it verbatim to the static home and the app. Then break the card grid once per long page with a full-bleed duotone treatment (station/academy photography run through an Ember→Ink duotone so stock imagery lands on-brand) for the Profession hub and the home page's mid-point. One real human image — a candidate studying, an inspector with a code book — does more for "built by professionals" credibility with spouses and chiefs than any quantity of copy claims, and the duotone recipe keeps it from looking like stock.

---

## (4) WHAT IS GENUINELY GOOD — named precisely

- **Body-text contrast discipline is real, and I verified it rather than trusting it.** Ink on Paper **13.88:1**; Slate on Paper **5.42:1** / on white **5.95:1**; white on Ember **6.51:1**; the shipped two-stop button gradient passes end-to-end (6.51 → 5.19:1); the much-abused "white on brand red" trap is avoided everywhere it matters. Someone on this team computes ratios. It shows.
- **Dark mode is engineered, not inverted.** The sitewide dark palette (page `#1B1E22`, surfaces `#23262B`) swaps text-bearing ember for a tint `#FF9E85` because raw ember is 2.57:1 on dark — and the replacement pairs verify: dim text `#B7BCC2` on card **7.94:1**, price tint **7.58:1**. Correct/wrong states stay separated by border as well as hue. This is the best-executed system in the bake.
- **The affordance law is actually kept in the CSS.** Non-interactive `.card` gets `cursor:default`; hover lift + pointer are scoped to `a.card, .card.linkcard, label.card` only — in all three stylesheets. Most template-built stores fail exactly here (everything lifts, nothing's clickable). This one doesn't. Whoever set that rule, keep them.
- **The logo lockup is identical across surfaces** (inline SVG hashes match between site and app) and the mark itself — shield + flame + open book — is a legitimately good piece of identity: ownable, relevant, reproducible at 52px and at favicon size.
- **Craft details a cold designer notices:** tabular numerals on prices/scores/domain percentages; 3px `:focus-visible` rings in Ember Dark with a skip link; a `prefers-reduced-motion` block; 44px minimum tap targets on certbar/tabs at mobile widths; print `@page` footer carrying the tagline. The bones of a careful shop are here — which is exactly why the verdict above is about consolidation and restraint, not about starting over.

---

*Reviewer: fresh-eyes design lane (RR-F), no prior involvement with this product. All contrast figures computed from the shipped hex values (WCAG 2.x relative luminance); all counts taken from bake `c48c94f` files as listed. I did not assess content accuracy, pricing, or function beyond what the CSS/HTML itself declares.*
