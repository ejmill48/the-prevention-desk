# Independent Recheck — Keep-Going Wave Lane 3 Fix Pass — 2026-10-19

**Rechecker:** independent subagent (built none of this). **Tree:** HEAD `dcb7fd7`
(fix commit `0a6bf8e`, records `fa3b843` + `dcb7fd7`). **Deployment under test:**
`dpl_DFNY8GawDSq5rkZkzUi8k2rUgNA6`. **Gate:** no password sought or used; live
checks unauthenticated only. **Rendered method:** mirror REBUILT from the current
bake (`~/workspace/tmp-build/views/` @ 23:29 UTC — static/app mirrors verified
byte-identical to the bake; webapp from the fresh `.next` prerender @ 23:30 UTC
with Lane 2's `/_next/` → `./_next/` rewrite) under
`~/workspace/tmp-build/recheck-mirror/`, rendered with chrome-headless-shell 152
over CDP via `file://` (script + raw JSON in `/tmp/recheck-probe.mjs` /
`/tmp/recheck-probe-out.json`). Desktop mode for >640px widths (Lane 2's
emulation workaround), mobile mode ≤640px.
**ERIC-GATE QUARANTINE:** held — read-only throughout; no Corner page touched.

## Verdict table

| # | Item | Verdict |
|---|---|---|
| 1 | Deployment + gate (live) | **CONFIRMED** (note a) |
| 2 | F1 static overflow band | **CONFIRMED** |
| 3 | F3 FIRE INSPECTOR label | **CONFIRMED** |
| 4 | F2 CTA fold + word multiset | **CONFIRMED** |
| 5 | App homepage slots | **CONFIRMED** |
| 6 | App nav + brand / Corner fence | **CONFIRMED** |
| 7 | Teen bridge `#kids-corner` | **CONFIRMED** |
| 8 | L2-03 career-door conversion | **CONFIRMED** |
| 9 | F7 bottom nav | **CONFIRMED** (note b) |
| 10 | Battery spot re-run | **WITH-NOTES** (note c) |
| 11 | Codie integrity md5 | **CONFIRMED** |
| 12 | Lab-data flag | **WITH-NOTES** (note d — present-tense dirty claim no longer true; deployment half confirmed) |

No REFUTED items. Two WITH-NOTES items (10, 12), both detailed below.

## Per-item evidence

### 1. Deployment + gate — CONFIRMED (note a)
- Newest result file `deployment-result-lane3.json` carries deployment id
  `dpl_DFNY8GawDSq5rkZkzUi8k2rUgNA6`, name `the-prevention-desk`, target
  `production`; manifest `deploy-manifest-lane3.json` = 315 files.
- Live, both `https://thepreventiondesk.com/` and
  `https://the-prevention-desk.vercel.app/` (and the deployment's unique URL):
  **401**, body = holding page only ("Still in training — the Station opens
  soon."), **zero `href=` attributes**, zero commerce tokens (buy / checkout /
  lemonsqueezy / $ / PLUS / products / price / shop / signup all count 0),
  `X-Robots-Tag: noindex, nofollow` present.
- `GET /app/` → **308** `Location: /app`; following it → **401** gate page.
- `GET /.well-known/assetlinks.json` → **200**, body exactly `[]`.
- Wrong-password `POST /api/gate` → **303** to `/?e=1`, **no `Set-Cookie`**
  header in the response.
- **Note (a):** no live response header exposes a deployment id, so the
  id↔alias binding rests on the result/args files (the result file's inner
  record, taken at creation while INITIALIZING, lists only the creator alias);
  what is proven live is that both production hosts and the deployment's unique
  URL all serve the identical gated posture above.

### 2. F1 static overflow — CONFIRMED
Rendered mirror, `scrollWidth == clientWidth == requested width` on static
**index, cadet, fi1** at every probed width: 641, 700, 721, 800, 907, 929, 930,
1000 (as tasked) **plus my own extra probes 660, 760, 850, 865, 900, 915, 960**
— 45/45 clean, zero exceptions inside or outside the 641–929 CSS band
(`files/site/styles.css:714` band rule verified present, targeting the header
Primary nav). The fixer's "band was really 641–929, not ~906" rests on their
pre-fix 907px measurement, which I cannot re-measure post-fix; post-fix the
whole range is clean, including 907/915/929.

### 3. F3 FIRE INSPECTOR label — CONFIRMED
Rendered at 360/390/430 on static + app + webapp homepages (9 combos): the
`t-insp` label's `scrollWidth == clientWidth` everywhere — **69/75/84** at
360/390/430 on all three surfaces, exactly the fixer's numbers. FIRE INSPECTOR
label height ≈ 2× the other labels' (wraps at its word space, two lines); the
other three labels (FIREFIGHTER / EMT / HAZMAT) fit on one line with
`scrollWidth == clientWidth`; all four buttons share one identical `top` per
width/surface (one row); page-level `scrollWidth == clientWidth` everywhere.
The cure rule `.trackbtn.t-insp b{white-space:normal}` is present in all three
stylesheets (`files/site/styles.css:641`, `files/app/styles.css:583`,
`webapp/app/globals.css:1573`).

### 4. F2 CTA fold — CONFIRMED
Rendered 390×844, rebuilt mirror: static hero pair — primary "Get the free
sample pack" bottom **627.5**, secondary "See products & prices" bottom
**660.5** (fixer claimed ≈660.5) < 844. App hero CTA "Try the free demo"
bottom **800.9** (fixer claimed ≈800.9) < 844. Word multiset vs the fix
commit's parent `f8dd5c5`: **whole-file identical for `files/site/index.html`**
(3,819 words); for `files/app/index.html` the **hero block is word-identical**
(285 words; whole-file differs only by the pass's other charged additions and
the one "(Continues on the website.)" removal the fixer disclosed). In both
files the CTA sits after the lede in the parent and directly after the station
line, before the lede, in the fix.

### 5. App homepage slots — CONFIRMED
Source + bake census of `files/app/index.html` (bake section inventory is
identical to the fixed source, 25 sections):
- **Play & Practice** exists, between the games band ("Learn by playing") and
  Start — the same neighbours as static and webapp. Its 4 doors resolve:
  `demo.html#lab`, `demo.html#demo-top`, `demo.html#deck-picker`,
  `library.html#tools` — both files exist and every anchor id exists in source
  and bake (`id="lab"`, `id="demo-top"`, `id="deck-picker"` in demo.html;
  `id="tools"` in library.html).
- **How It Works** between Start and "The app — the whole Desk, in your
  pocket"; **The Two Front Doors** between Math/proof and Ask the Desk;
  **Before You Ask** between Pricing and the closing band — each at the
  canonical relative position the static/webapp orders show.
- Start section's **first card is "🧭 No cert yet — just looking?"** (card
  order: No cert yet → Academy → EMT → Switching → Cadet → …).
- The DN-2 comment (end of file) maps all slots, naming the four restored
  sections and their app door targets.
- **Nothing removed:** the parent's 21-section inventory is a strict
  subsequence of the fixed 25 (21 + exactly the 4 restored sections).

### 6. App nav + brand — CONFIRMED
Exactly **11** app pages carry a top Primary nav (demo, departments, help,
index, library, pricing, profile, qotd-archive, start-here, tests, tutor);
on all 11 the **first** nav item is `🎓 Cadet` → `/cadet`, and on the same 11
the brand is wrapped in `<a href="index.html" aria-label="Back to the Station">`.
The two Corner pages carry no Primary nav. **Fix-commit diff contains zero
Corner files** (`wellbeing.html` / `help-now.html` / `mh-resources.html` on
either surface — name census and content diff both empty). Bottom-nav markup
is **byte-identical** between parent and fix on every app page (the F7 cure
is CSS-only, in `files/app/styles.css`).

### 7. Teen bridge — CONFIRMED
`webapp/app/cadet/page.tsx:119` bridge href = `/start-here#kids-corner`;
`files/site/cadet.html:43` bridge href = `start-here.html#kids-corner`
(scoped to the bridge link only — the separate Free Credentials doors keep
the unfragmented href, as claimed). `id="kids-corner"` exists on the Start
Here surface on site, app, webapp source, and both bake variants.

### 8. L2-03 conversion — CONFIRMED
All **56** static pages carrying `class="career-door"` carry
`href="profile.html#note-signin"`; zero remain at plain `profile.html`; the
only 3 static pages without the door are the Corner trio. `id="note-signin"`
exists in `files/site/profile.html` (source and bake). The CAREER constants
in `gen_certs.py`, `buy_gen.py`, `build_pack.py` carry the same href in
**both** `~/workspace/tmp-build/` and `hidden_files/build-tooling/`, and the
tmp-build copies are `cmp`-identical to the build-tooling mirrors (also true
of `gen_qotd.py`).

### 9. F7 bottom nav — CONFIRMED (note b)
Rendered app homepage: page `scrollWidth == clientWidth` at 360 and 390; the
six bottom-nav anchors tile without overlap (anchor gaps ≈26px); "Departments"
anchor 257.3–295.7 @360 / 277.3–320.7 @390; "My Career" anchor 321.7–**360.0**
@360 / 346.7–**390.0** @390 — fully inside the viewport (flush with the right
edge, not past it). **Note (b):** I measured anchor boxes; the fixer measured
label-text ranges (Departments text ending 302.9 @360, My Career text ending
359.1/388.1). Anchor left edges match the fixer's text left edges exactly;
both methods agree there is no clipping and no overlap — the pre-fix rendered
ranges (My Career text to 375.3 @360 / 404.6 @390) are gone.

### 10. Battery spot re-run — WITH-NOTES (note c)
Re-run by me on the current tree:
- **App tests: 142 passed, 0 failed** (`files/app/tests/run-tests.mjs`).
- **Webhook-cure battery: 19 passed, 0 failed**
  (`webapp/scripts/webhook-cure-audit.mjs`; the script itself passes
  `GATE_ENABLED=0` to its server child, per the standing rule).
- **Note (c):** `build_all.py` was **NOT re-run** — skipped deliberately: the
  two charged batteries re-ran green, and a full pipeline run regenerates
  working-tree files, which would have further disturbed the item-12 state
  mid-recheck. Pipeline state is therefore confirmed only via the fixer's
  BUILD OK record plus these two batteries, not by my own pipeline run.

### 11. Codie integrity — CONFIRMED
Reproduced the registered recipe (span "An Exceptional Study Resource" →
"passed her ICC Fire Inspector I exam", tags stripped, entities decoded,
' → ', whitespace collapsed) on the **new bake's** visitor placement
(`~/workspace/tmp-build/views/visitor/index.html`): **md5 =
f66da59339fce3b8f224a93332e7908c** — exact match. (Also reproduced identically
on the member/plus/app baked placements and the site source.)

### 12. Lab-data flag — WITH-NOTES (note d)
- **Deployment half — CONFIRMED in substance:** the deployment was built from a
  git-archive snapshot of HEAD `0a6bf8e`. Manifest sha1s equal the snapshot
  files' sha1s for the relevant paths (`lib/lab-data.ts` → the 229-byte
  build-splits stub; `public/app/data.js` → the 7,629-byte bake stub, which is
  byte-identical to the bake's `views/app/data.js`). The dirty working-tree
  versions' content is **not** what was deployed. Precision note: filenames
  `lib/lab-data.ts` and `public/app/data.js` *do* appear in the manifest — as
  those snapshot/split versions; "not in the deployment" is accurate about
  the dirty content, not about the filenames.
- **Dirty-state half — no longer true at report time:** my opening
  `git status` this session (≈23:37 UTC) **did** list `files/app/data.js`,
  `files/site/lab-data.js`, and `webapp/lib/lab-data.ts` as modified,
  consistent with the fixer's flag. By 23:41 UTC all three are **clean**:
  `git diff` empty, worktree bytes byte-identical to HEAD, file mtimes
  **23:38:58 UTC** — a write during my recheck window by a concurrent actor
  (the same window cleaned `files/site/cfi.html`, `fi1.html`, `fi2.html`,
  `lab.js`, and newly dirtied `hidden_files/evolution-backlog.md`). I did not
  write, commit, or revert any of these files; my writes were confined to
  `/tmp` and `~/workspace/tmp-build/recheck-mirror/`.
- **Diff characterization (from the fixer's record, not independently
  reproducible — the diff no longer exists in the tree):** a post-commit
  `gen_lab` refresh in the battery/deploy window — `webapp/lib/lab-data.ts`
  +536 lines of Lab "Bottle" content from gen_lab's canonical sources (the
  committed webapp file was stale on it), with `files/app/data.js` and
  `files/site/lab-data.js` the corresponding generated JS lab-data outputs.
  The coordinator/Lab lane disposition the fixer described is now moot in the
  working tree: there is nothing left uncommitted to disposition.

## Method artifacts
- Live curl outputs: `/tmp/recheck-live/` (headers + bodies, both hosts).
- Rendered probe: `/tmp/recheck-probe.mjs`, results `/tmp/recheck-probe-out.json`;
  mirror at `~/workspace/tmp-build/recheck-mirror/`.
- One process note for the record: an early spurious completion notice for the
  probe was initially misread; all rendered numbers above come from the probe's
  actual output file after its real completion (exit 0, 87.9s).
