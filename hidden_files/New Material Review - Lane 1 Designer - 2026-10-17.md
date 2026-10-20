# New Material Review — Lane 1: DESIGNER — 2026-10-17

Scope (read-only; no edits, no builds, no commits): baked views in
`~/workspace/tmp-build/views/{visitor,member,plus,app}/` (index, products,
hazmat-awareness, hazmat-operations, ff1/ff2/emt/fi1/fi2/cfi, app index +
pricing) and sources `files/site/styles.css`, `files/app/*.css` (styles.css),
`webapp/app/globals.css`, plus `webapp/app/layout.tsx`,
`webapp/components/Practicals.tsx`, `webapp/app/page.tsx`,
`webapp/app/products/page.tsx` for cross-surface comparison.
Baked visitor/member/plus stylesheets are byte-identical (md5
9bb2a3c4e2039a01dbba0ec5c92d1ccf); baked site/app sheets equal their sources.

Method: full read of all three stylesheets; targeted extraction of every
new block from the baked HTML; WCAG 2.x contrast computed numerically with
python3 (relative-luminance formula), not eyeballed.

---

## Verdict in one line

The webapp is the reference implementation and it is coherent. The static
site implements about 70% of the same system and breaks in dark mode; the
app stylesheet implements 0% of the new four-tab/HazMat block. The new
material does not need a redesign — it needs the webapp treatment ported
to the other two surfaces, plus one structural fix (the orphan EMT link)
and one mobile fix (group wrap at ~360px).

---

## 1. Four-tab certbar (.cb-group / .cb-tab)

### What ships, per surface

| Element | Site (`files/site/styles.css`) | App (`files/app/styles.css`) | Webapp (`globals.css`) |
|---|---|---|---|
| `--c-hazaw/--c-hazop` | Yes, L116 | **Absent entirely** | Yes, L23–24 |
| `.cb-group` | `inline-flex; gap:2px 10px; flex-wrap:wrap` L117 | **Absent** | `inline-flex; gap:6px 12px; flex-wrap:wrap` L245–250 |
| Group separation | certbar gap only (16px col) | — | gap 16px **+** `.cb-group + .cb-group{margin-left:10px}` L251 (= 26px) |
| `.cb-tab` rendering | **Bordered pill**: `color:var(--ink); border:1px solid var(--slate); border-radius:999px; padding:2px 9px; font-size:.72rem` L118 (+ uppercase/700/1px tracking inherited from `.certbar span` L112) | **Absent** | **Plain label**: `font-weight:700; letter-spacing:1px; uppercase; color:var(--slate); font-size:.72rem` L252–258 — no border, no pill, no padding |
| Haz certbar underlines | Yes, attribute selectors L119–120 | **Absent** (app has no certbar markup at all) | Yes, `.acc-hazaw/.acc-hazop` classes L243–244 |
| Haz hover deepening (3px→5px) | **Absent** (Round-2 hover block L328–333 lists only the six) | Absent | Yes, L1127–1128 |
| Footer repeat of groups | No grouped footer (plain text links) | — | Yes, `layout.tsx` L133–152, with its own `.site-footer .cb-tab` L864–870 |

Markup (identical in visitor/member/plus, e.g. visitor/index.html L18;
source files/site/index.html, same line):

```html
<nav class="certbar"><span>Certifications:</span>
 <span class="cb-group"><span class="cb-tab">Firefighter</span><a href="ff1.html">Firefighter 1</a><a href="ff2.html">Firefighter 2</a></span>
 <span class="cb-group"><span class="cb-tab">Fire Inspector</span><a href="cfi.html">NFPA Certified Fire Inspector</a><a href="fi1.html">ICC Fire Inspector 1</a><a href="fi2.html">ICC Fire Inspector 2</a></span>
 <a href="emt.html">NREMT / EMT</a>
 <span class="cb-group"><span class="cb-tab">HazMat</span><a href="hazmat-awareness.html">Hazmat Awareness</a><a href="hazmat-operations.html">Hazmat Operations</a></span>
</nav>
```

Webapp markup is the same shape (`layout.tsx` L83–119) except links carry
`acc-*` classes instead of relying on `href` attribute selectors.

### Strengths (confirmed)

- **DOM order is identical everywhere the bar exists** — Firefighter →
  Fire Inspector (CFI first) → EMT → HazMat, in site header, webapp header,
  and webapp footer. A user crossing surfaces never relearns the order.
