# Lane 3 — Fix Pass (Keep-Going Wave) — 2026-10-19

**Base:** HEAD `f8dd5c5`. **Charge:** fix Lane 1 + Lane 2 findings in the order given; a
different agent rechecks — this record makes no recheck verdicts of its own.
**Quarantine held:** EG-1…EG-5, emt-028, 8A×4, 8B×2, the CFI label/presentation,
61 DRAFT tips, shirt words, PF micro-batch content, and ALL Mental Health Corner
copy/pages — zero Corner files appear in this pass's diff (`files/app/wellbeing.html`,
`files/app/help-now.html`, `files/site/wellbeing.html`, `files/site/help-now.html`,
`files/site/mh-resources.html` all untouched).

## Fixes

### 1. Lane2-F1 (S2) — static horizontal overflow 641–~906px — FIXED
`files/site/styles.css` (appended band rule): `@media (min-width:641px) and
(max-width:929px){ header nav[aria-label="Primary"]{flex-wrap:wrap;width:100%;margin-left:0;row-gap:2px} }`.
The offender is the header Primary nav (the nav Lane 2's probe isolated by
`aria-label="Primary"`; it sits in the header's second row, not the footer) —
864px intrinsic, non-wrapping. In the band only, the same row now wraps within
the header's content width. Content, order, phone behaviour (≤640px the nav is
hidden, unchanged) and desktop behaviour (≥930px, one row) are untouched. The
band end is 929, not Lane 2's "~906": rendered, the overflow persisted at
907px and the first clean unwrapped width is 930px (see Found-by-this-lane 1).
Rendered verification: see Battery / rendered checks below.

### 2. Lane2-F3 (S3) — "FIRE INSPECTOR" track label clipped — FIXED
One rule added inside the existing ≤640px first-viewport block in all three
stylesheets that ship the component — `files/site/styles.css`,
`webapp/app/globals.css`, `files/app/styles.css`:
`.trackbtn.t-insp b{white-space:normal}` (webapp spelling `.trackbtn.t-insp b { white-space: normal; }`).
Only the long label wraps, at its word space, never mid-word; the other three
labels' rendering is unchanged, the four buttons stay one row, and there is no
horizontal scroll. Rendered verification below.

### 3. Lane2-F2 (S3) — static + app hero CTA below the fold — FIXED (both halves)
Same source-order cure as the webapp's 6B-03 branch 2:
- `files/site/index.html`: the CTA anchor pair (`Get the free sample pack` +
  `See products & prices`) moved from after the hero lede to directly after the
  station line, above the lede. Word multiset of the file verified identical
  before/after; nothing else reordered (cta-notes stay after the lede, matching
  the webapp's cured shape).
- `files/app/index.html`: the hero's structure is the same shape (station line →
  lede → welcome line → CTA → note), so the move was safe and was made: the
  `Try the free demo` CTA now sits directly after the station line, above the
  lede. Word multiset verified identical. (The appbar Download mitigation was
  therefore not needed, but is still true: appbar button renders in-fold.)

