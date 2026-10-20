# App Excellence Round — 2026-10-17

Scope: the static PWA app (`files/app/`) as a phone user meets it, plus its path online. Webapp (Next.js) and bank masters out of scope. App tests: **41/41 PASS** after this round (40 baseline + 1 new catalog-coverage check added here). No build_all run — the proof-builds agent was actively editing `index.html` / `demo.html` / `app.js` (Desk Check naming, mtimes 19:10) during this round; those three files were NOT touched here. All fixes below are source-level and integrate in the Coordinator's next pipeline build.

## Findings, ranked

1. **PWA installability was broken on paper.** `manifest.webmanifest` declared both icons as `sizes:"240x240"`; the actual files are 800×800. No 192/512 icons existed (Chrome's install bar), and the "maskable" entry pointed at the raw mark with a false size. The SITE manifest already had proper icon-192/512 — the app never got them. **FIXED** (see Fixes 1–2).
2. **Offline shell had a hole in the middle of the demo.** `sw.js` CORE precache omitted `diagdata.js` — the file the sample diagnostics run on. A fresh install taken offline before ever opening the demo online would fail the diagnostic (runtime caching only fills it after a first online fetch). `checks.js` (tests page) and the bake-injected `analytics.js` were also uncached. **FIXED** (Fix 3).
3. **The glossary was fully open to visitors.** Eric's ruling is member-locked glossary (confirmed). Every other member asset in `library.html` uses the `data-lock="member"` dimmed-teaser pattern; the glossary rendered all 14 terms in full with no lock at all. **FIXED** (Fix 4).
4. **Two "CAT-mode adaptive trainer" claims for a product that doesn't exist yet.** `data.js` EMT blurb and `pitch.html` both claimed a CAT trainer in the EMT Exam System. The CAT trainer is a roadmap spec (post-expansion); the Proof Plan claims calendar forbids claiming it before it ships. **FIXED** (Fixes 7, 9) — replaced with the truthful, current claim: EMT prep rebuilt on the current NREMT test plan (the remap is real and shipped in the bank).
5. **The app packet catalog was missing two of six desks.** `data.js` PRODUCTS had no Firefighter II and no NFPA CFI-I entries, so app pricing silently sold a 4-desk catalog while the BYOB picker and career ladder on the same page listed all six. **FIXED** (Fix 8) + render order aligned to Eric's ruled cert order (ff1 → emt → ff2 → fi1 → fi2 → cfi) and a regression check added so a desk can never silently drop again. *(Order-status correction, Oct 19, 2026 — Mistakes Cleanup Ledger M-16: the sequence named in this item is the build's grid CERT_ORDER. Eric's RULED order is the four-tab lineup with CFI FIRST inside Fire Inspector; whether the grid order is itself his ruling is a RESERVED open call — see `hidden_files/Homepage Organization Audit - 2026-10-18.md` §7. Do not cite this line as Eric ruling the grid order.)*
6. **STALE CLAIM (Coordinator spot-note) — "10 of the 30 lookup drills."** Verified: **no 30-drill inventory exists anywhere** — not in the app (its only timed-lookup inventory is Lookup Racer, 10 rounds), not on the site, not in any generator. The "30" traces solely to the Study Guide content SPEC inside the bannered DRAFT masters ("the full 30-drill timed lookup pack" — a deliverable the unbuilt guides must contain; the same line renders in the bannered DRAFT *-pack.html review pages, excluded from launch deploy per S9). As written, the card tells members a 30-drill set exists and they get 10 of it. **NOT EDITED here** (pricing.html sequencing is the Coordinator's — see Patch P-3, which also covers the IDENTICAL sentence on the site's `products.html` line 23).
7. **Pitch page vendor framing was pre-decision.** It presented Lemon Squeezy as "recommended" with "the final partner is the founder's call at the launch sitting." The vendor is DECIDED (Lemon Squeezy). **FIXED** (Fix 9), including a malformed business-model table row (unclosed `<td>` merged the BYOB and Bundles rows) and a launch-cash line that double-counted the trade name ($55 + $5 on top of the $55 total; actual: domain $11.08 paid, license $55 total at filing).
8. **PLUS scope overstatement in the app profile.** The upgrade card said PLUS "takes 10% off every packet" — the ruled scope is Guides, Exam Systems, and the Career Track only. The same overstatement was already purged from the webapp and pricing; the profile was the survivor. **FIXED** (Fix 5). Also fixed there: the PLUS shelf's QOTD archive link pointed at `library.html` instead of `qotd-archive.html`, and the profile's certification-goal checklist ran FI-II → FI-I → CFI → FF-I → FF-II → EMT instead of Eric's ruled order.
9. **Library sample-pack buttons played the wrong thing.** Each pack card promises the 15-question sample pack, but its Play button deep-linked to the 6-card flashcard deck (`demo.html?deck=`). **FIXED** (Fix 6) — all six now open the 15-question diagnostic (`demo.html?diag=`), which is the pack.
10. **Tests page described bundle savings with the retired computed percentages** (−31%/−32%/−41%) that the Oct 17 Conversion round replaced with the ruled house labels (30/30/40/45) everywhere else. **FIXED** (Fix 10).
11. **The QOTD archive page's "Download the app" button dead-ends.** It's the one page with the `.dl` button but no `#install-help` element, so with no install prompt available the tap does nothing. The page is generated — **FIXED at the generator** (`gen_qotd.py` template now emits the install-help card; the page itself regenerates in the integration build).
12. **The app ZIP does not match the bake.** `build_all.py` zips the app ZIP from SOURCE (`files/app/`), so it lacks all three bake treatments: the date-stamped SW cache name (stays `pd-app-v1` — a standalone deploy of the ZIP can serve a stale cache indefinitely), the injected analytics tag, and the bottomnav `aria-current` stamps. Go-live must deploy the baked copy (see Go-live list #1); consider pointing the ZIP step at the baked app (Code Pro tooling lane — listed, not edited).

## Fixes made (all source-level; integration build pending)

1. `files/app/icon-192.png`, `icon-512.png` — copied from the site set (verified same mark: center/corner pixels identical, mean abs diff 9.7). `files/app/icon-maskable-512.png` — generated: mark at 72% centered on Paper #F7F4EE (inside the maskable safe zone).
2. `files/app/manifest.webmanifest` — icons now: icon-192 (any), icon-512 (any), icon-maskable-512 (maskable), all with true sizes. Everything else unchanged.
3. `files/app/sw.js` — CORE precache += `diagdata.js`, `checks.js`, `analytics.js`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`. (Source keeps the `pd-app-v1` VERSION template; the bake stamps it.)
4. `files/app/library.html` — glossary wrapped in the standard `data-lock="member"` dimmed-teaser pattern with a member locknote.
5. `files/app/profile.html` — PLUS scope sentence corrected to the ruled scope; QOTD archive link → `qotd-archive.html`; certification-goal checklist reordered to ff1 → emt → ff2 → fi1 → fi2 → cfi (sample member's checked goal, ICC FI-II, preserved in its new position).
6. `files/app/library.html` — all six sample-pack Play buttons now link `demo.html?diag=<slug>` labeled "Play the <Cert> 15-question sample".
7. `files/app/data.js` — EMT blurb: CAT claim replaced with the current-test-plan claim naming the five real domains.
8. `files/app/data.js` + `files/app/pricing.html` — PRODUCTS gains `ff2` and `cfi` Study System entries ($59/$99, same shape as ff1/emt); CERTORD map completed so pricing renders all six desks in Eric's order (verified by simulated render: ff1 | emt | ff2 | ladder-fi1 | guide-fi2 | system-fi2 | cfi).
9. `files/app/pitch.html` — CAT claim removed (→ "EMT prep rebuilt on the current NREMT test plan"); merchant-of-record card rewritten to the decided Lemon Squeezy numbers ($94.50 kept per $100; $59 Guide nets $55.55; $187 Track nets $177.15; Gumroad kept as the labeled conservative comparison); malformed Bundles/BYOB table rows repaired; launch-cash line corrected.
10. `files/app/tests.html` — bundle savings copy aligned to house labels (−30/−30/−40/−45%).
11. `~/workspace/tmp-build/gen_qotd.py` — app QOTD archive template now includes the `#install-help` install card (regenerates `files/app/qotd-archive.html` at the next build).
12. `files/app/checks.js` — new check: "Packet catalog covers all six desks" (guards Fix 8). Suite now 41 checks.

## Listed patches — NOT made here (proof-builds agent owns these files this round)

- **P-1 · `demo.html` flashcard decks (quality):** track decks are built from `TRACKQ` (6 questions per cert) while the site's free decks are 15 cards and app pricing's PLUS comparison strip advertises "15-card starter decks." Fix: build the six track decks from `DIAG` (the delivered 15-question sets, already loaded on demo.html): e.g. `{name:"Firefighter I", cards:DIAG.ff1.questions.map(q=>({f:q.stem, b:q.options[q.answerIndex]+" — "+q.why}))}` for ff1/emt/ff2/fi1/fi2/cfi (deck indexes 2–7 and the PDDECKSLUG map unchanged). `TRACKQ` then has no remaining consumer in demo.html.
- **P-2 · `index.html` (stale %):** "Bundles save 31–47%" → "Bundles save 30–45%" (ruled house labels).
- **P-3 · `pricing.html` Shelf-2 card + SITE `files/site/products.html` line 23 (Coordinator spot-note, Finding 6):** replace "10 of the 30 lookup drills" with "the first 10 timed lookup drills (the complete drill pack ships inside the Study Guide)" — mirrors the truthful wording already on the app library card. Sequence with this round's pricing.html CERTORD edit (Fix 8) in the same integration.
- **P-4 · `demo.html` diagFinish CTA (fragile, numerically right today):** the deep-link CTA reads its price from the FI-II guide entry regardless of the cert taken. All current guides are $59 so the rendered price is correct; source the price per-cert before CFPS ($79 guide) joins the diagnostic set.

## Verified good (audited, no change needed)

- **Scoring integrity:** both Oct 17 panel fixes are present in the app engine — full-denominator scoring at time expiry (unanswered = misses, per domain) and ghost-run guards (`tfin`/`mfin` + timeout clearing in `tend`/`mend`).
- **Diagnostic gate:** matches the Oct 17 ruling — weakest domain named openly, per-domain scores withheld from the DOM entirely until the report is saved (stronger than blurring).
- **Readiness dashboard (PDReadiness):** published standard implemented as written (last-3 measured average ≥75 + every domain ≥60 = "On pass pace"; paused Exam Sims excluded and disclosed; "pace, not a promise" framing in the verdict text and the on-page standard).
- **Streak (PDStreak):** one answer/day, yesterday-continuity, home-screen streak card + QOTD streak line both wired. One observation: the streak counts the LOCAL calendar day while the QOTD pick flips on the UTC day (5 PM PDT) — an evening user answers "tomorrow's" question on "today's" streak. Harmless; align when the streak code is next touched.
- **Calculators parity:** PDCalc asserted against canonical values by the test suite (occupant load 150 sf/person @ 10,000 sf → 67 occupants, 2 exits, 20.1″/13.4″ widths; extinguisher ordinary @ 22,500 sf → 15-A, 2 units; sprinkler light @ 10,000 sf → 45 heads) — matches the site engines and the cited code tables.
- **Library rules:** FAQ + packets shelf state the model correctly — purchases live in the account library, online study only, no downloads, licensed to the buyer; free shelf carries free material only.
- **Dark mode:** sitewide `prefers-color-scheme` block present in app styles.css (Oct 17 Designer round, contrast-verified then).
- **Target sizes:** every interactive element clears WCAG 2.2 AA (24px). Two Designer-lane notes: `.gbtn` ≈ 40px tall and the `.dl` pill ≈ 35px — under Apple's 44px guidance; a `min-height:44px` pass is a cheap Designer win. Bottomnav ≈ 55px, option buttons full-width — good. (Known P6 item: pricing's sticky `.homecta` bar stacks above the bottomnav on ≤860px — already in the evolution backlog.)
- **Bottomnav + aria-current:** baked copies get `aria-current="page"` stamped at bake (verified in `tmp-build/views/app/`); qotd-archive and tests correctly get none (not nav destinations).
- **First load:** fonts are the only external dependency; the stack falls back to system fonts offline with no layout break.

## Competitor gap table — Pocket Prep's app is the bar

| Capability | Pocket Prep | The Prevention Desk app | Verdict |
|---|---|---|---|
| Bank volume | 1,000 FF I & II; 2,000 EMT (their listings) | 50/cert (EMT→150, FF-I→100 waves ruled Oct 17) | **Gap #1** — content waves in flight (SME lane) |
| Push reminders / QOTD notifications | Yes (study reminders, QOTD push) | No push; QOTD + streak are pull-only | **Gap #2** — Web Push belongs to the webapp phase |
| Exam-date countdown / goal onboarding | Yes (countdown, set-your-date onboarding) | None; profile goals exist in the account model only | **Gap #3** — cheap on-device build (localStorage exam date → home countdown); proposed Round 3 |
| Custom quiz builder (length × subjects) | Yes (Exam Builder) | Fixed shapes (Sprint 25 / Sim 50 / Mini 10 / Drill 10) | **Gap #4** — feature build; webapp first |
| Missed-questions re-quiz | Yes (Missed Questions mode) | Misses review per run (read-only); stored misses lack options/answer index, so no faithful re-quiz | **Gap #5** — store question refs with misses, then build the mode |
| Score history trend | Charts over time | Last-3 average + per-domain aggregate; no trend chart | Gap #6 — light build |
| Weakest-subject drill | Yes | Yes (weakest-domain drill, 10 Q timed) | **Parity** |
| QOTD + streak | Yes | Yes (one global QOTD, streak, PLUS archive) | **Parity** |
| Offline | Yes | Yes (SW shell; hole fixed this round) | **Parity** |
| Native store apps / multi-device sync | Yes | PWA now; sync arrives with accounts; Play TWA planned | Roadmap (already Eric's plan) |
| Pass guarantee | Yes (their terms) | None — **parked by Eric's ruling**; refund-if-never-accessed instead | Deliberate difference, not a gap to chase |
| Citation on every rationale (CODE CHECK) | Explanations, no code-section citations | **Yes — every question, with why each distractor fails** | **We win** |
| Spot the Violation | No equivalent | Yes — signature format | **We win** |
| Code calculators | No | Yes (occupant load, extinguisher, sprinkler) | **We win** |
| Published readiness standard | Subject insights; criteria opaque | **Desk Check standard printed in plain language** ("pace, not a promise") | **We win** |
| Pricing model | Subscription only ($15.99/mo) | One-time packets + optional term PLUS; break-even line printed | **We win** |
| Try before any account | Limited free tier | Full playable diagnostic, weakest domain named, no account | **We win** |

## Go-live change list — the app on thepreventiondesk.com

1. **Deploy the BAKED app** (`tmp-build/views/app/` after a pipeline build, or the views ZIP) — never the source app ZIP: only the bake stamps the SW cache name (`pd-YYYYMMDD-app`), injects the analytics tag, and stamps `aria-current`. (Finding 12.)
2. **Mount path:** serve the app under `thepreventiondesk.com/app/` so its service-worker scope stays separate from the site root SW and the webapp. Manifest `scope:"./"` + relative `start_url` and the relative `sw.js` registration are already path-safe — no code change needed for this mount.
3. **Absolute OG URLs:** every app page carries relative `og:image` (`og-image.png`). At the sitting, rewrite to `https://thepreventiondesk.com/app/og-image.png` (one sed across the 8 pages, or bake-time injection alongside analytics).
4. **Analytics activation:** set `PD_ANALYTICS_CODE` in `files/app/analytics.js` (GoatCounter code) and rebuild — the loader is dormant until then by design.
5. **iOS icon:** add `<link rel="apple-touch-icon" href="icon-192.png">` to all 8 pages (or inject at bake with the analytics tag) so Add-to-Home-Screen uses the proper icon instead of a screenshot.
6. **HTTPS** on the domain (hosting step) — service workers and install prompts require it.
7. **Post-deploy device check (part of the live readiness pass):** real Android + iPhone — install prompt/Add to Home Screen, launch from the icon, open offline, QOTD renders, diagnostic completes offline, SW update lands on the next day's bake.
8. **Play TWA (post-domain, already planned):** the manifest now satisfies the icon requirements (192 + 512 + maskable) — no further icon work needed for the TWA wrap.

## Artifact refresh note (for the Coordinator — do NOT use the old single-file build)

The hosted artifact (slug `prevention-desk-app`) predates Oct 15 and must be rebuilt from the CURRENT app. Inputs = the baked app copy at `~/workspace/tmp-build/views/app/` **after the Coordinator's integration build** (which applies this round's source fixes + the proof round's Desk Check edits). Concretely, the current app is these files:

- **Pages (8):** index.html, pricing.html, demo.html, library.html, profile.html, pitch.html, tests.html, qotd-archive.html
- **Scripts:** data.js, bank.js, diagdata.js, app.js, qotd-pool.js, checks.js (tests page only), analytics.js
- **Styles:** styles.css
- **PWA:** manifest.webmanifest, sw.js (use the BAKED copy — its cache name is date-stamped)
- **Images:** favicon.png, logo-mark.png, og-image.png, icon-192.png, icon-512.png, icon-maskable-512.png

Exclude from the artifact build: `tests/` (Node runner), `package.json`, `README.md` (dev files that ride along in the folder/ZIP). If the artifact stays single-file, inline in dependency order: styles.css → data.js → bank.js → diagdata.js → qotd-pool.js → app.js, with the baked HTML's analytics tag and aria-current stamps preserved.
