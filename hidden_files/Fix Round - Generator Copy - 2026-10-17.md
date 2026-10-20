# Fix Round — Generator & Copy Leftovers — 2026-10-17

Scope: Security Red Team §2 item 4 (pack-master links), Design hand-off
(og:image relative), Conversion P2 (PLUS-price pronoun). Sources only —
build_all.py was NOT run; baked views still carry the old strings until the
integration build. Nothing committed.

---

## Item 1 — Pack-master links repointed (Security §2 item 4)

The bake guard (build_all.py `exclude_pack_masters` / `assert_no_pack_masters`)
now excludes the six DRAFT masters (`ff1/ff2/fi1/fi2/cfi/emt-pack.html`) from
every bake — but live pages still linked to two of them (and in fact to all
six), so those links would 404 in every future bake.

**Judgment applied:** every found link's anchor text is "Get the free pack" /
"free sample pack" — they all promise the FREE SAMPLE, never the full master.
Per the fix brief, all were repointed to `sample-pack.html`, the legitimate
public sample-packs page. No link promising a full pack/master was found.

### Before census — hrefs to the six masters
| Location | Count | Detail |
|---|---|---|
| `~/workspace/tmp-build/gen_certs.py` (BODY template) | 1 pattern | `href="__SLUG__-pack.html"` — "Get the free pack" button on every cert page's Sample Pack card |
| `files/site/{ff1,ff2,fi1,fi2,cfi,emt}.html` (generated outputs) | 6 | one per cert page, its own slug (`emt.html → emt-pack.html`, `ff1.html → ff1-pack.html`, + ff2/fi1/fi2/cfi) |
| `~/workspace/tmp-build/gen_studyplan.py` + `files/site/study-plan.html` | 2 | `href="fi2-pack.html"`, anchor "free sample pack" (Week 1 task) |
| `files/app/`, `webapp/` | 0 | — |
| **Total hrefs** | **9** | |

### Changes
- `gen_certs.py`: `href="__SLUG__-pack.html"` → `href="sample-pack.html"`.
- Six cert pages: own-slug pack href → `sample-pack.html` (1 each).
- `gen_studyplan.py` + `study-plan.html`: `fi2-pack.html` → `sample-pack.html`.

### Adjacent non-href reference — also fixed (flagged separately)
`files/site/sw.js` CORE precache listed all six masters. Not an href, but in a
bake the masters are excluded, so `cache.addAll(CORE)` would 404 and the
service worker would fail to install. Removed the six entries (one segment);
`sample-pack.html` stays precached. `node --check` passes on the edited file.

### Deliberately left (not hrefs — correct by design)
- `build_pack.py` — generates the masters themselves (source review furniture).
- `build_all.py` `PACK_MASTERS` + guards — the exclusion mechanism itself.
- `qa.py` pack list — content checks on the masters as sources.
- Source `sitemap.xml` — already clean (only `sample-pack.html` listed);
  the bake-time sitemap scrub remains as belt-and-braces.

### After census
- hrefs to any of the six masters in `files/site` + `files/app` + `webapp`
  (html/js/ts/tsx, both quote styles): **0**.
- Master-href patterns in generators (`__SLUG__-pack`, study-plan href): **0**.

---

## Item 2 — og:image made absolute (Design hand-off)

Scrapers need an absolute URL; the static meta carried `content="og-image.png"`.
New value everywhere: `https://thepreventiondesk.com/og-image.png`.
Target file verified on disk: `files/site/og-image.png` (51,785 bytes) and
`files/app/og-image.png` (51,785 bytes, identical size — the same 1200×630 card).

### Before census — `og:image` with relative `og-image.png`
| Surface | Count | Files |
|---|---|---|
| `files/site/*.html` | 24 | about, advice, app, calculators, cfi, contact, emt, faq, ff1, ff2, fi1, fi2, games, glossary, index, legal, members, one-pager, posters, products, qotd, qotd-archive, sample-pack, updates |
| `files/app/*.html` | 7 | index, pricing, demo, library, pitch, qotd-archive, tests |
| Generators | 2 | `gen_certs.py` HEAD template (drives the 6 cert pages + site qotd + site qotd-archive), `gen_qotd.py` (app qotd-archive page) |
| `twitter:image` | 0 | no twitter:image meta exists on any surface — nothing to fix |

### Changes (generator/template level first, so regeneration can't regress it)
- `gen_certs.py` HEAD: og:image → absolute.
- `gen_qotd.py` page template: og:image → absolute.
- All 31 static HTML files above: same replacement in the source files
  (the generated outputs were hand-synced to the new template output, so the
  fix is live in sources even before the next generator run).

### After census
- Relative og:image remaining (site + app + generators): **0**.
- Absolute og:image present: 24 site files, 7 app files, both generators.

