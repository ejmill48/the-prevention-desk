# Deploy Exclusions — The Prevention Desk (S9, executed at the deploy step)

**Rule:** at the launch deploy, the files below must NOT reach the public deploy root, even though they live in the source folders. S9 (exclude the DRAFT masters) was recorded as a recommendation; this list makes it a checked deploy step. Verify after deploy: fetch each excluded path on the live host and confirm it returns 404.

## files/site/ — DO NOT DEPLOY

| File | What it is | Why excluded |
|---|---|---|
| `cfi-pack.html` | DRAFT review master (banner-marked) | Renders the CFI-I master incl. internal review framing; not a customer page |
| `emt-pack.html` | DRAFT review master (banner-marked) | Renders the EMT master incl. the unreviewed Wave 1 draft section (50 draft questions + TEI pilots) — draft counts/content must never ship as live |
| `ff1-pack.html` | DRAFT review master (banner-marked) | Renders the FF-I master incl. unreviewed Wave 1 draft sections |
| `ff2-pack.html` | DRAFT review master (banner-marked) | Renders the FF-II master; review surface only |
| `fi1-pack.html` | DRAFT review master (banner-marked) | Renders the FI-I master; review surface only |
| `fi2-pack.html` | DRAFT review master (banner-marked) | Renders the FI-II master; review surface only |

Deploy method note: the pipeline bakes the site view from these sources — exclude at the pack/deploy step (the deploy ZIP / host upload), not by deleting sources; the pipeline and qa reference the masters where they sit.

**Bake-exclusion census (Foundation fix F-09, Oct 17, 2026):** the six files above — `cfi-pack.html`, `emt-pack.html`, `ff1-pack.html`, `ff2-pack.html`, `fi1-pack.html`, `fi2-pack.html` — are verified as the complete, intentional F1 exclusion set at bake time: `build_all.py`'s PACK_MASTERS guard excludes exactly these six from every baked view and ZIP and fails the build if any appears. Census re-run at the L0 sign-off rig (item 3): `find views -name '*-pack.html'` returns only `sample-pack.html` instances (the legitimate public sample directory, not a master) and each of the six names returns 0, in the views and in all three ZIPs.

Everything else in `files/site/` ships: all customer pages, `styles.css`, JS (`analytics.js`, `bottomnav.js`, `flashcards.js`, `qotd-pool.js`, `timed-bank.js`, `sw.js`), PWA assets (`manifest.webmanifest`, icons, `favicon.png`, `og-image.png`), `robots.txt`, `sitemap.xml`, and `_headers` (host config — required for the security-header set).

Sanity check at deploy time: `grep -l "DRAFT" files/site/*.html` should return exactly the six masters above. If it returns anything else, stop and scope it before deploying.

## App-side note (for the Coordinator — outside the site deploy)

The hosted app artifact is built from the BAKED app view, never from `files/app/` source. Non-deploy items in `files/app/` source: `README.md`, `package.json`, `tests/` (test harness), and `pitch.html` (internal investor/strategy page — carries internal pricing strategy and wave plans; the App Excellence artifact spec lists it among the artifact pages, so excluding it from the public artifact is a Coordinator/Eric call — flagged here, not decided).
