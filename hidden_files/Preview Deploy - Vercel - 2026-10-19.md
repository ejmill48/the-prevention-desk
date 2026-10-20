# Preview Deploy — Vercel — 2026-10-19

Eric's order (Oct 19, 2026, 7:55 AM PDT): "give me a link to try the actual website to move around and use it."

## Live link
**https://the-prevention-desk.vercel.app** (project `the-prevention-desk`, prj_yOSS1n6eAQqhQEnZq9BicU60yxLW; current deployment dpl_DYgbXvASWd58Nrtzu2JH4VNmCg55). Also reachable at the-prevention-desk-ejmill48-9981.vercel.app. NO custom domain attached; DNS untouched — the launch sitting's production deploy is unchanged business.

## What it runs (all DEV, per the hard fences)
- Content: webapp at git `8afb873` (identical to dee3096 for webapp/) + the current baked app view under /app/. Snapshot was pinned from git because the tree was mid-edit by the redesign lane — no uncommitted redesign work is in this preview.
- Backend: DEV Supabase project ONLY (imautqjkwvabsmsvovqa). Production (pxxcdevkijadvrewuqur) untouched.
- Commerce: Lemon Squeezy TEST mode only — test store 500541 + the 29-variant test map (each variant re-verified individually against the LS API: product link + catalog price; the two known stale test prices sit exactly where Hunt #4 recorded them: Systems Bundle 2261781 @13500, EMT Voucher Bundle 2261791 @25900). Variants carry test_mode=true, so no real charge is possible.
- Tutor: NO Anthropic key wired (per fence). Chat/explain return the designed "tutor is unavailable right now" state; the recorded demo (TutorDemo) is the visitor face.
- Vault: DEV key pair only (the labeled dev keys the bake used; both envelopes proven to decrypt locally). APP_VAULT_KEY_MEMBER/PLUS set to those values.
- Indexing: X-Robots-Tag: noindex on every response (deployment-layer vercel.json header; verified on the alias). Vercel SSO/deployment protection disabled so the link opens directly.
- Plan: Hobby (no purchase made; Vercel Pro remains the sitting's purchase ping).

## Email-confirmation note (Eric's signup path)
The DEV project's auth config has mailer_autoconfirm=false and the Supabase helper is read-only, so it could not be flipped for the preview. Verified live: signup creates the account and sends a confirmation email (confirmation_sent_at set). Clicking the email link confirms the account on Supabase's server even though the redirect target is the dev project's default site URL — after clicking, return to the preview link and log in. The production project's confirm-email setting + real redirect remain BLOCKING sitting hard-gate items, unchanged.

## Smoke test (all against the live URL, Oct 19)
- 200s: /, /products, /cert/emt, /cert/ff1, /cert/fi2, /login, /signup, /qotd, /lab, /lab/ladder, /legal, /library, /officers, /profession, /profession/wellbeing/help-now, /kit/fi2, /practice/emt, /calculators, /practicals, /profile (with session), /app/ (308→200), all 9 vault parts, sw.js, vault.js. /plus is 404 by design (no such route; PLUS sells via /products).
- Accounts: admin-created confirmed test user on DEV (preview.smoke@thepreventiondesk.com — throwaway) signs in via password; public signup path exercised and the test user deleted after.
- /api/app/unlock with the session: returns member vault key (byte-equal to the wired dev key), NO plus key for a free member, tier "member", profile name resolved. Unauthenticated: fast 401 with the house message.
- Samples played end-to-end server-side: EMT 15-Q sample graded (4/15 blind) and FF-I 15-Q sample graded (3/15 blind), with pct/scaled/domains/review in the responses.
- Daily Size-Up: /api/qotd/today returns day 20745 = Oct 19's question; /qotd page shows the same question.
- Checkout wiring: deployed JS bundle contains the lemonsqueezy.com/checkout/buy template, test variant IDs (2261781, 2261786, …), and PLUS10. No purchase completed (by design).
- Vault over the wire: the 9 served parts reassemble byte-identically (SHA-1 match) to the baked vault.
- One transient: authenticated API calls stalled for a few minutes early in the session (platform-side; the identical supabase-js call reproduced locally in <1s). All endpoints re-tested fast and stable afterward.

## Deployment-layer shims (preview only — the tree is untouched; no commits made)
The Vercel MCP channel caps a single file upload at ~97 KB and total env vars at 64 KB, so six oversized files ship in an equivalent split form, verified value-identical:
- data/questions/emt.json → emt.part1/part2.json; ff1.json → ff1.part1/part2.json (parsed-value equality asserted; lib/questions.ts deployment copy merges them).
- data/tutor/corpus.json → corpus.part1…7.json (same method; lib/tutor/grounding.ts deployment copy merges).
- lib/lab-data.ts → lab-data-a.ts (interfaces + LAB_MEMBER) + lab-data-b.ts (LAB_PLUS) + a re-export shim (byte-exact split of the original).
- public/app/vault.enc.json → vault.enc.p1…p9 (byte-split); the deployment copies of vault.js (fetchEnvelope fetches + joins the parts) and sw.js (cache list) are patched to match.
- package-lock.json omitted; install ran `npm install` (exact pins carry next 16.4.2 / react 19.3.0; @supabase/supabase-js ^2.118.0 resolves to 2.118.0, same as the lock).
- vercel.json (headers only) added for the noindex header.
The sitting's production deploy (CLI/git channel) needs none of this.

## Differences from the future production deploy
Dev backend · test-mode commerce · no live tutor · dev vault keys · noindex header · Hobby plan · *.vercel.app URL · the shims above. The env vars sit on the preview project at preview+production targets with DEV values only; the sitting wires production values fresh.

## Redeploy — Signal Colors build (Oct 19, 2026, ~11:00 AM PDT)

- Eric tapped Direction C (Signal Colors) at 8:18 AM; the build landed as SP1–SP5 (top commit 5ce8279), followed by two fix commits (kid-games placement law, Panel Defect Cure). Redeployed at tree HEAD **688826a** (contains 5ce8279 + fixes; the record commit itself is docs-only). Pre-deploy gate: full pipeline re-run — **BUILD OK, all suites green**, views re-baked; the regenerated files/app/qotd-pool.js (pipeline artifact of the cured banks) rides uncommitted in the working tree by the pipeline's own hand — the deploy snapshotted the pipeline-verified tree.
- Deployment **dpl_7rrj483VWTLrWGEyYRCyEKH9Qb6h** (production target, same project) READY; alias unchanged: **https://the-prevention-desk.vercel.app**. Delta upload: 28 files (homepage, globals.css, new /departments + /start-here routes, cured ff1/corpus parts, new vault parts, demo.html, sw.js); same deployment-layer splits re-derived (vault re-verified: decrypts with the labeled dev keys; member plaintext now 98,908 B).
- Smoke (new build, live URL): / 200 with **FIREFIGHTER / EMT / HAZMAT / FIRE INSPECTOR** track buttons, M1 mission verbatim ("helps the fire service train, advance, and learn"), Station line, Daily Size-Up, /start-here + /departments doors present; served CSS carries Signal **--paper #e8ecf0** and **zero** cream #f7f4ee (source globals.css also 0 hits); /start-here 200 (Division), /departments 200, track doors /cert/hazmat-awareness + /cert/ff1 200; dev signin OK, unlock 200 (tier member, member key only); FF-I 15-Q sample graded server-side on the cured bank (3/15 blind picks, domain breakdown returned); /api/qotd/today day 20745; X-Robots-Tag noindex on the alias.

## Redeploy — Sweep #2 Fix Pass consolidated build (Oct 19, 2026, ~12:50 PM PDT)

- Carries source commit **54a4414**: all eleven Sweep #2 fixes (L5-01 checkout URLs, L6-01 Corner render stand-down, Daily Size-Up Palette C wash, L3-01 app-shell relative doors, crew calculator per-seat cure, L6-03 Legal voucher carve-out, L2-01/L2-02 pack pages out of the deployable tree, L3-02 visitor doors, L6-02 help-now appbar removal, L1-01 TEI 44px targets, PF records cure) PLUS the Visual Fix lane's D-1…D-4 source cures (dark-scheme override killed, `color-scheme: light` pin, track-button fit, pill-nav affordance).
- Sequencing: the Visual lane's own deployment (dpl_2ZUUCkNMZst5nQ1XoD8ZmMY9d3CQ) was READY but never promoted (no production target; alias still on the Signal build, verified live just before). This consolidated deployment is the one that carries both lanes to the alias; no concurrent deploys.
- Deployment **dpl_7uQq6aq5VMGeH3cDFay4Eq2qhvG6** (production target) READY; alias unchanged: **https://the-prevention-desk.vercel.app**. Snapshot method; 293-file manifest; delta upload 39 files; deployment-layer splits re-derived and verified (vault parts byte-join verified; new baked app view rides, incl. the relative-door hrefs and the stood-down help-now appbar).
- New env vars on the project (preview+production targets, DEV/test values): `NEXT_PUBLIC_LS_STORE_SLUG=thepreventiondesk`, `NEXT_PUBLIC_LS_VARIANT_UUIDS` (29 slug→UUID entries re-fetched from the LS API at deploy time — see the Sweep #2 Fix Pass record for the provenance correction: earlier working-note UUIDs were wrong for 15 variants and 404'd; the API values are live-verified).
- Self-smoke at deploy time: CSS chunk dark block 0 / pin present / cream 0; Corner routes ×3 zero commerce strings in served HTML (scripts stripped); buy-URL construction + slug + UUID map present in the deployed chunks; constructed emt-guide buy URL 302 → LS checkout cart. The full independent live recheck (checkout URLs ×29, Corner census, app-shell doors, calculator at 8 seats, Legal text, TEI target, pack-page absence, Visual X-1…X-4) runs as its own lane — verdict in the Sweep #2 Fix Pass record.

## Visual lane close-out note (Oct 19, 2026)

- The Visual Fix lane's own delta deployment (dpl_2ZUUCkNMZst5nQ1XoD8ZmMY9d3CQ, CSS-only) reached READY and was **never promoted** — the consolidated deployment above superseded it; promoting it would have regressed the fix pass. It stays as a READY preview deployment of record.
- Both-schemes capture proof for D-1…D-4 against the CURRENT live build (dpl_7uQq…): `hidden_files/preview-visual-fix-2026-10-19/` — home + /profession at 360/390/430px under forced dark and light; ground #E8ECF0 in both schemes, /profession H1 contrast 12.85:1, all four track labels contained, bars scrollable with the fade. Full root-cause record: `hidden_files/Preview Visual Fix Pass - 2026-10-19.md`.


## Redeploy — Fresh-Eyes #2 Fix Pass + Decisions Addendum (Oct 19, 2026, ~1:20–1:35 PM PDT)

- Carries the full Fresh-Eyes #2 cure set (FE6-01 not-found payload door, V-01 certbar tokens, FE6-02 Corner source surgery, V-02/V-03/V-04 + V-S3 visual bundle, F2-01 signup redirect + /auth/confirm, F2-02 /help + redirects, F2-08 structural 404, copy/records cures) plus the Coordinator's Decisions Addendum under Eric's delegation: (A) "Next on your pathway" sibling doors on every webapp cert page (CFI → FI-I/FI-II as 44px doors), (B) the safeguarding line verbatim on signup/Legal/Start Here across surfaces, (C) Kids Corner doors unchanged (labeling verified in-preparation), (D) FF-II price unchanged (decision stamped in the fix record).
- Two deployments, sequenced never concurrent: **dpl_9eZ5eUZzV4CBdNy4mcZxpWm26441** (fix pass; 299 files, 53-file delta) READY and promoted, then superseded by **dpl_Hdb99GKcWid4mM8ps9rhjnW5NmYb** (fix pass + addendum; 300 files, 18-file delta) — the live build the independent recheck verifies. Alias unchanged: **https://the-prevention-desk.vercel.app**. Snapshot method; splits re-derived and byte-verified both times; pipeline BUILD OK + webapp build/lint green before each deploy.
- Full record: `hidden_files/Fresh Eyes 2 Fix Pass - 2026-10-19.md`; independent recheck: `hidden_files/fresh-eyes-2/FE2 Fix Pass - Independent Recheck - 2026-10-19.md`.