### 4. Lane1-L3-03 + L3-04 (S2) — app homepage missing named slots — FIXED
`files/app/index.html`, all sections lifted from the static homepage
programmatically (byte-verbatim copy; only door hrefs retargeted to app
surfaces, itemised below). Canonical positions confirmed against
`webapp/app/page.tsx` + `files/site/index.html`, which agree:
- **Play & Practice** inserted between the games band and Start (canonical
  slot 7). Doors: Lab → `demo.html#lab` (the app's Lab front door, the same
  target the app's Everything grid and funband use) · Games →
  `demo.html#demo-top` (card copy lifted verbatim from the app's own Everything
  grid card, since the static section's door row carries no Games card) ·
  Flashcards → `demo.html#deck-picker` · Calculators → `library.html#tools` —
  **choice recorded:** the app has no calculators.html; its own calculators
  live as the Library page's tools shelf (all three calculators, in-app), so
  the door points there instead of the absolute web door. The static section's
  two status cards and bottom row ride verbatim; its bottom "See the games"
  button retargets `games.html` → `demo.html#demo-top`, and "Become a member —
  free" keeps `profile.html` (the app has that page). **No text trimmed.**
- **How It Works** inserted between Start and the app's "The app — the whole
  Desk, in your pocket" section (canonical slot 9). Verbatim (verified
  identical modulo hrefs — it carries no hrefs). **No trims.**
- **The Two Front Doors** inserted between Math/proof and Ask the Desk
  (canonical slot 11). All text verbatim (text-only diff vs static = identical,
  prices $0/$59/$99 unchanged). Door retargets only, because the app lacks
  buy.html/products.html/desk pages: sample buttons `ff1.html` →
  `demo.html?deck=ff1`, `emt.html` → `demo.html?deck=emt` (the same deck doors
  the app's Start cards use); the four buy buttons `buy.html?item=…` →
  `pricing.html`; "See products & prices" `products.html` → `pricing.html`;
  crew card `products.html#crew` → `pricing.html#crew` (the anchor exists on
  the app pricing page). **No text trimmed.**
- **Before You Ask** inserted between Pricing and the closing band (canonical
  slot 22). Verbatim (identical modulo hrefs); the one door retargets per the
  DN-2 mapping: "See the full FAQ →" `faq.html` → `library.html` (the app's
  FAQ/Library page). **No text trimmed.**
- The DN-2 comment was rewritten to map ALL canonical slots honestly: it now
  names Play & Practice, How It Works, The Two Front Doors, and Before You Ask
  as their own named sections with their app door targets, keeps "The app…"
  mapped to the Get-the-app slot, and keeps the Pricing and Profession lines.
- No existing app section was removed.

### 5. Lane1-L3-06 (S3) — app Start section beginner card — FIXED
Restored to `files/app/index.html`'s Start section as the FIRST card of the
canonical row (canonical order read from webapp + static: No cert yet →
Academy → EMT → Switching). Copy lifted byte-verbatim from the static card;
doors retargeted: "Start at Cadet →" → `/cadet` (the same target the app's
existing Cadet card uses, as charged) and "The Road In — how hiring actually
works →" → `/profession/success/hiring-road` (the estate's web route for that
room, verified in Lane 1 L1-01; the app has no hiring-road page). The app's
extra Start cards (the second row: 🎓 Cadet · 🧭 The Profession · 🏢 For
departments & training officers · 💚 Help Now) are **kept as app furniture**,
as charged.

### 6. Lane1-L1-09 (S3) — no Cadet in app navs — FIXED
`🎓 Cadet` added as the FIRST item of the top Primary nav on all 11 app pages
that carry one (`demo, departments, help, index, library, pricing, profile,
qotd-archive, start-here, tests, tutor`), href `/cadet` — the same web door the
app homepage Cadet card uses (the app has no cadet.html; the estate's app
convention for web doors). The bottom nav is untouched. The two Corner pages
carry no Primary nav and are fenced — untouched. **Generator cured:**
`files/app/qotd-archive.html` is generator-stamped by
`hidden_files/build-tooling/gen_qotd.py`; the generator's template received the
identical nav cure (and the brand cure in Fix 7), and its header/nav chunk now
matches the shipped page byte-for-byte. The `~/workspace/tmp-build/` mirror
copies of every generator changed in this pass (`gen_qotd.py`, plus
`gen_certs.py` / `buy_gen.py` / `build_pack.py` from the L2-03 fix) were synced
and cmp-verified identical.

### 7. Lane1-L2-05 (S3) — app brand mark is not a link — FIXED
On the same 11 non-Corner app pages, the header brand (mark + wordmark) is now
wrapped in `<a href="index.html" aria-label="Back to the Station">` with an
inline flex-column style replicating the header's own layout (column, centered,
14px gap — the header's gap), plus `color:inherit;text-decoration:none`, so
there is no visual change. Corner pages excluded as charged (Quiet-Mode chrome
is fenced; not touched at all). Same cure applied inside `gen_qotd.py`.

### 8. Lane2-F7 (S4) — app bottom nav crowding at 390 — FIXED
`files/app/styles.css` (appended): at ≤480px, `.bottomnav a` takes
`font-size:clamp(.45rem,2.05vw,.72rem)`, zero side padding, `letter-spacing:-.01em`.
The scale is the one the rendered geometry required: the widest label,
"My Career", previously ended ~15px past the viewport edge at both 360 and
390; at 2.05vw it ends at 359.1 / 388.1, inside both viewports, and
"Departments" ends clear of the next label (ranges in the rendered checks
below). All six items stay in the bar. Nothing else in the bottom nav changed.

### 9. Teen-bridge fragment (Lane 1 S4 note) — FIXED
- `webapp/app/cadet/page.tsx`: teen-bridge link `/start-here` →
  `/start-here#kids-corner` (only the bridge link; the Free Credentials door
  keeps `/start-here`).
- `files/site/cadet.html`: teen-bridge link `start-here.html` →
  `start-here.html#kids-corner` (same scoping).

## Disposition investigations that became fixes

### Lane1-L2-03 — became a FIX
Investigation: static `profile.html` DOES carry a sign-in door — inside the
visitor-state "Create your free account" card: "Already have an account?
**Sign in**" → `#note-signin` (reveals "Sign-in happens on the web — members
land on their own profile…"). Per the charge, the door was repointed:
`class="career-door"` href `profile.html` → `profile.html#note-signin` on all
56 static pages that carry the door (the 3 pages without it are exactly the
Corner trio — untouched), and the CAREER constant was cured identically in the
three generators that stamp it (`gen_certs.py`, `buy_gen.py`, `build_pack.py`;
mirrors synced, cmp-verified). Recorded honestly: the static door is ONE anchor
serving both states, so the href is shared — for signed-in members the fragment
target lives in the hidden visitor block, the browser does not scroll, and the
landing is the same page top as before; for visitors it now lands on the actual
sign-in door instead of the page top. No words changed — Eric's ruled
state-aware labels are untouched.

### Lane1-L3-05 (calculators half) — became a FIX; (practicals half) disposition stands
- **Calculators:** the app DOES have its own calculators surface — the Library
  page's tools shelf (`library.html#tools`, all three calculators in-app). Per
  the charge's condition, the Everything grid's "🧮 Run the Numbers" door was
  repointed `/calculators` → `library.html#tools`, and its now-false
  "(Continues on the website.)" parenthetical was removed (the only words
  changed in this pass's app-index work, and they changed because the repoint
  made them untrue). The absolute `/calculators` door no longer appears on the
  app homepage.
- **Practicals:** the app has no general Practicals page. Its only practicals
  surface is the HazMat-Awareness-only section in the demo (`demo.html#practicals`),
  which the app's Library already doors with its correct HazMat label.
  Repointing the general "station by station" Everything card there would
  mislabel its scope, so `/practicals` stays as the verified live-resolving
  absolute web door.
- **"Join the Desk — free":** disposition stands — surface-appropriate
  adaptation inside the app (the app needs no "Get the App" door).
- **Static Ask-the-Desk → `../app/tutor.html`:** stands as recorded — the tutor
  lives in the app surface; the door is correct as shipped.

## Dispositions (not fixed — reasons for the wave record)

- **Lane1-L3-10 (/app/ links):** coordinator verified live on the current
  deployment: `/app/` → 308 → `/app` → 401 gate; `/app/wellbeing.html` → 401;
  works as deployed. Residual = deploy-manifest dependency, noted. No change.
- **Lane1-L2-08 + Lane 2 header stack numbers (records reconciliation):** the
  rendered webapp stack 170.8 / 174.4 / 169.8 at 360/390/480 supersedes both
  the V-02 ≈244/≈138 figures and the 168 constant-arithmetic. Static's
  non-sticky tabs/certbar is E3-by-construction. Lane2-F4's 721px ballooning =
  the ruled E3 column header + wrapping bars at tablet width — disposition;
  the F1 cure changes the 721px static stack's composition (the Primary nav
  now wraps into rows inside the header instead of overflowing), and the new
  rendered static stack number is reported in the rendered checks below.
