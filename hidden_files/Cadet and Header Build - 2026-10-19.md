# Cadet Tab + Header Layout — Build Record — 2026-10-19

**Authorization:** team digestion approved by Eric (Oct 19, ~2:40 PM PDT) with ONE amendment.
**Status: READY-TO-DEPLOY** at the commit named in §6. **NOT redeployed** — the sequencing
fence held; this build rides the consolidated redeploy that follows the forensic sweep's
fix pass, released by the Coordinator.

## ⭐ Eric's amendment — as built (supersedes the digestion's Log-in either/or)

The top-right header control is **state-aware**: signed OUT it reads **"Log in"** (one tap
to the login flow, exactly as before); signed IN it reads **"My Career"** (the member's
door). No separate small Log in link; no two-tap penalty. **The C&C dissent recorded in
the digestion is resolved by this amendment** — the dissenting seat's outcome (Log in
survives for visitors) and the majority's outcome (one control, no added height) are the
same build. On the static surface, which has no Supabase session, the same single door
carries both states and the bake's body tier classes (`tier-member` / `tier-plus`) flip
which state shows — default (visitor) state is "Log in".

## 1. Per-element verdicts

### E2 — track group labels become links — **BUILT (webapp + static)**
- Webapp: `ChromeNav` certbar group labels are now Links to the lead desks
  (FF→/cert/ff1 · Inspector→/cert/cfi · EMT→/cert/emt · HazMat→/cert/hazmat-awareness),
  same targets as the homepage track buttons; label color unchanged (#a7b4c2, 7.23:1);
  lead accent underline per group (gl-ff/gl-insp/gl-emt/gl-haz). The 9 cert links were
  already links and already comply.
- Static: all 53 transformed pages × 4 = **212 lead links**; generators (gen_certs,
  buy_gen, build_pack) carry the same strings so the pipeline cannot revert them.
- QA: `qa.py`'s four-tab certbar guard encoded the old decorative-span shape; its markers
  were updated to assert the new lead-link shape + group order (checker follows the
  ruling, as with prior chrome changes). App: **N/A** (no certbar — digestion-noted).

### E3 — three-zone header — **BUILT (webapp + static; app phase 2 built)**
- Webapp: Station chip top-left (line-drawn station glyph, arched bay door, finial flag;
  visible "Station"; full "Back to the Station" is the accessible name at every width);
  center brand pair (primary mark on desktop, **C4 simplified-cut geometry on phone** (corrected Oct 19, 2026, overnight rotation — "Bc compact geometry" was the retired name; the LogoCompact component and logo-compact.svg now carry the C4 simplified cut) — new
  `LogoCompact` component mirroring `files/brand/logo-compact.svg`); right zone = the
  state-aware control (door glyph / amber-topped ladder glyph, ≥44px). Header is a
  1fr/auto/1fr grid inside the same row heights.
- What left the header to pay for it: Join free (lives on /login + its doors; still
  render-suppressed on Corner routes per SW-29 — now absent estate-wide from the header),
  the member's display name (it is the member home's greeting), and **Log out — moved
  onto the member home itself** (/profile, under the profile head). My Career door =
  /profile renamed at the door: tab, header control, footer link, and the page's
  loading/visitor H1s all read "My Career"; the greeting H1 (member's name) unchanged;
  the settings form's section name survives as **"My Profile — account settings."**
  My Library keeps its name and tab. Career Passport (P1) grows behind this same door.
- Phone geometry (deviations from the digestion's numbers, geometry-proven): the row
  holds ≈ the V-02 budget (C4 simplified cut 40px — corrected Oct 19, 2026; "Bc" retired — name 0.95rem, tagline out of the phone header);
  the **full chip phrase appears ≥721px**, not ≥480px — at 480–640px the full phrase +
  a never-truncated name + the full door cannot fit one row; the ruled short form
  "Station" shows instead (accessible name is always the full phrase). At ≤420px the
  door's decorative glyph yields so the row never overflows (the estate's
  zero-horizontal-scroll record is preserved by construction); the name wraps rather
  than truncates at the narrowest widths, as the pre-E3 wordmark already did.
- Static: the same three-zone row stamped on 53 pages (Corner pages EXCLUDED — FE6-02
  stand-down; their headers are byte-untouched, verified); header becomes a column, so
  the Primary nav takes its own line beneath the brand row on desktop (on phone the
  nav was already display:none ≤640 — phone header height class unchanged). Static
  profile.html title + H1 renamed "My Career".
- App (phase 2): brand centered at the top (CSS); Profile → **My Career** in the
  bottom nav (×11 incl. the active-state variant) and the top Primary nav (×11);
  app profile page H1 + title renamed; gen_qotd.py (which generates the app QOTD
  archive page) patched to match.

### E1 — Cadet — **BUILT (all three surfaces)**
- Tab: **Cadet is FIRST** among the tabs on webapp + static (🎓 Cadet → /cadet ·
  cadet.html). Homepage "No cert yet" card's primary door retargeted to the hub on
  webapp + static (the Road In link stays as the card's second door).
- Hub (/cadet · cadet.html): H1 + the probie teaching line ("Once you're hired,
  you're the probie. This page is for the road to that day.") + adult/older-teen
  framing; a "Which door am I?" chooser (academy / EMT class / still deciding);
  doors to the Academy room, the EMT Class room, The Road In, Pick Your Track
  (/#tracks), Set Yourself Up for Success, Free Credentials & Readiness (/start-here),
  and the Daily Size-Up; the teen bridge as a prose pointer to the Division Start
  Here ADULT page with the safeguarding line printed on the hub itself.
  **No buy doors on the hub** — verified by census: the hub's own door set is
  exactly {academy, emt-class, hiring-road, /#tracks, SYS, start-here, qotd,
  signup/profile (Join free)} on both surfaces. (The global tab bar and footer carry
  their standard Products links on the hub as on every page — chrome, not hub doors.)
  Kids Corner fence holds: no shared doors/links in either direction; the only
  contact is the teen-bridge pointer to the adult page.
- Rooms — **BUILT IN FULL, not in-preparation stubs.** Both drafted in Station voice
  from verified estate material only: "Going to the Academy?" (homepage academy card,
  FF-I desk facts from lib/certs.ts — NFPA 1010 Ch. 6 basis + WA's NFPA 1001 (2019)
  layer printed as the estate prints them, AHJ/academy-run evaluation — The Road In's
  CPAT + application-consistency facts) and "EMT Class Coming Up?" (homepage EMT card,
  the desk's NREMT domain framing, scenario-sample promise, the verified $104
  per-attempt fee). No new factual claims about academies or EMT programs; both rooms
  door to the cert desks + the free 15-question samples, never to buy links.
- SYS doored per the digestion map: from the hub, and from Start pathways —
  /start-here (webapp), start-here.html (static), app start-here.html all gained the
  "Set Yourself Up for Success" door section. Sitemaps: +3 routes (webapp), +3 URLs
  (static).

### E4 — CADET merch variant: input only, rides the §7 packet (no build) — **as digested.**

## 2. Batteries (all run on this tree, this build)
- Pipeline `build_all.py`: **BUILD OK** — corpus-freshness gate (550/550) inside,
  site QA green (incl. the updated E2 certbar guard), bake + baked a11y guard passed.
- App tests standalone re-run: **142/142**.
- Webapp `npm run build`: green (all three /cadet routes prerendered); `npm run lint`: clean.
- tierfix audit: **38/38** (baseline held).
- Censuses: static Corner pages byte-untouched (git-clean); webapp Corner prerender
  commerce census = 0; Cadet hub buy-door census = 0 (both surfaces, §1).

## 3. Observed, NOT mine — flagged for the Coordinator
- Pipeline-regeneration drift surfaced by this run: `files/app/diagdata.js`,
  `files/app/lab.js` (generator-true data state).
- **The forensic sweep's fix pass was landing concurrently in this tree** (it also
  held the `next build` slot early in this build). Token-level diffing against HEAD
  found its hunks co-mingled with this build's in: `files/site/index.html` (Ask the
  Desk tutor card href → `../app/tutor.html`), `files/site/faq.html` (desk-count
  copy), `files/site/officers.html` (meta description), `files/site/styles.css`
  (mid-file rules), every `files/app/*.html` footer (Corner-link line normalized to
  the estate footer), `files/app/help.html` (BYOB anchor), `files/app/pricing.html`
  + `files/app/profile.html` (copy), `files/app/styles.css` (mid-file rules), and
  `files/app/help-now.html` (the same footer normalization — chrome only, crisis
  content untouched).

## 4. Commits (split, deliberate)
- **Committed by this build:** the webapp surface (diffs verified line-by-line to
  contain only this build's changes) and the generator/tooling sync + records —
  commit ids in the delivery report.
- **Left in the working tree, NOT committed by this build:** all `files/site/*` and
  `files/app/*` changes from §1 (chrome transform, new Cadet pages, sitemap, CSS
  appends, app labels/cards). They are co-mingled with the fix pass's hunks in the
  same files (several are single-line files where hunks cannot be separated), and
  staging them under this build's name would sweep another lane's work into this
  commit. The batteries above ran on this exact tree state, and the consolidated
  redeploy builds from the tree — the Coordinator's consolidation commit takes
  these files whole. Manifest: files/site — 53 transformed pages + cadet.html,
  cadet-academy.html, cadet-emt-class.html (new) + styles.css (appended block) +
  sitemap.xml (+3 URLs) + profile.html/study-plan.html/flashcards.html tab variants;
  files/app — 11 pages' nav labels, profile.html H1/title, index.html Cadet card,
  start-here.html SYS door, styles.css (appended block).
