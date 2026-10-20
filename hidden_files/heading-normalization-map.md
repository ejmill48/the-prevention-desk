# Heading-Normalization Map — h1→h3 skip repair (Accessibility lane, Round 2)

**Purpose:** Round 1 fixed landmarks/skip links/live regions but left systematic h1→h3 heading-level skips (WCAG 1.3.1 / 2.4.6 best practice): card `<h3>`s sitting directly under the page `<h1>` with no intervening `<h2>`. This map is the exact flip list for **next round**. No headings were changed this round — flips land only after the Designer's `.card h2` mirror rule (in progress this round) is in the stylesheets, so promoted headings keep today's card-title look.

**Method:** programmatic outline parse (Python `html.parser`, document order) of all 44 source pages (`files/site/*.html` post-generation + `files/app/*.html`), recording for every h1–h4 its text, whether it sits inside a `.card`, and its governing heading (nearest preceding h1/h2). A **candidate** = an `<h3>` whose governing heading is the page `<h1>`. Zero candidates duplicate an existing `<h2>`'s text (no text collisions anywhere).

## Totals

- **21 of 44 pages** carry skips; **23 pages are already clean** — including all six cert pages, all six pack pages, index, buy (static outline; its JS-rendered outline was normalized in Round 1), one-pager, study-plan, 404, about, advice, and app demo/index/pitch/tests.
- **102 candidate `<h3>`s**: **89 inside `.card`** (covered by the Designer's `.card h2` mirror rule) and **13 NOT in a card** (the mirror rule does *not* cover these — see Risk register).
- Ownership: **4 pages are generator-produced** (fix at the template, never the output): site/qotd-archive + site/qotd (gen_certs.py), app/qotd-archive (gen_qotd.py), flashcards (gen_flashcards.py). The other 17 are hand-maintained source pages.

## Per-page flip list

Notation: heading text as it appears today (emoji prefixes are part of the visible text). All are `<h3>` → `<h2>` unless flagged.

### Clean structural promotes — in-card, page has no competing h2 structure (flip freely once CSS mirror lands)

| Page | Source | Count | Headings |
|---|---|---|---|
| site/calculators.html | source | 3 | 👥 Occupant Load & Exits · 🧯 Extinguisher Sizing — Class A · 💧 Sprinkler Coverage |
| site/faq.html | source | 10 | The 10 FAQ questions, verbatim ("ICC or NFPA — which fire inspector certification do I need?" … "Who writes this material?"). Promotion also matches the page's FAQPage JSON-LD semantics. |
| site/glossary.html | source | 14 | The 14 term cards (Occupant Load, Means of Egress, Fire Area, Hot Work, Fire Watch, AHJ, ITM, High-Piled Storage, Travel Distance, Common Path of Travel, Fire Separation Distance, Occupancy Classification, Deflector Clearance, Rated Assembly) |
| site/legal.html | source | 5 | Privacy — the short version · Terms of use · Refunds · Affiliation · Corrections (these are the page's true top-level sections — clearest promote on the site) |
| site/timed-test.html | source | 3 | Member Sprint — 25 questions · Exam Sim — 50 questions · 📏 The Desk readiness standard |
| site/updates.html | source | 4 | NFPA programs are moving to NFPA 1030 · ICC fire inspector exams run on the 2021 codes · CFPS is a Fire Protection Handbook exam · How this page works |

### Promotes on pages that also have real `<h2>` sections (safe; note the resulting outline)

| Page | Source | Count | Headings + note |
|---|---|---|---|
| site/app.html | source | 4 | Practice that runs anywhere · The Play & Practice trainers · Progress that stays yours · Pricing, glossary & members. Page has 2 existing h2s; promoted cards become parallel top-level sections. |
| site/contact.html | source | 3 of 4 | Before you write · Departments & academies · Found an error? — promote. **"Send your question" is NOT in a card** (form heading) — see Risk register. |
| site/members.html | source | 9 | The 9 resource/member cards (Timed Code-Lookup Drills — Starter Pack … How membership works). Page's 2 h2s sit after the card grid; promotion makes the grid the outline's top level, which matches the page's actual structure. |
| site/products.html | source | 5 | Free Sample Packs · Members' Starters · Training Packets · Bundles & Upgrades · 🤔 Not sure where to start? — the four shelf cards are the page's top-level organization; promoting them is semantically the point of the page. The start-here card promotes with them to stay parallel (Conversion lane moved it above the catalog in Round 1). Page also has 8 section h2s below. |
| site/profile.html | source | 6 | Create your free account · Free Member vs. Paid Member · 📚 Your library lives here · AC Alex Carter (sample-persona card) · 📚 My Library · You're a Free Member — go PLUS. Page has no h2s today; tier-state sections render conditionally — promote all six so every state has a sound outline. |
| site/sample-pack.html | source | 6 | The six desk cards (🚒 Firefighter I · 🚑 NREMT EMT · 🧑‍🚒 Firefighter II · 🔍 ICC Fire Inspector I · 🏢 ICC Fire Inspector II · 📐 NFPA Certified Fire Inspector). Same six-desk card pattern as app/library + the archives — promote identically everywhere the pattern appears. |
| app/library.html | source | 6 | The six desk cards (same pattern as site/sample-pack; emoji differ slightly: 🔰 ICC Fire Inspector I · 🏆 ICC Fire Inspector II · 📏 NFPA CFI). Page has 8 h2s elsewhere. |
| app/pricing.html | source | 5 | Free sample packs · Members' Starters · Training Packets · Bundles & Upgrades · 🤔 Not sure where to start? — mirrors site/products.html; flip both in the same commit. Page has 10 h2s. |
| app/profile.html | source | 4 | Create your free account · Free Member vs. Paid Member · AC Alex Carter · What you have. Mirrors site/profile.html's first cards. Page has 1 h2. |

### Generator-produced (flip at the template)

| Page | Generator | Count | Headings + note |
|---|---|---|---|
| site/qotd.html | gen_certs.py | 1 | "📚 Missed a day? The archive has it" — **NOT in a card** (archive promo block). See Risk register. |
| site/qotd-archive.html | gen_certs.py | 1 today | "🚒 Firefighter I" — per-desk archive group heading. Only one desk has entries so far; the template emits one such h3 per desk **as the archive grows**, so the template flip fixes all future groups. Promote in template. |
| app/qotd-archive.html | gen_qotd.py | 1 today | "🚒 Firefighter I" — same pattern as the site archive; flip gen_qotd.py's group heading with it. |
| site/flashcards.html | gen_flashcards.py | 1 | "Deck complete" — **NOT in a card**; it's the player state heading shown when a deck finishes (inside the live-region flow). See Risk register. |

## Risk register — do NOT flip blindly

1. **site/games.html — 6 game titles, all NOT in a card:** ⏱️ Mini-Exam · 🃏 Flashcards · 🏁 Tab & Find — Lookup Racer · 🔎 Spot the Violation · 🧩 Fire Code Crossword · 🔤 Word Search. These are section titles inside `.game` blocks, and the page *also* has 3 grouping `<h2>`s. Promoting the six to h2 puts them parallel with the groupings — a human must first decide the intended outline (are the groupings parents of the games, or siblings?). **Also visual:** the Designer's mirror covers `.card h2`; games need a `.game h2` mirror or these change appearance. **Verdict: RISKY — outline decision + Designer coordination before any flip.**
2. **site/posters.html — 4 poster titles, NOT in a card:** Numbers That Fail Inspections · Hot Work Numbers · Egress Essentials · Extinguisher Basics. Inside poster blocks with their own styling; no mirror rule covers them. **Verdict: RISKY (visual) — Designer to confirm poster-title styling at h2 first.**
3. **site/contact.html — "Send your question" (form heading, NOT in a card).** The page has zero h2s today, so this becomes its first — global `section h2`-style rules may restyle the form block. **Verdict: CAUTION — flip with a visual check, or wrap the form in a card first (coordinator's call).**
4. **site/flashcards.html — "Deck complete" (gen_flashcards.py).** A runtime state heading inside the results flow; changing its level is safe for AT, but verify the deck-complete render path when flipping (it's adjacent to the `#fcSummary` live region). **Verdict: CAUTION — flip at template + runtime-click check.**
5. **site/qotd.html — "📚 Missed a day? The archive has it" (gen_certs.py, NOT in a card).** A promo/CTA block; h2 promotion is semantically fine but unmirrored visually. **Verdict: CAUTION — flip with visual check, or extend the mirror to this block's class.**
6. **Archive group headings (both qotd-archive pages).** The visible candidate count (1 per page) understates the pattern: one heading per desk group, growing with the archive. Flip at the template only; never hand-edit baked entries. **Verdict: SAFE at template level.**
7. **No text collisions:** no candidate duplicates an existing h2's text on its page, and no promotion changes heading *order* — levels only. Meaning/order risk is confined to games.html (item 1).

## Next-round flip playbook

1. **Gate:** Designer's `.card h2` mirror rule confirmed present in site + app stylesheets (and a decision on `.game h2` / poster coverage for the Risk register items).
2. Flip the 89 in-card candidates: source pages directly; the 4 generator pages at their templates (`gen_certs.py`, `gen_qotd.py`, `gen_flashcards.py`).
3. Handle Risk register items 1–5 individually with visual checks; games.html needs the outline decision first.
4. Rebuild (`build_all.py`), re-run the baked a11y guard (it asserts main/h1/skip/live floor — heading levels are *not* in the guard; a heading assertion is a candidate future guard once flips land), and re-census the outline with this map's parser to prove zero remaining h1→h3 skips outside the Risk register.
5. Keep the webapp out of this map — its heading structure is the Webapp Lead's lane (logged in Round 1).

*Generated by the Accessibility Professional, Round 2 (Oct 16, 2026), from a full outline parse of the 44 source pages. Companion guard: `qa.py --baked` (BAKED_LIVE_FLOOR = 126 baked / 52 per source set).*
