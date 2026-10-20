# Consumer Review — Website — 2026-10-16

Companion to "Consumer Review - App - 2026-10-16.md". Method: crawled every baked view (picker + visitor/member/PLUS + app copy) for broken references, exercised the tier system as each persona, audited price display per tier, and played the games surfaces (baked games page verified byte-identical to the source page the runtime click-tests pass on, apart from preview injections).

## Fixed in this pass

1. **Preview lock notes quoted two-generations-old PLUS prices.** The baked views' lock-note script (view_template.js) told visitors and members that PLUS costs "3 months $45 · 6 months $75 · 1 year $120" — the original launch-draft prices, predating both October price cascades. Every locked card on every page carried them. Now $39 / $65 / $89 everywhere, including the preview picker page, which carried the same stale line.
2. **Picker page loaded a missing script.** The preview launcher referenced analytics.js, which the bake never copied to the views root (tier folders had it; the root did not). Bake now copies it; full re-crawl of all baked views: **0 broken references**.

## Verified as a consumer (pass)

- **Tier behavior matrix:** locked cards dim their live content (opacity .45, grayscale) with pointer-events disabled, and gain a plain-language lock note; unlocked cards gain an "included" badge. PLUS packet prices (.plusprice) render only in the PLUS view. Profile page state blocks (visitor / account / upgrade, free vs paid tier lines) all exist in markup and CSS — the three personas see three different profiles, matching the app after its fix.
- **Library rule holds visually:** free shelf live for everyone; member shelf locked for visitors; PLUS shelf locked below PLUS. Purchased-packet language is access-only (no downloads) everywhere it appears.
- **Buy pages:** the PLUS price line reads "PLUS members pay $X (10% off)" — a true statement to any viewer, not a fake "your price" shown to visitors.
- **Games:** Racer / Spot the Violation / Mini-Exam feedback carries the CODE CHECK chip where a citation backs it; timed test pause honesty note present; answer-position balance guards pass in qa.
- **Prices:** post-cascade audit — every old price token zero across baked views; 52 buy buttons label-checked against their item prices, 0 mismatches.

## Advice tier (noted, not unilaterally built — mirrors the app review)

- **Tap targets ~37–40px** on game buttons and tabs (44px is the platform guideline) — same class of nit the app review found; a padding bump is a one-line CSS change when Eric wants it.
- **Motion is minimal** on the site as well (no transitions beyond button hovers) — the flashcard flip on flashcards.html is an instant swap, same as the app.
- The site has no streak/readiness surface (by design — those live in the app), so no parity gap to close.

## Bottom line

The site's three personas behave correctly and its prices are clean after two cascades. The one real consumer-facing defect was stale prices hiding in the preview chrome (lock notes + picker) — a surface the page-level audits never touched, because it is generated at bake time. Lesson recorded: audit the bake templates, not just the pages.

## Addendum (same morning, from the app review's follow-up sweep)

The app chat confirmed the pattern on its side: the app pricing page's **meta description** carried the original launch prices with their leading digits stripped ("Study Guides 9, Exam Systems 29, bundles to 59…") — invisible in every rendered view, wrong in search results and link shares, untouched by both cascades because nobody reads metas. Fixed app-side. The site's metas were then swept: **clean** — no site meta or og:description carries prices at all. Shared audit standard now reads: pages + bake-time chrome + metas, kind-vs-text, list-minus-price for every save figure.