- The grouped bar is a real hierarchy improvement over the old flat bar:
  the group label + tighter intra-group gap (10–12px) vs inter-group gap
  (16px site / 26px webapp) makes the four families scannable at desktop
  widths, and each link keeps its per-track 3px underline, so color-coding
  survived grouping.
- Site pill `.cb-tab` in light mode is high-legibility: Ink #22262A text
  on Paper = **13.88:1**; slate border on Paper = 5.42:1.

### Defects

**D1 — HIGH — The EMT link is an orphan: "four tabs" renders as 3 groups + 1 stray link.**
EMT is the only tab with no `.cb-group`/`.cb-tab` wrapper (all baked site
pages L18; `layout.tsx` L104–106). Visually it floats between the Fire
Inspector group and the HazMat group; at any width where it shares a line
with the Inspector links it reads as a fourth Inspector item. It also
breaks the system's own logic: every other family is labeled, this one is
self-labeled only by its link text.
*Fix:* wrap it — `<span class="cb-group"><span class="cb-tab">EMT</span><a
href="emt.html">NREMT / EMT</a></span>` (site + `layout.tsx`, header and
footer) — or, if the single-link group looks redundant, give all four
groups the same treatment and drop the pill for single-link groups
everywhere. Do not leave one family structurally different.

**D2 — HIGH — `.cb-tab` has two mutually exclusive designs (site pill vs webapp plain text).**
Site L118 draws a bordered pill; webapp L252–258 draws muted plain text.
Same class name, same markup, visibly different chrome — the pill reads as
a (non-clickable) button, which is its own affordance problem: a bordered
999px pill next to real links invites taps that do nothing. The webapp's
quiet label is the better hierarchy (labels recede, links advance).
*Fix:* pick the webapp treatment as canonical and port it to
`files/site/styles.css` L117–118 (drop border/padding/radius, set
`color:var(--slate)`), or vice versa — but one design, both surfaces.
Recommend webapp wins; it also fixes D3 for free (slate label already has
a dark rule in webapp, L1178).

**D3 — HIGH (site dark mode) — `.cb-tab` text is invisible in dark mode on the static site.**
Site `.certbar .cb-tab{color:var(--ink)}` (specificity 0,2,0, L118) beats
the dark block's `.certbar span{color:#B7BCC2}` (0,1,1, L414), so group
labels render Ink #22262A on the dark page #1B1E22 = **1.10:1** — the
group labels effectively vanish for every OS-dark visitor on every site
page, leaving three unexplained clusters of links. Webapp anticipated
this: `.certbar .cb-tab{color:#B7BCC2}` inside its dark block (L1178).
*Fix:* in `files/site/styles.css` dark block (~L414), add
`.certbar .cb-tab{color:#B7BCC2}` (and see D5 for the Haz tints in the
same edit).

**D4 — MEDIUM — Group separation is weakest exactly where the bar is newest (site).**
Site intra-group column gap is 10px, inter-group is the certbar's generic
16px — a 1.6× ratio that barely registers, and there is no group margin,
background, or divider. Webapp's effective 26px separation (L251) reads
clearly. Combined with D1, desktop site scanning relies mostly on the
pills — which D2 may remove.
*Fix:* add `.certbar .cb-group + .cb-group{margin-left:10px}` to
`files/site/styles.css` (mirror globals.css L251).

**D5 — see §5 (dark parity) and §6 (mobile wrap).**

---

## 2. HazMat accent colors — contrast, computed

Palette law (task brief): Ember #B3271E, Ember dark #8C1D15, Ink #22262A,
Slate #5A6570, Paper #F7F4EE, Amber #E39B2D; existing accents FI-II #B3271E,
FI-I #E4572E, CFI #2563EB, FF-I #E39B2D, FF-II #3E5C7A, EMT #0E7C7B.
New: `--c-hazaw:#6C4AB0` (violet), `--c-hazop:#4C7A34` (green).

### WCAG ratios (python3, luminance formula)