### Noted, out of scope
Pages with NO og:image at all (404, buy, flashcards, kit-fi2, profile,
study-plan, timed-test, the pack masters; generators buy_gen/gen_flashcards/
gen_studyplan/build_pack emit none) — absence, not a relative URL. Adding og
tags there is a separate design call, not this fix.

### Webapp — confirmed, untouched
`webapp/app/layout.tsx:28` sets `metadataBase: new URL("https://thepreventiondesk.com")`,
so Next resolves its og images absolutely. One grep, confirmed, left alone.

---

## Item 3 — Conversion P2: "Your PLUS price" pronoun

Conversion F-C: `"Your PLUS price: $53.10 (10% off)"` renders on visitor-facing
cards; "Your" addresses a membership the visitor doesn't hold. Replacement:
`"PLUS members pay $X (10% off)"` — which is also the phrasing the buy page
already used natively (`buy_gen.py` / `buy.html`: "PLUS members pay … (10% off)"),
so the surfaces now match the house pattern.

### Tier-bake precision (why the static fix is global, not per-bake)
The static site bakes ONE source file into visitor/member/plus views (build_all
copies the same HTML per tier and stamps a tier class) — there is no per-tier
copy substitution in the pipeline. The string therefore renders identically to
visitors, so it was fixed at the source for all bakes. "PLUS members pay …" is
truthful in every tier context, including for an actual PLUS member reading it.

### Before census — `Your PLUS price`
| Location | Count | Detail |
|---|---|---|
| `gen_certs.py` lines 264–265 | 2 | Guide card $53.10, Exam System card $89.10 (template for all 6 cert pages) |
| `files/site/{cfi,emt,ff1,ff2,fi1,fi2}.html` | 12 | 2 per cert page ($53.10 + $89.10) |
| `files/site/products.html` | 3 | $53.10, $89.10, $168.30 (Career Track) |
| `files/app/` | 0 exact | near-variant only: pricing.html renders `PLUS price: $X (10% off)` (no pronoun) |
| `webapp/` | 1 | `components/BuyButton.tsx:58` — see KEEP decision below |
| **Total** | **18** | |

### Changes
- `gen_certs.py` (2) + six cert pages (12) + `products.html` (3):
  `Your PLUS price: $X (10% off)` → `PLUS members pay $X (10% off)`.
- `files/app/pricing.html` (1): the near-variant render string
  `PLUS price: "+money(plusPrice(p.price))+" (10% off)` →
  `PLUS members pay "+money(plusPrice(p.price))+" (10% off)` — no pronoun
  problem existed; aligned so all three surfaces say the same sentence.

### KEPT, deliberately — webapp BuyButton (member-only context)
`webapp/components/BuyButton.tsx:58` renders
`Your PLUS price — 10% off applied` **only when `plusApplied` is true**, and
`plusApplied = price !== product.price` — true only when `priceFor()` served
the PLUS price, which (per the component's own comment and
`lib/entitlements.ts`) happens only for actual PLUS members on in-scope items
(Guides, Exam Systems, Career Track). A visitor or free member can never see
this string, so it genuinely addresses a member and keeps "Your" under the
fix brief's member-only exception. Webapp files were NOT changed (therefore
no webapp build/lint was run, per the brief's validation rule).

### After census
- `Your PLUS price` remaining: **1** — the gated webapp instance above.
- `PLUS members pay` now present: gen_certs.py ×2; cert pages ×2 each;
  products.html ×3; app pricing.html ×1; (buy.html ×1 pre-existing).

---

## Validation
- `python3 -m py_compile` on gen_certs.py, gen_qotd.py, gen_studyplan.py: **OK**
  (the apostrophe-in-f-string trap was avoided — no template prose changed).
- `node --check files/site/sw.js`: **OK**.
- App test suite (`node tests/run-tests.mjs` in files/app): **40/41**. The one
  failure ("Access tiers mirrored — demo switcher missing tier-visitor") is NOT
  from this fix round's edits: pristine HEAD passes 41/41 (verified via
  `git archive HEAD`), and the working tree's demo.html shows the "Preview as:"
  tier-switcher section removed — the parallel Security-F3 app fix in flight.
  That lane owns updating the assertion to the post-F3 reality. My app diff is
  exactly: og:image lines (pricing, qotd-archive) + the one pricing string.
- Webapp: no files changed → build/lint not run (per brief). metadataBase
  confirmed by grep only.
- build_all.py NOT run (per brief); baked views still carry the old strings
  until the integration build.
- Generators synced to `hidden_files/build-tooling/` (gen_certs.py,
  gen_qotd.py, gen_studyplan.py — byte-identical, `cmp` verified).
- Nothing committed.
