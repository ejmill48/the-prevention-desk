# Preview Visual Fix Pass — 2026-10-19

Trigger: Eric's phone screenshots of the live preview (Oct 19, 2026, ~11:16 AM PDT) —
homepage + /profession at `the-prevention-desk.vercel.app`, OS dark mode on his phone.
Four defects, all cured at source, deployed via the Sweep #2 consolidated redeploy
(dpl_7uQq6aq5VMGeH3cDFay4Eq2qhvG6 — see the Deploy record), and proven by both-schemes
phone-width captures against the live alias.

## D-1 — Dark-scheme override (the near-black site)

**Root cause.** `webapp/app/globals.css` carried one `@media (prefers-color-scheme: dark)`
block (pre-fix lines 1224–1329) with two layers: (2) "Desk at night" dark practice
surfaces and (2b) a SITEWIDE dark scheme (Round 3, Oct 17: `body { background: #1b1e22 }`
etc.). The same pair of blocks lived in `files/site/styles.css` (3 dark blocks: the
practice+sitewide block at 349, a link-tint block at 484, an accent-tint block at 547)
and `files/app/styles.css` (same three, at 293/407/479). Eric's Oct 19 Signal Colors
ruling (Direction C, steel-gray `#E8ECF0`) made palette C the only customer face; the
dark blocks — designed pre-ruling — still hijacked every OS-dark phone.

**Cure.** Every `prefers-color-scheme: dark` block removed from all three stylesheets
(replaced at each site by a dated removal note; the rules are recoverable from git
history if an approved dark mode is ever built). `color-scheme: light` pinned on
`:root` in all three (webapp `globals.css` :root; static/app get a `:root{color-scheme:light}`
rule). Post-fix grep: **zero** `prefers-color-scheme` occurrences estate-wide in
CSS/HTML/TSX sources.

## D-2 — Invisible headings (/profession H1)

**Root cause.** Base heading rule `h1, h2, h3, h4 { color: var(--ink) }`
(`globals.css`, pre-fix lines 54–61) with `--ink: #20262d`; the dark block
*deliberately did not redefine* `--ink`/`--paper` while flipping the body ground to
`#1b1e22` — so every heading rendered dark-on-dark (measured on Eric's capture:
the H1 is a ghost). Estate audit: ALL webapp headings take this base rule; inline
heading styles set size/margin only, never color; the only hex inline colors in
pages are an eyebrow `<p>` on the ink hero band and a button — both correct by design.
So D-2 had exactly one root: the D-1 ground flip.

**Cure.** D-1's cure. Proven live: /profession H1 renders `#20262d` on `#e8ecf0`,
**contrast 12.85:1**, identical under dark and light emulation.

## D-3 — Track-button label overflow (homepage, phone widths)

**Root cause.** The ≤640px trim block (all three stylesheets; webapp `globals.css`
pre-fix lines 1566–1571): 4-across grid `repeat(4, minmax(0, 1fr))` with label
`font-size: 0.92rem; letter-spacing: 0.03em` — "FIREFIGHTER" needs ~99px of Archivo
at that size; the button's text box is ~67px at 390px wide. Nothing wrapped, shrank,
or clipped the label, so it painted past the button edge (Eric's capture: "FIREFIGHT"
cut, "INSPECTOR" outside the red button).

**Cure** (≤640px block, all three stylesheets, sync rule): grid `gap: 6px`; button
`padding: 10px 3px; overflow: hidden`; label
`font-size: clamp(0.6rem, 2.8vw, 0.92rem); letter-spacing: 0.01em; overflow-wrap: break-word`
— fluid type that fits the longest label at 360–430px, with break-word + clipping as
the hard guarantee. Measured live (see Proof): at 360/390/430 every label's
scrollWidth == clientWidth and bounding box inside its button; FIREFIGHTER fits on
one line, FIRE INSPECTOR wraps to two lines **inside** the red button.

## D-4 — Pill nav + certbar running off the right edge

**Root cause.** Intentional design, missing affordance: the FE-8 compression
(Oct 19) made `.tabs` and `.certbar` one-row `overflow-x: auto` scrollers at
≤640px with hidden scrollbars and no scroll cue — a pill sliced mid-word at the
edge reads as breakage, not scrollability (all three stylesheets share the pattern).

**Cure.** 30px right-edge fade on both bars at ≤640px in all three stylesheets
(`mask-image: linear-gradient(90deg, #000 0, #000 calc(100% - 30px), transparent 100%)`,
plus the `-webkit-` form). DOM, tab order, and the D9 nav law untouched. Measured
live: both bars report scrollable with the mask computed, and the captures show the
last pill visibly fading — the scroll reads as intentional. (The static site/app
bars use the identical FE-8 pattern and got the identical cure; no other static
bar scrolls horizontally.)

## Deploy path (coordination note)