| Color | on Paper #F7F4EE | on White | on Ink #22262A | on dark page #1B1E22 | on dark card #23262B |
|---|---|---|---|---|---|
| HazAw #6C4AB0 | **5.90 PASS** | 6.47 PASS | 2.35 fail | 2.58 fail | 2.34 fail |
| HazOp #4C7A34 | **4.62 PASS (thin)** | 5.07 PASS | 3.00 (UI-only) | 3.30 (UI-only) | 2.99 fail |
| HazAw dark tint #9A7FD4 (webapp only) | 3.01 | 3.30 | 4.61 PASS | **5.07 PASS** | **4.60 PASS** |
| HazOp dark tint #7AB35E (webapp only) | 2.27 | 2.49 | 6.12 PASS | **6.72 PASS** | **6.10 PASS** |
| (context) CFI #2563EB | 4.71 PASS | 5.17 | 2.95 fail | 3.24 | 2.94 fail |
| (context) FF-I Amber #E39B2D | 2.13 fail | 2.34 fail | 6.52 PASS | 7.16 PASS | 6.50 PASS |
| (context) EMT #0E7C7B | 4.57 PASS | 5.01 | 3.04 | 3.34 | 3.03 |

AA thresholds: 4.5:1 normal text, 3:1 large text / non-text UI.

### Judgment

- **As text on light backgrounds, both new accents PASS AA** — HazAw
  comfortably (5.90), HazOp by only 0.12 (4.62). Neither is currently used
  as text anywhere: in all three sheets the Haz vars appear only in
  `border-top-color`, `border-left`, `.status` border-bottom, `.badge`
  border, and inset `box-shadow` underlines — i.e. the system's standing
  "accents are decorative, never body text" discipline holds for HazMat
  too. That makes the dark failures below latent rather than live — but
  HazOp's thin light-mode margin means it should stay decorative-only;
  do not promote it to headings/status text.
