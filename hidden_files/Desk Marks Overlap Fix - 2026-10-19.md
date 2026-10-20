# Desk Marks Overlap Fix — 2026-10-19

**The find (Eric's, live):** Oct 19, 2026, ~5:41 PM PDT, Eric screenshotted the
member profile / My Career page on the live gated build (thepreventiondesk.com)
twice: the Desk Marks card's mark names and description paragraphs render
overlapped — multiple text layers stacked on the same lines, unreadable at
phone width. Marks in frame: First Rep · 100 Questions Answered ·
500-Question Club · 7-Day Streak · Full Sim Finished · Deck Cleared ·
Domain Leveled.

## Reproduction (before cure)

Method: chrome-headless-shell via CDP (house method), viewports 360/390/430 ×
844, member state (the marks card lives in the signed-in `.state-account`
state on static/app; the webapp was reproduced as a harness carrying the
DeskMarks component's exact rendered DOM + the real `globals.css`). Geometry
probe per item: content bottom (`.mark-name`/`.mark-cap`) vs the item's own
box and vs the next row's top.

| Surface | Item box | Max content overflow | Max cross-row bleed |
|---|---|---|---|
| Webapp /profile (DeskMarks) | 44×44 px | **214.1 px** | 200.1 px |
| Static profile.html | 52×52 px | **206.1 px** | 192.1 px |
| Static flashcards.html | 52×52 px | **206.1 px** | 192.1 px |
| App profile.html | 52×52 px | **206.1 px** | 192.1 px |

All four Desk Marks surfaces carried the defect, at every phone width.
Corroboration on file: the Gold Games W2 harness had already noted the static
profile strip (0 earned / 7 marks) "needed inline z-index work pending this
cure" — the overlap was visible in their drive and left for this fix.

## Root cause

One generic class name, `.mark`, was owned by two unrelated components in
each surface's single stylesheet:

1. **The brand logo** — webapp `components/Logo.tsx` renders
   `<svg className="mark">`, sized by `globals.css` `.mark { width:52px;
   height:52px }`, plus the Fresh-Eyes #2 V-02 phone-chrome block's
   **unscoped** `@media (max-width:640px) .mark { width:44px; height:44px }`
   (written for the header logo; its compact-state sibling rule *is*
   scoped to `.site-header`). Static/app stylesheets carry the same base
   rule (their phone variants happen to be header-scoped).
2. **The Desk Marks items** — `<li class="mark">` in `.marks-strip`,
   styled `display:flex; flex-direction:column` with **no width/height
   reset** (webapp globals.css, files/site/styles.css, files/app/styles.css
   all carry the identical pair of rules).

Cascade mechanics: equal specificity → the logo's fixed square dimensions
land on every marks item. In the grid (`repeat(auto-fill,
minmax(150px,1fr))`) each item box is pinned to 52×52 (44×44 at ≤640px on
the webapp) while its content (34px shield + name + caption ≈ 240px tall at
the pinned width) overflows visibly; grid rows advance at the pinned height
+ 14px gap, so each mark's text paints across the rows below — the stacked
layers in Eric's screenshots.

Why it survived every sweep: the strip sits behind sign-in state on all
surfaces (webapp auth; static/app member state), so rendered passes measured
it signed-out (zero-size, invisible), and source audits read each `.mark`
rule in isolation — the defect exists only in the cascade between them.

## Cure (root, at source — class disambiguation)

Desk Marks items renamed `.mark` → `.dmark` in every emitter and stylesheet;
`.mark` now belongs to the brand logo alone. The span classes were **retained**
(`mark-name` / `mark-cap`) and their rules rescoped under the item
(`.dmark .mark-name`, `.dmark .mark-cap`, `.dmark.earned .mark-cap`) — the
spans are only ever styled through the item, so they never needed renaming.
No copy changed anywhere; marks semantics untouched (Desk Marks law
preserved: no points, no totals, nothing comparative, nothing shown to
anyone else).

- `webapp/components/DeskMarks.tsx` — li className → `dmark` / `dmark earned`
- `webapp/app/globals.css` — marks block → `.dmark …`; the ≤640px logo rule
  scoped to `.site-header .mark`; ownership comments at both rule sites
- `files/site/retention.js` — `marksStripHTML` li → `dmark`
- `files/site/styles.css` — marks block → `.dmark …` + ownership comment
- `files/app/app.js` — both `marksStripHTML` emitters (core + Domain
  Leveled) → `dmark`
- `files/app/styles.css` — marks block → `.dmark …` + ownership comment

No JS anywhere queries `.mark` (censused); no generator emits the item
markup (the three renderers above are the only sources); qa.py /
tier_scrub.py carry no reference to the item class.

**Concurrency note (read before diffing this fix):** this cure landed in a
tree with several lanes live. Mid-fix, a sibling lane restructured
`DeskMarks.tsx` (the `views`/`earnedOn` form, committed) and the C4 logo
rollout lane swapped the earned-shield interior artwork (flame + open-book →
the bay-door arch, matching the retired-mark replacement) inside the same
three renderer files. The final worktree state is the harmonized convention
above; the six-file diff vs HEAD therefore contains the shield-artwork hunks
alongside the cure. The independent recheck verified zero customer-facing
copy strings changed in any of the six files, and the artwork has no effect
on the overlap geometry (34×34 svg either way; earned-state overflow
measured 0 with the new art live). The cure commit names this mixed
provenance on its face.

## Verification (fixer's own, post-cure)

Same probe, same widths, same member states: **overflow 0 px and cross-row
bleed 0 on all 4 surfaces × 3 widths** (worst residual 0.1 px, sub-pixel
rounding). Earned state driven on the static profile (seeded pd_marks_v1):
items render `dmark earned` at natural height, zero overflow.

**Final re-verification on the landed tree state** (after the concurrency
harmonization above; probe `/tmp/deskmarks-fix2/probe2.mjs`, captures in
`hidden_files/desk-marks-fix/captures/`): geometry **0 overflow / 0 bleed on
all 4 surfaces × 360/390/430**, unearned and earned. Computed-style pairing
proven on every surface (the `.dmark` rules actually reach the spans):
mark-name font-weight **700**, mark-cap font-size **13.12px** (0.82rem),
unearned item opacity **0.62**. Earned states: static profile 2 earned
(pd_marks_v1), cap color **rgb(47,107,47)** (#2f6b2f); app profile 7 items /
3 earned incl. Domain Leveled — driven, per the independent recheck's
correction, through the app's own store (`prevention-desk-progress-v1`,
field `.marks`; the app never reads pd_marks_v1), cap color rgb(47,107,47),
0 overflow at 360/390.

## Batteries

- Pipeline `build_all.py` (final run on the landed tree): all generation +
  corpus steps pass; the run halts at **site qa with 7 problems** — the 5
  pre-existing buy.html `#item-*` anchor flags (ff1-guide · fi1-guide ·
  emt-guide · guides-bundle · plus; the known Doors-Not-Scrolls cross-lane
  item, present before this change and owned by the consolidated-redeploy
  prep) **plus 2 flags from the Hub amendments lane's in-flight work**
  (profile.html → `/profile/resume` and `/profile/practice-application`,
  the "in preparation" My Career doors of commit da9b994 — not this cure).
  Zero marks-related problems in the run.
- App tests: **142/142 PASS** (standalone re-run on the landed tree).
- Webapp: `next build` green · `tsc --noEmit` clean · eslint clean **on the
  cure's touched files** (scoped run on `components/DeskMarks.tsx`, exit 0).
  Correction (same evening): a whole-tree `npx eslint .` shows **16 errors,
  none in this cure** — 15 in a sibling lane's leftover scratch dir
  `webapp/.tmp-fixwork-harness-AaTyb9/*.js` (all no-require-imports in
  throwaway harness scripts) and 1 in that lane's `components/TgFixWork.tsx`
  (setState-in-effect). An earlier draft of this section said "eslint
  clean" unqualified — that reading came from a piped run whose exit code
  was masked; the scoped result above is the accurate claim. The stray
  `.tmp-fixwork-harness-*` dir inside `webapp/` is flagged for the
  Coordinator's sweep (it should not ride a deploy).

## Deployment status — PLAINLY

**The defect is live on the currently deployed gated build** (Eric
screenshotted it there; the alias currently serves dpl_EKqZqvS8…, which
predates this cure). This fix is committed (**`35c25ae`**, the six cure
files by explicit paths) and READY-TO-DEPLOY; it rides the consolidated
redeploy. Given the defect is on the
owner's own first screen behind the gate — his My Career page, in the
state-aware header's home — an expedited redeploy of this cure ahead of
the full consolidation is the fix coordinator's recommendation to the
Coordinator.

## Independent recheck — CONFIRMED (independent agent, own driver + captures)

Rechecker built none of the cure; read-only in the goal tree; own CDP driver
and own webapp harness transcribed from the then-current component +
live-linked current `globals.css`; member state via the pages' own tier
classes. Captures: `/tmp/recheck-deskmarks/captures/` (key frames copied to
`hidden_files/desk-marks-fix/captures/`).

- **Webapp profile (harness): CONFIRMED** — overflow 0 / 0.1 / 0 px at
  360/390/430, bleed 0, all items `dmark`; header logo 44×44 @390 and
  52×52 @1024 (scoping works, no desktop regression; the ≤640 `.brand-lg`
  hide is pre-existing E3 behaviour, untouched).
- **Static site profile: CONFIRMED** — ≤0.1 px overflow, bleed 0, all
  widths; earned state (seeded pd_marks_v1, 2 earned) ≤0.1 px / bleed 0.
- **Static flashcards: CONFIRMED** — 0 px overflow, bleed 0, all widths.
- **App profile: CONFIRMED — WITH-NOTES** — unearned 0 px / bleed 0 all
  widths; earned 0 px / bleed 0 all widths, **but** earned verification
  requires seeding the app's own PDStore key `prevention-desk-progress-v1`
  (field `.marks`); a pd_marks_v1-only seed does not drive the app at all.
  With the correct seed: 7 items (6 core + Domain Leveled from the second
  emitter), 3 earned, no overlap. (Adopted: the final re-verification above
  uses the PDStore seed.)
- **Sibling-defect scroll-through:** both profile pages, member view,
  360/390 — every visible card, list, and list item measured (site 9 cards /
  25 items; app 14 cards) plus a clipped-box scan: **zero flags** — no
  second instance of the defect class on either page.
- **Copy integrity: WITH-NOTES** — zero customer-facing copy/text strings
  altered in the six files (every mark name, caption, and "Earned …" string
  byte-identical); the one non-class hunk is the C4 rollout's earned-shield
  artwork swap (see Concurrency note). The recheck did not re-run the
  pre-cure state, so the 214.1/206.1 px pre-cure figures stand on the
  fixer's probe alone; the cure itself is what the recheck measured.

**Bottom line (rechecker's words): the overlap cure is CONFIRMED on every
surface, in both unearned and earned states, with no sibling instance of
the defect on either profile page and no header-logo regression.**
