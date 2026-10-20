# Fix Round — Bake-Time Exclusion (Security F1/F2) — 2026-10-17

**Lane:** Build tooling (Coordinator's item one). **Source findings:** Security
Tier-Integrity audit §2 (F1 CRITICAL), §1/§7 (F2), F7 (GoatCounter CSP);
`hidden_files/deploy-exclusions.md` (S9). **Constraint honored:** `build_all.py`
was NOT run — the E2E audit is mid-walk on the current bakes; everything below
takes effect at the integration build. Nothing committed.

## What changed

### 1. `~/workspace/tmp-build/build_all.py` (synced copy updated, identical)
- **`PACK_MASTERS`** constant: the six DRAFT masters — ff1/ff2/fi1/fi2/cfi/
  emt `-pack.html`. (`sample-pack.html` is the legitimate public sample
  directory and is deliberately NOT in the list.)
- **`exclude_pack_masters(dst, label)`** — called in `bake()` immediately
  after each tier's `copytree`: deletes any master that arrived with the copy
  and scrubs the baked `sitemap.xml` (any `<loc>` line naming a master is
  dropped; if a master name still appears anywhere in the sitemap text, the
  build stops).
- **`assert_no_pack_masters(root, label)`** — fail-closed guard: walks a tree,
  and if any master file is found it prints a loud `BUILD STOPPED — SECURITY
  F1 GUARD` block and `sys.exit(1)`. Called (a) at the end of `bake()` over
  the whole views tree, and (b) inside `zip_tree()` over every ZIP source
  before a single byte is packed — so views.zip, app.zip, and the
  site-and-app ZIP all carry the same guard.
- **Site+app staging:** the staged `site/` copy inside the site-and-app ZIP
  now has the six masters removed before packing (it is a deployable bundle,
  not a source archive). Sources in `files/site/` are untouched — the masters
  still live there for the pipeline/qa, exactly as deploy-exclusions.md says.
- Module docstring updated (step 9 describes the F1/F2 behavior).

### 2. F2 preview enforcement in the bake — `mark_preview_only(dst)`
Applied to visitor/member/plus and the app bake, plus the views root:
- `_PREVIEW_ONLY_DO_NOT_HOST` marker file at every view root (states the bake
  is an internal owner preview, tiering is presentational only, production
  serves the webapp only, old preview links are burned).
- Baked `robots.txt` replaced with `User-agent: * / Disallow: /` (the source
  robots invites indexing — right for the real domain, wrong for a bake).
- An `X-Robots-Tag: noindex, nofollow` block appended to each baked
  `_headers` (appended after the security-header block; source untouched).

### 3. Source sitemap cleaned — `files/site/sitemap.xml`
Removed all six master `<url>` entries (fi2/fi1/cfi/ff1/emt/ff2-pack). The only
remaining "pack" URL is `sample-pack.html` (verified). The bake-time scrub in
(1) is defense in depth if a master URL ever creeps back into the source.

### 4. Static `_headers` CSP — GoatCounter (Security F7, static half)
One line in `files/site/_headers`: `script-src` gains `https://gc.zgo.at`
(the count.js host `analytics.js` loads) and `img-src` gains
`https://*.goatcounter.com` (the beacon endpoint). Without this, analytics
would be CSP-blocked and silently never fire at activation. **Webapp half
SKIPPED per instructions** (another team is in the webapp today): next.config's
CSP still lacks `gc.zgo.at` — flagged for the Code Pro lane / hard gate.

### 5. Launch Sitting Checklist — `files/Launch Sitting Checklist.md`
- The S9 paragraph now records DECIDED + BUILT (bake-time exclusion, fail-closed
  guard) instead of "decision needed before deploy."
- New **POST-DEPLOY 404 PROOF** hard-gate step: on the live domain fetch
  `/ff1-pack.html`, `/emt-pack.html`, `/fi2-pack.html` (spot-check the other
  three masters), plus `/plus/` (and `/visitor/`, `/member/`, `/app/`) and
  REQUIRE 404 for every one; domain serves the webapp only; any 200 stops the
  launch.

## Validation (no full build run)
- `python3 -m py_compile build_all.py` → OK.
- Dry-run of the guard logic against a COPY of the current visitor bake in
  `/tmp/bake-test/` (the live bakes were not touched):
  - **Clean pass:** `exclude_pack_masters` removed all 6 masters, sitemap
    scrubbed 6 URLs (`sample-pack.html` kept), marker present, baked robots =
    Disallow-all, `_headers` tail = the X-Robots-Tag block; final
    `assert_no_pack_masters` passed, exit 0.
  - **Planted-master fail:** copying `ff1-pack.html` back in →
    `BUILD STOPPED — SECURITY F1 GUARD` listing the file, exit code 1.
  - **ZIP guard:** `zip_tree` on the planted tree fired the guard BEFORE
    packing (exit 1, no ZIP created); on the cleaned tree it packed 48 files
    with zero masters inside and the preview marker included.
- Sync: `hidden_files/build-tooling/build_all.py` copied from tmp-build and
  `diff -q` confirms identical.

## Not done here (by design / other lanes)
- The current bakes on disk still contain the masters — deliberately, because
  the E2E audit is walking them. The integration `build_all.py` run (after the
  audit) is the first run under the new rules and must show the exclusion +
  guard lines in its output.
- Cert pages link two pack masters (`emt.html → emt-pack.html`,
  `ff1.html → ff1-pack.html`, audit §2 fix item 4): generator lane
  (gen_certs.py) — after exclusion those links would 404 in future bakes, so
  the generator fix must land in the same integration round.
- Webapp CSP GoatCounter allowance (above) and F3 app tier-switcher remain
  with their lanes.

— Build Tooling lane, Fix Round, Oct 17, 2026. END OF REPORT.