- **As text (or UI) on dark backgrounds, the original values FAIL** —
  HazAw fails even the 3:1 non-text threshold on every dark surface
  (2.34–2.58); HazOp sits at 2.99–3.30, straddling it. The webapp already
  solved this with dark-only tints (#9A7FD4 / #7AB35E, globals.css L1177)
  that pass AA as text on dark and ≥4.6 as borders. The site did not
  (see D6, §5). Existing precedent: FF-I amber fails as text on light
  (2.13) and the system has always carried it as decoration only — the
  Haz pair is actually *better* behaved than one incumbent.
- **Hue relationships — no clash, one semantic near-collision:**
  - Violet #6C4AB0 is a genuinely new hue family (the palette had none).
    It does not duplicate CFI blue (RGB distance 95.6) or FF-II slate-blue
    (73.2), but the cool side of the system is now crowded: blue, slate-
    blue, violet, and teal all read as "cool accent" in a 3–6px border at
    peripheral glance. Acceptable, because HazMat cards never sit in a
    mixed grid with CFI/FF-II cards at small size — HazMat appears on its
    own pages and in pathway prose. Conventional HazMat orange was
    unavailable (it *is* FI-I/flame #E4572E), so violet/green is a
    defensible dodge, and violet carries a chemical/placard association.
  - Green #4C7A34 vs EMT teal #0E7C7B: clearly distinct (distance 94.3,
    hue ~101° vs ~174°). **But** HazOp green is very close to the system's
    success green #2F6B2F (distance 33.0) used for `.badge.paid`, `.save`,
    `.testpass`, open-badge, and "earned" states. A HazOp left border can
    be misread as an owned/passed signal in any future mixed surface
    (library, profile). Low-medium risk today (no such mixed surface
    exists), worth a note in the Design System so the collision is a
    known, accepted one.
- White text on either accent (if ever used as a fill) would pass:
  6.47 (HazAw) / 5.07 (HazOp).

---

## 3. Pathway maps (`#pathways` site home + products; webapp home/products; app home)

### Strengths

- **Copy-identical across tiers:** visitor/member/plus home L83 and
  products L28 carry the same two-card block; no tier drift.
- **Rung order inside each card is unambiguous where arrows are used:**
  site Inspector card is a clean FI1 → FI2 → CFI chain; site FF card
  separates the ladder (FF1 → FF2) from the alongside stack (HazMat ×2 +
  EMT) in prose — the correct mental model, honestly drawn.
- **The app home is the clearest implementation** (`tmp-build/views/app/
  index.html` L30–50): numbered rungs (`1 ·`, `2 ·`), an explicit
  "recruit stack" subhead separating alongside-certs from the ladder,
  and a plain-language closer ("no HazMat prep, pricing, or packs exist
  yet"). App pricing L30–45 mirrors the four tabs in order and gives
  HazMat its own Tab-4 card. If one surface's pathway should be copied,
  it is this one.
- **Badge legibility (the pill itself) passes:** `.badge` = white on
  Slate #5A6570 = **5.95:1**, .72rem/700/1px tracking — readable at size.
  HazMat pages carry **zero prices and zero buy buttons** (verified by
  count: 0 × `buy.html`, 0 × `$` on both baked HazMat pages) — the
  in-development presentation is honest, not a sales surface in disguise.
- **Heat-gradient law holds:** no pathway element puts text on the
  gradient at all. The full `--heat` gradient is used only where no text
  sits (header rule, `#planFill` progress fill). Buttons/badges that do
  carry white text use the truncated `--heat-text` gradient
  (#8C1D15 → #C7431F); worst stop is white on #C7431F = **4.94:1 PASS**.
  Nobody ships white text toward the flame/amber end (white on #E4572E
  would be 3.68, on #E39B2D 2.34 — both would fail; the code avoids it).

### Defects

**D7 — MEDIUM — The same block wears three different accent treatments.**
Site pathway cards: FF = `acc-ff1`, Inspector = `acc-fi2` (home/products).
Webapp pathway cards: FF = `acc-ff1`, Inspector = **`acc-fi1`**
(`webapp/app/page.tsx` "Two ladders" block; `webapp/app/products/
page.tsx` "Where each desk sits" block). App pathway cards: **no accent
class at all** — both cards get the default ember top border
(app/index.html L34, L43). A pathway has no color identity of its own on
any surface; it borrows the first (site/webapp, inconsistently chosen) or
last (nobody) rung's color.
*Fix:* decide once — e.g. pathway cards take the *destination* rung's
accent (FF pathway → acc-ff2, Inspector → acc-cfi) or a neutral ember —
and apply it in all three codebases. Cheapest correct move: match webapp
to site or site to webapp, and add the classes in the app.

**D8 — MEDIUM — Three competing orderings on/near one page, unexplained.**
On site products, a scanner meets, in order: (a) certbar order — CFI
*first* in the Inspector group; (b) `#pathways` — Inspector climb FI1 →
FI2 → CFI (CFI *last*); (c) `#ladder` (L38–45) — a single linear career
ladder FF1 → EMT → FF2 → FI1 → FI2 → CFI with **no HazMat rungs at all**.
App pricing repeats the 6-rung ladder without HazMat. Each ordering is
defensible alone (nav prestige order vs climb order vs career order);
together, unexplained, they read as inconsistency, and the ladder's
silent omission of HazMat undercuts the pathway story told two sections
earlier ("you need the whole stack"). Only app pricing acknowledges the
nav anomaly in words ("NFPA Certified Fire Inspector — listed first at
this tab", L36); the site never does.
*Fix:* one line of microcopy under the site `#pathways` heading (and in
the certbar's Inspector group order context) — or simpler, add HazMat
Awareness/Operations as marked stack rungs in `#ladder` with IN
DEVELOPMENT badges, so the ladder and the pathway tell one story.

**D9 — LOW-MEDIUM — Badge-in-prose hurts pathway scannability.**
In the site/webapp FF pathway card, the IN DEVELOPMENT badges sit
mid-sentence inside a running paragraph (two badges + three links in one
line: "…Hazmat Awareness [BADGE] · Hazmat Operations [BADGE] · NREMT
EMT"). `.badge` carries `margin-bottom:10px`, which inside a text line
inflates that line's leading and makes the wrapped paragraph rhythm
uneven; the badge also visually attaches to the *preceding* link, so on
a fast scan "which thing is in development?" needs a re-read. The app
avoids this entirely by giving each HazMat rung its own line with a
`.status` label.
*Fix:* adopt the app pattern on site/webapp — one rung per line in the
pathway cards (list, not prose), badge trailing its own rung.

**D10 — LOW — No pathway styles exist.** There is no `.pathway` rule in
any stylesheet; the block is `.cards > .card` + inline styles. That is
why D7/D9 happened — nothing enforces the block's consistency. A small
`.pathways .rung` list style would lock the pattern in.

---

## 4. Practicals sections (cert pages)

### What ships

All six site cert pages carry the section at the same slot (L90–92 of
ff1/ff2/emt/fi1/fi2/cfi), before QOTD, the game, and the products section
(L107+). Three honest variants:

- **Skills** (ff1/ff2/emt): "🧰 Practicals — the hands-on half" + one plain
  `.card` with an IN DEVELOPMENT badge, "Skill Sheets — in development".
- **Practicum** (cfi): "🧰 Practicals — the 17-activity practicum" + plain
  `.card`, IN DEVELOPMENT badge, "Practicum portfolio support".
- **None** (fi1/fi2): "🧰 Practicals — read this first" + plain `.card`,
  **no badge**, containing the Spot the Violation game promo + link.
- HazMat pages (L35–37): same skills-family card; HazMat Awareness's
  practicals card and its "🚧 This desk is in development" card (L39–40)
  are two IN-DEVELOPMENT badge cards two sections apart — the same signal
  three times on one short page (strip chip + 2 badges + 2 cards).

### Strengths

- **Visual weight is correctly subordinate to the money blocks.** The
  practicals card has no price, no `.btn`, no accent class — it cannot be
  mistaken for a product, which is exactly right for material that is
  explicitly not for sale. Products cards below it carry badge + price +
  ember button + track accent; the hierarchy of intent is legible.
- Placement and heading pattern are uniform across all eight pages
  (six certs + two HazMat), and the ICC "there is no practical exam"
  honesty is presented at the same weight as the real practicals — the
  design does not bury the correction.

### Defects

**D11 — MEDIUM — Webapp Practicals breaks the family's visual grammar.**
`webapp/components/Practicals.tsx`: the skills and practicum variants
render their in-development block as `.join-band` (L37–60, L62–83) — the
warm amber, left-bordered **join/CTA band**, the highest-attention
non-product surface in the system — while the "none" variant (L85–103)
renders **no card or band at all**, just two lede paragraphs, and its
headings diverge from the site's ("Practicals — the practicum",
"Practicals — there isn't one" vs site's "🧰 Practicals — the
17-activity practicum", "🧰 Practicals — read this first"). Net effect:
on the webapp, the pages with a real practical give a *sales-weight* band
to a non-product, and the ICC pages' practicals section visually
evaporates. On the site all three variants weigh the same.
*Fix:* in `Practicals.tsx`, render the in-development block as `.card`
with the IN DEVELOPMENT `.badge` (mirror the site), and give the "none"
variant the same card containing the Spot-the-Violition note; align the
three headings with the site's wording.

**D12 — LOW — Practicals cards are the only cert-page cards with no track accent.**
Every other card family on a cert page is accented (products, samples);
the practicals card is a plain `.card` even on its own cert's page. This
is defensible (neutral = non-product) and consistent across all eight
pages, so it reads as a deliberate dialect — but it is undocumented.
*Fix:* none required visually; record the rule ("practicals cards are
never accented — accent means sellable track content") in the Design
System so a future editor doesn't "fix" it inconsistently.

**D13 — LOW — Redundant in-development signaling on HazMat pages.**
Hazmat-awareness.html: strip chip "Desk prep in development" (L23) +
Practicals IN DEVELOPMENT card (L37) + "This desk is in development"
IN DEVELOPMENT card (L40). Three identical signals dilute each other.
*Fix:* drop the badge from the Practicals card on the two HazMat pages
(keep it on the six cert pages, where it is the only one) — the section
heading already sits inside an in-development page.

---

## 5. Dark-mode parity (`prefers-color-scheme: dark`)

| New block | Site | App | Webapp |
|---|---|---|---|
| `.cb-tab` label | **BROKEN — 1.10:1 (D3)** | n/a (no block) | Fixed: #B7BCC2 (L1178) |
| Haz dark tints `--c-hazaw/--c-hazop` | **Absent** — Round-3 dark `:root` (L~414 area) lightens only fi2/cfi/ff2 | Absent (no vars at all) | Present: #9A7FD4 / #7AB35E (L1177) — 5.07 / 6.72 on dark page |
| Haz certbar underline on dark | HazAw 2.58 fail (<3:1 UI); HazOp 3.30 page / 2.99 card | n/a | Tints pass (5.07 / 6.72) |
| Haz card top border on dark card #23262B | HazAw 2.34 fail; HazOp 2.99 fail (both <3:1) | n/a | Tints: 4.60 / 6.10 PASS |
| Haz left border / status underline / badge ring | **Don't exist in any mode** (site Round-2 block covers only the six: border-left L~322, status, badge; `.card.acc-hazaw` has only border-top L121) | Don't exist | Exist (L1112, L1116, L1120) |
| Pathway cards | Covered generically (`.card` dark surface L~425) — but see D7 accent mismatch; badge bg slate unchanged, still 5.95 white-on-slate in dark | Covered generically | Covered generically + badge identical |
| Practicals cards (site `.card`) | Covered | n/a | `.join-band` dark rule exists (L1163) — parity of *coverage*, not of *design* (D11) |
| App `.hazmat-rung/.hazmat-listing` | — | **Classes have no CSS rules in any mode** (dead hooks): HazMat status renders as plain `.status` text inside a `<p>`, unlike the badge pill everywhere else | — |

**D6 — HIGH — Site dark parity for HazMat + group labels is missing in one place, fixable in one edit.**
The site's Round-3 dark block was written before HazMat existed and never
revisited: no Haz tints, no `.cb-tab` color, while the certbar underlines
and Haz card top borders fall under 3:1 on dark surfaces.
*Fix (files/site/styles.css, dark block only):* mirror globals.css L1177–
1178 — add `--c-hazaw:#9A7FD4;--c-hazop:#7AB35E` to the dark `:root`, and
`.certbar .cb-tab{color:#B7BCC2}`. Also add the Haz hover rules (L119–120
companions) and, for full Round-2 parity in light mode too, the Haz
left-border/status/badge-ring trio from globals.css L1112–1120.

**D14 — MEDIUM — App stylesheet is a stale fork for everything in this review.**
`files/app/styles.css` contains no `haz` string at all: no vars, no
`acc-haz*`, no `.cb-group/.cb-tab`, no Haz hover. The app views work today
only because app pages use none of those classes — the first app page
that does will silently fall back to ember accents. The `.hazmat-rung` /
`.hazmat-listing` hooks in app/index.html L39–40 and app/pricing.html
L42–43 have no rules anywhere, so the app's IN DEVELOPMENT treatment
(plain `.status` text) diverges from the badge pill used on site, webapp,
and the HazMat pages themselves.
*Fix:* port the four-tab block + Haz vars + dark tints into
`files/app/styles.css` (single block, mirroring site L116–121 as amended
by D6), and either style `.hazmat-rung .status` as a badge or change the
app markup to use `<span class="badge">IN DEVELOPMENT</span>` like every
other surface.

---

## 6. Mobile (~360px) — grouped certbar

Geometry from the CSS (no rendering available; computed from font sizes):
viewport 360px, certbar side padding 6vw ≈ 21.6px/side → ~317px content
width. At .92rem Inter, "NFPA Certified Fire Inspector" ≈ 209px; the
"FIRE INSPECTOR" pill ≈ 116px; "Firefighter 1" ≈ 95px.

- **No overflow risk.** Nothing in the bar is `nowrap`; `.certbar`,
  `.cb-group`, and the links all wrap (`flex-wrap:wrap` at site L111/117,
  webapp L213–250). The longest single word ("Certifications:") is far
  under the content width. The bar cannot push the page sideways.
- **But every group wraps internally at 360px.** Even the smallest group
  (pill ~110px + two ~95px links + gaps ≈ 320px) meets or exceeds the
  317px content width; the Inspector group (116 + 209 + ~120 + ~125)
  needs roughly two full lines. Result: the pill lands on its own line,
  links flow beneath it — which accidentally becomes a stacked
  label-above-links pattern that reads acceptably — *except* the orphan
  EMT link (D1), which wraps into whatever space follows the Inspector
  group's last link and visually attaches to the Inspector cluster, and
  except that wrapped groups have no visual container (no background,
  border, or block spacing beyond the 8px row gap at site L111), so at
  phone widths the bar reads as a loose word-cloud with three pills in
  it rather than four labeled groups.
- Tap targets: at ≤480px both site and app set `.certbar a{min-height:
  44px}` — good — but between 481px and ~640px links sit at ~37–40px
  (padding 9px/8px + line box), under the 44px token the system itself
  defines (`--tap:44px`). Webapp has the same 481+ gap (base padding
  10px 0 4px).
- The ≤640px tightening (site L486: `.certbar{padding:10px 5vw 0}`) helps
  vertical rhythm but does nothing for group separation.

**D15 — MEDIUM — Mobile group integrity.**
*Fix:* at ≤560px, make the structure explicit instead of accidental:
`.certbar{flex-direction:column; align-items:flex-start}` with
`.cb-group{flex-wrap:wrap}` retained — each group becomes its own row,
pill first, links after, and the (D1-fixed) EMT group takes its own row
too. This is a ~4-line media query in site + webapp sheets and removes
the mis-attachment risk entirely. Also extend the 44px min-height rule
from ≤480px to ≤640px.

---

## Ranked defect summary (severity × reach)

| # | Defect | Severity | Reach | Fix file(s) |
|---|---|---|---|---|
| D6+D3 | Site dark mode: cb-tab labels invisible (1.10:1); Haz accents under 3:1 on dark, no tints | High | Every site page, all OS-dark users | `files/site/styles.css` dark block (mirror globals.css L1177–1178) |
| D14 | App stylesheet has zero HazMat/four-tab CSS; dead `.hazmat-rung/.hazmat-listing` hooks; divergent IN DEVELOPMENT treatment | High (latent) / Medium (live divergence) | Whole app surface | `files/app/styles.css`; app index/pricing markup |
| D1 | EMT is an orphan link, not a group — mis-groups visually, worst on mobile | High | Every page with a certbar, all surfaces | Site templates (all certbar instances), `webapp/app/layout.tsx` L104–106 + footer |
| D2 | `.cb-tab` pill (site) vs plain label (webapp); pill invites false taps | Medium-High | All certbars | `files/site/styles.css` L118 (adopt webapp) |
| D15 | At ~360px every group wraps; groups lose container; EMT mis-attaches | Medium | All mobile certbars | Site + webapp CSS ≤560px media query |
| D7 | Pathway card accents: site acc-fi2 vs webapp acc-fi1 vs app none | Medium | Home + products, 3 surfaces | Site index/products, `webapp/app/page.tsx`, `webapp/app/products/page.tsx`, `files/app/index.html` |
| D8 | Three orderings (certbar / pathways / ladder); ladder omits HazMat silently | Medium | Site products + home; app pricing | Site products `#ladder`, app pricing ladder |
| D11 | Webapp Practicals: join-band weight for skills/practicum, no card for "none", heading wording diverges | Medium | All webapp cert pages | `webapp/components/Practicals.tsx` |
| D4 | Site group separation 16px vs webapp 26px | Low-Medium | Desktop site certbar | `files/site/styles.css` (add group margin) |
| D9 | IN DEVELOPMENT badges mid-sentence in pathway prose (site/webapp) | Low-Medium | Home + products pathways | Site index/products; `webapp/app/page.tsx`, `products/page.tsx` (adopt app's per-rung lines) |
| — | HazOp green ≈ success green #2F6B2F (distance 33) — semantic collision risk on future mixed surfaces | Low (watch) | Latent | Record in `files/Design System.md` |
| — | HazOp as text on Paper passes by 0.12 only — keep decorative-only | Low (watch) | Latent | Record in `files/Design System.md` |
| D13 | Triple IN DEVELOPMENT signaling on HazMat pages | Low | hazmat-awareness/operations | Site HazMat templates |
| D12 | Practicals cards unaccented (consistent, undocumented) | Low / info | All cert pages | Record rule in `files/Design System.md` |

## Gaps (not defects — unjudged or unbuilt)

- **No rendered check was possible**: this lane is CSS/markup analysis
  only. The 360px wrap behavior and dark-mode appearance are computed
  from the cascade, not screenshot-verified; a device pass should
  confirm D15/D3 after fixes.
- **No dedicated pathway/practicals design tokens exist** in the Design
  System doc (heat law, palette, and card system are documented; the new
  blocks are not), which is the root cause of D7/D11/D12 drift.
- **HazMat has no presence in "Pick your track / Shop by track" grids**
  (home `#tracks` and products `#tracks` list six desks only). By design
  (nothing to sell) — but visually the four-tab story and the six-desk
  grid coexist without a bridging element other than the pathways card.
- Footer: site footer carries no grouped cert links at all while the
  webapp footer repeats the full grouped bar — an IA divergence beyond
  pure styling; flagged for the IA lane, not scored here.