This lane built its own delta deployment (**dpl_2ZUUCkNMZst5nQ1XoD8ZmMY9d3CQ**, the
two CSS files only) which reached READY but was **never promoted** — mid-flight,
the Sweep #2 Fix Pass landed a consolidated redeploy from the same tree
(**54a4414**, whose globals.css commit explicitly carries this lane's D-1…D-4 source
cures alongside its own edits; the snapshot globals.css is byte-identical to HEAD's)
and its production deployment **dpl_7uQq6aq5VMGeH3cDFay4Eq2qhvG6** is the one live
on the alias. Custody: webapp globals.css committed inside 54a4414; the static
stylesheets + this record are committed by this lane. Fences held throughout:
DEV Supabase, LS test mode, no Anthropic key, noindex verified on the alias after
the flip, nothing purchased, DNS untouched.

## Proof — both-schemes captures against the CURRENT live build

Method: this VM's Chromium blocks loopback and direct egress, so the live alias's
exact served bytes (HTML + built CSS chunk + self-hosted fonts, fetched by curl
from `the-prevention-desk.vercel.app` after dpl_7uQq went production) were mirrored
to file:// and rendered headless at phone widths with CDP
`Emulation.setEmulatedMedia` forcing `prefers-color-scheme` dark and light.
Evidence: `hidden_files/preview-visual-fix-2026-10-19/` (6 PNGs + measurements.json).
Served-CSS markers verified by curl first: zero `prefers-color-scheme`,
`color-scheme:light` pin, `--paper:#e8ecf0`, the 2.8vw clamp, mask-image — all present.

| Capture | Ground (body bg) | Scheme | Verdict |
|---|---|---|---|
| home, dark emu, 390px | rgb(232,236,240) = #E8ECF0 | light (pin) | palette C under OS-dark ✓; no page overflow (scrollW 390 = innerW 390); 4/4 labels contained |
| home, light emu, 390px | #E8ECF0 | light | identical render ✓ |
| home, dark emu, 360px | #E8ECF0 | light | 4/4 labels contained at the narrowest width ✓ |
| home, dark emu, 430px | #E8ECF0 | light | 4/4 labels contained ✓ |
| /profession, dark emu, 390px | #E8ECF0 | light | H1 ink #20262D, contrast **12.85:1** — the invisible-heading defect cured under the exact condition that produced it ✓ |
| /profession, light emu, 390px | #E8ECF0 | light | identical ✓ |

Bars: `.tabs` and `.certbar` measure scrollable (scrollW 981/1702 vs clientW 390)
with the fade mask computed in every capture; the fade is visible in the PNGs.
Pre-deploy gates this lane ran: pipeline `build_all.py` **BUILD OK** (all suites
green, baked app styles byte-equal to the fixed source), webapp `next build` +
`eslint` green.

## Recheck

- Sweep #2 Fix Pass independent live recheck (its own lane): **X-1** dark-scheme
  blocks 0 + `color-scheme:light` pin present · **X-2** cream 0 + `--paper:#e8ecf0` ·
  **X-3** track-button fit cures in the 640px media block · **X-4** certbar overflow
  affordance with the mask fade — all CONFIRMED on the live chunk.
- This lane's own independent recheck agent (landed Oct 19, 2026, ~12:11 PM PDT):
  **D-1 CONFIRMED · D-2 CONFIRMED · D-3 CONFIRMED · D-4 CONFIRMED · fences
  CONFIRMED-WITH-NOTES.** Its independent evidence: source greps (0 dark queries in
  all three stylesheets + all webapp sources; no `dark:` classes / `data-theme` /
  theme meta anywhere; the one served `:root` artifact `--lightningcss-dark` is an
  empty compiler variable, never applied); live curl (globals chunk carries every
  marker; `/app/styles.css` served **byte-identical** to the fixed source, SHA-256
  `6516dac5…` both sides); contrast recomputed independently = **12.85:1** exactly;
  track font sizes recomputed as exactly 2.8vw at 360/390/430; button-interior
  pixel samples match source track colors exactly; dark/light PNG pairs are
  **byte-identical** (home `5306d15e…`, profession `2026c703…`) — the OS scheme no
  longer changes the render; zoomed crops show the fade in rendered pixels on both
  bars. The fences note: "CSS-only" is true of this lane's own delta (dpl_2ZUU,
  API-verified never promoted: target null, alias []); the production vehicle
  dpl_7uQq is the consolidated Sweep #2 + Visual snapshot (39-file delta, incl.
  Sweep #2's LS test env wiring — that lane's action, commerce still test-mode).
  Project/alias/noindex all re-verified via the Vercel API by the rechecker.


---

## CORRECTION — Fresh-Eyes #2 (V-S3-1), Oct 19, 2026

*Appended by the Fresh-Eyes #2 Fix Pass; the original text above is preserved.*

The recheck appended to this record states that "FIREFIGHTER fits on one line" on the webapp track bar. **That claim was wrong.** The Fresh-Eyes #2 visual lane's rendered capture at 360/390/430 shows the label wrapping mid-word — "FIREFIGHTE / R" — on the live preview. The recheck's method (`scrollWidth == clientWidth` on the `<b>`) cannot detect the failure: the button's `overflow: hidden` clips the wrapped second line while the inline box still reports fitting. The CSS that shipped from this pass (`overflow-wrap: break-word` in the ≤640px track-button rule) expressly permitted the mid-word break. **Cure (Fresh-Eyes #2 Fix Pass):** the ≤640px rule in all three stylesheets now sets `white-space: nowrap` with a 2.6vw type scale sized to fit the longest label in a quarter-width column at 360px — labels wrap whole-word or not at all; re-verified by rendered capture in the fix pass's independent recheck (`hidden_files/Fresh Eyes 2 Fix Pass - 2026-10-19.md`). Method note for future rechecks: track-label fit is proven by rendered pixels or line-box count, never by scrollWidth alone.
