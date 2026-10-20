# Brand Rollout — Results — 2026-10-18

**Spec:** `Team Brand Decision - 2026-10-18.md` (same folder). Executed on tree d8a11c0 (Guardian Welcome build) as the only build in the tree. **The Guardian Welcome note was not touched** — verified by diff against the build-tooling synced copy of gen_certs.py: the only generator diff lines are the mark/tagline lines below; `GUARDIAN_NOTE` is byte-identical.

## 1. Vector rebuild — DONE
All production art rebuilt from one geometry source at **exact palette values only** (Ember #B3271E · Ember dark #8C1D15 · Ink #22262A · Slate #5A6570 · Paper #F7F4EE · Amber #E39B2D; heat gradient #8C1D15→#B3271E→#E4572E→#E39B2D in the OG/feature art only, as before). The packet's concept renders were NOT reused (not palette-exact, by the packet's own admission).

- **B-primary** — arched-top shield (the incumbent's roofline retired per the packet spec), leaf flame whose base point lands exactly on the book's spine, chunky two-slab book with a wide center gap and three Ember text-line strokes per page. Reads as the Desk's mark at 800 px and stays coherent at 48 px.
- **Bc compact** — same arched shield; one bold flame descending to a center point; two page wedges spreading from that point with Ember wedges between flame and pages. Verified legible at 32 px and 16 px.
- **C seal** — Ember ring, two-tone flame (Ember tongues, Amber inner), Ink book breaking the ring at the bottom with Paper pages. Detail is deliberately chunky: the first detail is what stamping/embroidery drops, so the seal is drawn bold enough to survive it.
- **One-color pair** — mono Ink (Ink shield, Paper detail) + mono Paper knockout (Paper shield, Ink detail), plus Bc mono variants.
- **Deliverables in `files/brand/`:** `logo-primary`, `logo-compact`, `logo-seal`, `logo-mono-ink`, `logo-mono-paper`, `logo-compact-mono-ink`, `logo-compact-mono-paper` (SVG + 800×800 PNG each). The incumbent filenames remain as **aliases of the new art** so every existing consumer keeps working: `logo-mark.*` = B-primary · `logo-mark-simple.*` = Bc · `logo-mark-mono.*` = mono Ink.
- **Lockups rebuilt with T2:** `logo-horizontal` (Ink wordmark, Ember T2 subline) and `logo-horizontal-reversed` (Paper wordmark, Amber T2 subline), SVG + 1400×267 PNG.
- **OG card recomposed** (1200×630; site, app, and webapp public copies identical): heat bar, B-primary, T2 in Ember. The webapp home's `og:image:alt` now matches the card ("… — Find it fast. Know why. Walk in ready.").
- **Play feature graphic recomposed** (1024×500): B-primary + wordmark + T2 on the heat band. Text widths pixel-verified (the first pass overflowed; Archivo 800 runs wide — title set at 60 px, ink extent 917/1024).

## 2. Favicon set from Bc — DONE
- `files/brand/favicon-16.png`, `favicon-32.png`, `favicon-48.png` (Bc, native renders).
- Site `favicon.png` and app `favicon.png` (800 px Bc) — **pixel-identical to the Bc render** (exact-diff probe).
- Webapp `app/favicon.ico` rebuilt with native-size PNG frames (16/32/48) — the 32 frame is pixel-identical to the Bc render (an earlier PIL-resampled ICO differed on 554/1024 edge pixels; rebuilt with native frames, now exact).
- App icons: `icon-192/512` = Bc tightly cropped so the shield fills the frame; `icon-maskable-512` and `apple-touch-icon` (180) = Bc padded on Paper; app `logo-mark.png` = B-primary (pixel-identical probe).
- **Lemon Squeezy 32×32 slot:** filled at the launch sitting from `files/brand/favicon-32.png` (Bc) — asset produced, wiring is a sitting step, noted here per the decision.

## 3. Tagline placement — DONE (T2 standing · T1 trust-close only)
Placement model ruled from the decision and applied uniformly: the header wordmark `<small>` and the lockup subline are the **standing slot → T2 everywhere** (global chrome does not vary per page); the **footer `.tag` keeps T1 only on the trust-close surfaces** (site about / one-pager / officers / buy; app departments = officer door, app pricing = checkout-adjacent). The webapp footer is global → T2; webapp trust-close pages carry T1 in the page body instead (officers closing block, one-pager closing line).

Swept (sources + generators, so regeneration cannot revert): **65 header mark groups → B-primary · 64 header smalls → T2 · 55 footer tags → T2 (exceptions held) · 10 poster/pack sign-off lines → T2 · app index meta → T2**. Generators updated and re-synced to `hidden_files/build-tooling/` (cmp-verified): gen_certs, buy_gen, build_pack, gen_qotd. **buy_gen's footer keeps T1 for its whole family** — buy.html **and the two Exam Room Kit pages (kit-fi2, kit-ff1)**, which buy_gen generates; the kit pages are purchase-decision surfaces carrying the buy CTAs and checkout reassurance, so T1 stands there as checkout-family placement (recorded judgment, consistent with the decision's "checkout" retention). Their header smalls are T2 like all chrome.

Also aligned: webapp meta descriptions (×2) + header small + footer + founding-block heading (see §4), print `@bottom-left` footers (webapp globals.css + static site/app styles.css — global print chrome → T2), static profile nav sign-off, Email Welcome Sequence sign-off (T2), sample-pack masters' sign-off lines ×6 (T2 — the masters are living sources of a deliverable), social pack tagline lines ×6 (bios, tagline spec, post sign-offs → T2; social profiles are front-door surfaces).

## 4. Drift kill — DONE, census zero
- "Built by an inspector. Backed by the code." — **0 instances** on every customer surface (site, app, webapp, social, email, docs). Its last carriers were the brand SVGs' `<desc>` elements — rebuilt.
- "Built by professionals, for professionals" (the signature-block third wording) — **0 instances** on customer surfaces. Its last live carrier was the webapp home founder heading ("Built by professionals, for professionals"), reworded to **"Written and reviewed by working professionals"** — deliberately NOT T1: the home page is not a named trust-close surface, so T1 there would break the T1 census. The Brand Kit signature block is fixed to the T2 signature (trust-close correspondence variant noted).
- **Not rewritten (historical/internal, per standing practice):** the redesign packet + this folder's decision documents (they quote the variants to decide on them), the Brand Growth Roadmap (Oct 17, prose mention), Brand Playbook – App Mapping (Oct 16 analysis snapshot), dated audit/decision records in `hidden_files/`, and two historical internal records that keep a "Save 45%"-era figure (different sweep, same rule). The governing docs (Brand Playbook, Brand Kit) name the killed variants only inside the rule that kills them.

## 5. Mission placements — DONE
- **M1 verbatim** → static About (new "Our mission" section), app library About ("Our mission" section), webapp home founder block ("Our mission:" paragraph), Brand Playbook position section, Brand Kit identity.
- **M2 verbatim** → webapp /products (own paragraph after the intro lede) and app pricing (after the intro). Static products.html is generator-owned chrome with hand-kept intro copy; M2 placed after the Bundles section. *(An initial framed adaptation on the webapp page was caught and corrected back to the decision's exact M2 text — boilerplate means verbatim.)*
- **M3's two-audience sentence verbatim** → static officers.html intro, app departments intro, webapp /officers closing block (with the T1 line).

## 6. Accent-bar rule + Playbook system rules — DONE
The accent-bar rule was found **already applied** on site + webapp (certbar inset accent underlines per track; per-track left edges/borders on track cards; the shield is never recolored anywhere — verified in the mark census: every shield instance fills Ember, mono variants aside). No new CSS was needed; the rule is now **codified** in the Brand Playbook's new brand-system section (mark system + Bc <48 px mandate + seal guard + one-color pair + accent rule + the full tagline placement map + the LS favicon note) and in the Brand Kit's rewritten mark section. Kit identity lines, alternates (T3 retired, T6 reserved, hero line noted), and signature block updated to the system.

**Observation, preserved not changed:** `webapp/components/DeskMarks.tsx` fills the *earned* shield glyph with the per-track accent color. That is a pre-existing product-glyph design (an achievement badge), not brand-mark presentation; the rollout unified its geometry to Bc only and left the earned-state fill logic untouched. Flagged here for any future brand review.

**Glyphs unified to Bc at 34 px** (below the 48 px threshold): `files/site/retention.js` `shieldSVG`, `files/app/app.js` Desk Marks glyph, `webapp/components/DeskMarks.tsx` `ShieldMark` — arched outline + Bc flame/book interior; earned/unearned stroke logic preserved. `webapp/components/Logo.tsx` rewritten to B-primary JSX (default 52 px = its only usage, the layout header).

## 7. Seal placement — asset + rule delivered; nothing placed
No qualifying surface exists today: there is no sticker run, no packaging, and no physical tab-kit box yet (the Exam Room Kit pages are digital products; posters are print, not packaging). Per the brief's own fallback, the seal ships as a production asset with its guard rule codified (§6); it is placed nowhere, and it appears on no header, checkout, or certificate-adjacent surface.

## Verification battery (all on the final tree)
- **Pipeline `build_all.py`: FULL GREEN — BUILD OK** (run twice; second run bakes the static print-footer fix). Baked a11y guard PASSED: 154 pages, aria-live 141 (floor 132).
- **App tests: 129/129.**
- **Webapp: build ✓ · lint clean** (rebuilt after the ICO swap; favicon route carries the exact asset).
- **Webapp audits:** TEI 106/106 · tutor 74/74 · voucher 22/22 · runstate 52/52 · account deletion 39/39 · retention ALL GREEN · missdeck ALL GREEN. (Tutor audit flaked once on E3/F2 — the documented store-read-after-write flake, here triggered by an accidental corpus-build invocation in the audit loop; identical re-run passed 74/74 with no code change. The corpus pair `webapp/data/tutor/{corpus,manifest}.json` was regenerated by that invocation — counts unchanged, 623 chunks / 550 questions — and is committed with this rollout.)
- **Censuses:** drifted wordings **0** (sources + all baked views + webapp output) · incumbent shield geometry (`M120 18…`) **0** · T1 present **only** at: site about/buy/kit-ff1/kit-fi2/officers/one-pager footers, app departments/pricing footers, webapp /officers + /one-pager body lines (sources, bakes ×3 tiers, and webapp build output all agree) · header marks = B-primary (baked index carries the new path; header small = T2 caps on index and about alike) · favicon pixel-probes exact (§2).
- **Guardian note:** untouched (generator diff proves only brand lines changed).

## Files of record
- Production art: `files/brand/` (new: logo-primary/compact/seal/mono set + favicon-16/32/48; aliases + lockups + OG/feature recomposed).
- Rules: `files/Brand Playbook.md` (position + brand-system section), `files/brand/Brand Kit.md` (identity, mark, signature).
- Surfaces: static site + app (all pages via sweep + generators), webapp (Logo, DeskMarks, layout, globals.css, home, officers, one-pager, products, favicon.ico, og-image.png).
- Sitting note: **LS favicon slot ← `files/brand/favicon-32.png` (Bc)** at the launch sitting.