- **Lane1-L3-08 (Codie placement):** carried from the integration phase with
  reasons; extraction would cut a section apart against the fences; md5
  control intact (this pass changed zero Codie lines — verified in the diff).
- **Lane1-L4-02 (bake lacks tests.html):** BY-DESIGN, deliberate. Found in
  `hidden_files/build-tooling/build_all.py` bake step: "excluded app
  tests.html from the bake (Site Review F-08)" — tests.html is the same test
  tooling as the excluded `tests/` directory (an inline runner over
  checks.js), not a product page; the app SW precache in the sources drops it
  too. Not an accidental manifest omission; no fix.
- **Lane1-L1-03 (rooms' sample-door compression):** desks carry the sample
  on-page, verified; friction only. No change.
- **Lane1-L1-08 (door label):** shipped "Set Yourself Up for Success" is Eric's
  ADOPTED program name and supersedes the digestion's "First Application Kit"
  door label; the Daily Size-Up hub door is additive. No change.
- **Lane1-L2-02 (empty SSR authnav):** client component, source-proven in two
  passes; an SSR signed-out default risks flashing the wrong state to
  signed-in members. No change.
- **Lane1-L3-07 + L3-09 (app extra sections + surface-specific headings):**
  recorded divergences; slots verified present under surface titles by the
  prior recheck. This pass added the four missing named slots (Fix 4) without
  removing or renaming any app section or heading.
- **Lane2-F5 (records correction):** FE-8's "320px to the H1" reads **355.6px**
  rendered on fi1/ff1; 320 ≈ the certbar bottom (315.6). The cure's substance —
  867 → ~356 — stands; the corrected figure is 355.6.
- **Lane2-F6 (Quiet header 69 static vs 124.4 app):** both logo-only as
  designed; variance recorded; Corner fenced anyway. No change.
- **Chip phrase switch ≥721:** Lane 2 rendered CONFIRMED exactly 721; the ≥480
  spec figure remains a recorded geometry deviation — can't fit, proven twice.
  No change.
- **Lane1-L4-05 note (911 on neither Corner page):** Corner copy is Eric-gated;
  observation only, NEVER a fix. No change.

## Battery / rendered checks

**Rendered verification** (chrome-headless-shell 152, Lane 2's CDP method, run
against the fixed sources and the fresh webapp prerender):
- **F1:** `scrollWidth == clientWidth` at every probed width — 641, 700, 721,
  800, 906, 907, 915, 929, 930, 1000 — on static index, cadet, and fi1. In the
  band the Primary nav wraps to two rows. At 721 the static at-rest stack now
  renders **598.9px** (header 204.3 · tabs 108.6 · certbar 286.0) vs Lane 2's
  581.8 — the wrap moved ~17px from horizontal overflow into header height;
  the F4 disposition stands with this as its new rendered number.
- **F3 (track label):** label `scrollWidth == clientWidth` at 360/390/430 on
  all three surfaces (static 69/75/84, app 69/75/84, webapp 69/75/84); all four
  buttons share one row top everywhere; FIRE INSPECTOR renders on two lines;
  zero page-level horizontal scroll.
- **F2 (hero CTA):** static pair bottom **929.7 → 660.5** at 390×844 (inside
  the fold); app hero CTA **1237.0 → bottom 800.9** (inside the fold).
- **F7 (bottom nav):** label ranges at 360 — Departments 257.3–302.9, My Career
  322.6–**359.1** (inside 360); at 390 — Departments 277.3–326.7, My Career
  348.6–**388.1** (inside 390); no label overlap, `scrollWidth == clientWidth`
  at 360/390/480. (Pre-fix rendered ranges for comparison: My Career
  347.7–404.6 at 390 and 322.7–375.3 at 360 — clipped in both.)
- **Fixes 6+7:** app index header height **228.4px before and after** (brand
  wrap = zero layout shift); first Primary-nav item renders "🎓 Cadet" →
  `/cadet`; header brand link present → `index.html`, aria-label "Back to the
  Station". Post-pipeline, the regenerated `qotd-archive.html` still matches
  the cured `gen_qotd.py` template byte-for-byte in header/nav, and the fresh
  bake carries the new homepage sections, the Cadet nav item, and the
  repointed career door.

**Battery chain on the integrated tree** (HTTP-level batteries run with
`GATE_ENABLED=0` in env, per the standing rule):
- Pipeline `build_all.py`: **BUILD OK** — corpus-freshness gate **550/550** ·
  app tests **142/142** · baked a11y guard passed · ZIPs fresh. The only
  pipeline-regenerated files beyond this pass's edits were the six
  `hidden_files/pack-review/*.html` pages, whose diffs are exactly the cured
  CAREER constant's header line — committed with the fix.
- Webapp: `next build` exit 0 · `eslint` exit 0.
- tierfix **38/38** · webhook-cure **19/19** · account-deletion **44/44**
  (the deletion battery rides as in the integration phase's chain).

## Commits / deployment

- **Fix commit `0a6bf8e`** (81 files, explicit paths only): the nine fixes +
  L2-03/L3-05 fix-halves + 4 cured generators + 6 pack-review artifacts.
  The other lanes' dirty set (crons, Competitive Run-Through, Skills/Trust
  docs, desk logs, brand PNGs, agent_notes) is untouched and uncommitted.
- **Redeploy (integration method):** snapshot rebuilt from HEAD `0a6bf8e`
  (git archive, hash-verified against HEAD for key files) + fresh bake
  (`views/app` → `public/app`), deployment-layer `vercel.json` (noindex)
  preserved, `build_splits.py` rebuilt + verified (corpus 7 parts · emt/ff1
  2 parts each · lab-data a/b · vault 9 parts, byte-joins verified),
  `package-lock.json` omitted as before, manifest hygiene — **315 files,
  none >97 KB, no `.devdb*`** — 24 changed files uploaded, 0 failures.
  `GATE_PASSWORD` / `GATE_ENABLED` untouched.
- **Deployment `dpl_DFNY8GawDSq5rkZkzUi8k2rUgNA6`** — READY, production
  target, alias-bound (`the-prevention-desk.vercel.app`). Smoke: `/` → 401
  gate holding page · `/app/` → 308 → `/app` · `/app/index.html` → 401 ·
  `X-Robots-Tag: noindex` — the gated posture is unchanged. Artifacts:
  `~/workspace/tmp-build/preview-deploy/{deploy-manifest-lane3.json,
  deployment-args-lane3.json, deployment-result-lane3.json}`.

## Found by this lane (not reported by Lane 1 or Lane 2)

1. **Lane 2's F1 band end was mis-measured.** "~906px" was the nav's width in
   the 721px probe, not the band edge: rendered, the overflow persisted at
   907px on index/cadet (scrollWidth 918) and the first clean unwrapped width
   is **930px**. The cure's band is therefore 641–929px.
2. **The F1 offender is in the header, not the footer.** Both Lane 2's finding
   text and the charge's parenthetical say "footer Primary nav"; the estate
   has exactly one `aria-label="Primary"` nav per page and it is the header's
   second row (the footer has no `<nav>`). The cure targets that nav.
3. **The app has its own calculators surface** — `library.html#tools` (all
   three calculators in-app). Lane 1 recorded only "the app has no calculators
   page"; the Library tools shelf is the app's calculators home and now
   carries both the new Play & Practice door and the Everything door.
4. **Bottom-nav geometry:** the bar's anchors measure ~43px wide on a ~69px
   pitch (flex `1 1 0` notwithstanding) — the visible defect is the *label
   text* running past the viewport edge, so a label font-scale is the lever
   that cures it; flex/gap changes alone would not have moved the text.
5. **Deploy-lane process note:** `/tmp` is a 512MB tmpfs. This pass's first
   snapshot extraction filled it mid-write and silently produced a mixed
   snapshot (a truncated `vercel.json`, stale cadet page); hash-verification
   against HEAD caught it, and the snapshot was rebuilt on disk under
   `~/workspace/tmp-build/`. Future deploy lanes: extract snapshots on disk,
   never `/tmp`, and hash-verify before `build_splits.py`.
6. **Post-commit working-tree state (flagged, not swept):** after the fix
   commit, the battery/deploy window left three generator outputs modified
   in the working tree — `files/app/data.js`, `files/site/lab-data.js`,
   `webapp/lib/lab-data.ts` (the last +536 lines: the Lab "Bottle" content
   from gen_lab's canonical sources, which the committed webapp file was
   stale on). They are not Lane 3 material, so per the explicit-paths law
   they were **not** committed here and did not enter the deployment
   (snapshot was HEAD `0a6bf8e`, taken before the refresh). They ride
   uncommitted for the coordinator/Lab lane to disposition, in the same
   posture as prior pipeline artifacts.
