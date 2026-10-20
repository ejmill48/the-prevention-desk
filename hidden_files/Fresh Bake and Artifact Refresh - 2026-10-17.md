# Fresh Bake + Artifact Refresh — 2026-10-17

Run by: Coordinator subagent, evening of Oct 17, 2026 (bake log timestamps UTC Oct 18 01:13 — VM clock; local PDT still Oct 17).
Tree baked: goal HEAD `fdcee9e` (packet integration), with `eb8721c` (tutor hardening) as its parent — both commits in history. Working tree only; nothing committed by this run. Pre-existing uncommitted items in the tree (voucher reveal UI files, staged sitting docs, LS expedite packet, modified daily-health cron file) were present before the bake and were not touched except where the pipeline's own generators write.

## 1. Pipeline — `python3 ~/workspace/tmp-build/build_all.py`

**Result: BUILD OK — all suites green, views baked, ZIPs fresh.** No step stopped; nothing hand-patched.

| Step | Result |
|---|---|
| build_pack | ✓ — six 15-question sample packs written (ff1/ff2/emt shown in tail; 15 each) |
| gen_diagdata | ✓ — diagdata.js regenerated: 15 per cert × 6 |
| gen_certs | ✓ — cert pages + qotd.html + qotd-archive.html written |
| gen_qotd | ✓ — qotd-pool.js ×2, **pool N = 390** |
| buy_gen | ✓ — buy.html with **32 items**; kit-fi2.html + kit-ff1.html written |
| gen_flashcards | ✓ — decks built (emt deck: 15 cards from 90) |
| gen_studyplan | ✓ — study-plan.html, 8 weeks / 33 tasks |
| import_banks | ✓ — **TOTAL bank questions: 390** (emt 90, flagged 0) |
| site qa | ✓ — **ALL CHECKS PASSED**, 38 pages checked |
| app tests | ✓ — **42 passed, 0 failed, 42 total** (matches expected 42/42) |
| bake views | ✓ — visitor/member/plus + app copied; **all six DRAFT pack masters excluded from each of the three tier views (18 exclusions)**; SW cache stamped `pd-20261018` (build-date stamp from the VM's UTC date) |
| Security F1 guard (in bake) | ✓ — "no DRAFT pack masters in any baked view" |
| baked a11y guard | ✓ — **BAKED A11Y GUARD PASSED**: 104 baked pages, aria-live regions 136 (floor 132) |
| zips | ✓ — 3 ZIPs written (see §4) |

## 2. Fact checks against the baked output

- **Bank sizes (webapp `data/questions/*.json`, refreshed by import_banks):** ff1 **100** ✓ · emt **90** ✓ · fi1 **50** ✓ · fi2 **50** ✓ · ff2 **50** ✓ · cfi **50** ✓ · fi2-timed **50** ✓. Banks total 390; corpus with the timed set = **440**.
- **Hero reads 440:** ✓ in the webapp landing hero — `webapp/app/page.tsx` stat row: **"440 original questions"** (verified in source; this pipeline refreshes the webapp's question JSON, it does not build the webapp). The static baked home hero prints no corpus number at all — no stale figure there (the only "350" string in baked visitor/index.html is the code citation "2021 IFC §3504.2.1", not a count).
- **QOTD constants in the baked data:** ✓ `window.QOTD_N=390` and `window.QOTD_STEP=89` are stamped in the baked `qotd-pool.js` (both tier views and the baked app copy); the baked pool array parses to exactly **390 entries**. Source constants in `qotd_pool.py`: STEP = 89, N = len(POOL) = 390.
- **Security F1 guard:** ✓ passed inside the bake, and independently re-verified after it (§4).

## 3. Hosted app artifact refresh — `prevention-desk-app`

Refreshed via artifact edit from the **baked app view** (`~/workspace/tmp-build/views/app`) produced by this run's bake — not from `files/app` source and not from any ZIP. Build harness: `ok: true` (built Oct 18 01:15 UTC).

**Byte-compare evidence (cmp, run after the build):**
- **All 24 payload files** in the artifact's served `assets/` are **byte-identical** to the baked `views/app` files — every HTML page, JS, CSS, image, manifest.webmanifest, and sw.js. No missing files, no extra files.
- Excluded from the payload by design (bake furniture, same as the previous refresh): README.md, package.json, tests/, _headers, robots.txt, _PREVIEW_ONLY_DO_NOT_HOST.
- The artifact's root `index.html` and root `assets/` mirror its served build exactly (cmp/diff -rq clean).
- The served entry `index.html` differs from the baked `index.html` in exactly one mechanical way: 19 lines, **all 19** are the hosting runtime's `assets/` path-prefix rewrites on relative links (manifest, favicon, stylesheet, nav, CTAs). Zero content changes. This matches the previous refresh's packaging.
- Bank freshness inside the payload is therefore the new bake's: ff1 100 / emt 90 (diagdata.js, data.js, qotd-pool.js with N=390 are among the byte-identical files). The prior artifact payload predated the packet integration; it is now current.

**In-browser checks (artifact tooling audit, 2026-10-18T01-15-11Z, the `latest` audit):**
- ok = **true** · nav_status = **200**
- Mobile layout: **pass** (overflow 0 px) · Images: **pass** (0 broken)
- Console errors **0** · console warnings **0** · broken assets **0** · blocked affordances **0** · unreachable controls **0** desktop / **0** mobile
- Advisory (pre-existing, attested by the artifact builder in THIS build's source, left as-is per the byte-for-byte brief): the baked `app.js` registers the service worker with the page-relative path `"sw.js"`, but the hosted preview ships sw.js only at `assets/sw.js`, so from the root entry page the registration resolves to an unshipped root `sw.js` and offline/install does not engage in this preview layout; the failure is swallowed by `.catch(()=>{})`. The baked sw.js itself ships byte-identical and install works on real hosting. A fix belongs in the bake (app.js registration path), not in the artifact. The builder also removed the prior payload's stale duplicate `manifest.json`, and its live probe clicked "Try the free demo" and confirmed the refreshed demo page renders and navigates correctly.

## 4. ZIP inventory + Security F1 sweep (post-bake, verified by listing every archive)

ZIPs produced by THIS bake (all in `~/workspace/your_files/`, written Oct 18 01:13 UTC):

| ZIP | Size | Files | Six DRAFT masters inside? |
|---|---|---|---|
| prevention-desk-views.zip | 1,681,575 B | 180 | **None** |
| prevention-desk-app.zip | 351,334 B | 27 | **None** |
| prevention-desk-site-and-app.zip | 790,279 B | 74 | **None** |

Also present in `~/workspace/your_files/` but NOT produced by this bake: `prevention-desk-webapp-preview.zip` (781,239 B, Oct 17 01:20 UTC — the Next.js webapp preview bundle from an earlier run). Scanned anyway: **none of the six masters inside** either.

Notes on the sweep:
- The only `*-pack.html` entries anywhere in the baked views or ZIPs are `sample-pack.html` (visitor/member/plus + site copy) — the legitimate public "Free Sample Packs" directory page, explicitly not one of the six masters.
- Direct find over the whole baked views tree for the six master filenames: **0 hits**.
- ⚠️ Standing structural note (pre-existing, not introduced by this bake): `build_all.py`'s app ZIP step packs `prevention-desk-app.zip` from the app SOURCE folder (`files/app`), not from the baked app view. Its contents passed the F1 guard and match the source tree, but anyone refreshing the hosted preview must use the baked view (`tmp-build/views/app`) — which is what §3 does — never this ZIP. This matches the earlier warning that the app ZIP is source-zipped; flagged here again so it is not mistaken for the bake's app output.

**Supersession annotation — Oct 17, 2026 (Foundation fix loop F-16).** The
standing structural note directly above (the app ZIP packs from the app SOURCE
folder) is SUPERSEDED: the current `build_all.py` packs
`prevention-desk-app.zip` from the BAKED app view (`tmp-build/views/app`), like
every other ZIP — all ZIP contents are baked views, with `README-INTERNAL.txt`
at each archive root. The original note is preserved above as history; do not
act on it.

## 5. Discrepancies vs expected facts

- None on the checked facts: banks, corpus/hero 440, QOTD N=390/STEP=89, app tests 42/42, F1 guard — all as expected.
- Minor, informational: the baked service-worker cache stamp reads `pd-20261018` because the stamp uses the VM's UTC date (Oct 18 UTC / Oct 17 PDT). Cosmetic only; it changes on every bake by design.
- Git-order note: `git log` shows HEAD `fdcee9e` with `eb8721c` as parent (integration committed after the hardening commit in this tree's history). Both changes are in the baked tree either way; no action needed.
