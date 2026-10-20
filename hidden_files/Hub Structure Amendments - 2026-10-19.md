# Hub Structure Amendments — 2026-10-19

Eric's directives, given Oct 19, 2026 (~5:41 PM PDT) while walking the live gated build:
1. "The profession should be under candidate."
2. "My library needs to be in my career."
3. "Resume builder. Application support."
4. "Cadet (Probie)" — his phrasing in the same message. **Recorded verbatim.** Standing ruling holds: the tab stays "Cadet"; Probie survives as the hub's teaching line. The tab is NOT renamed in this pass; the phrasing is surfaced to the Coordinator for Eric.

These are OWNER AMENDMENTS. They supersede the Cadet/Header digestion where they conflict (that digestion kept My Library as its own tab and The Profession as a peer tab; Eric has now ruled otherwise by direct statement). Eric-gate quarantine absolute throughout.

## Part 1 — Digestion + the nav-consequence call

### A) The Profession nests under Cadet — audience audit (evidence)

Every destination under /profession was censused (webapp routes + static pages):

- /profession hub → doors to: Set Yourself Up for Success, the Mental Health Corner card, the Division Start Here free shelf, a Requests card, a "Need an ear?" card.
- /profession/success + its five rooms: hiring-road, resume, interviews, inspector-career, watch-outs — all candidate-facing career-ENTRY material (getting hired, the packet, the oral board, entering the inspector track, candidacy risks).
- The Corner card is the exception class: the Corner is structurally independent (own doors in every footer, commerce-free served-page standard, ChromeNav stand-down) and never depended on the Profession tab for its audience.
- Static profession.html additionally carries an "Officers & Departments" SIGNPOST card — a door OUT to departments.html, not department content. Departments/training officers are served by their own surfaces (/departments, /officers, department doors on the homepages); /profession carries no department purchasing or roster content.

**Conclusion: no audience is orphaned by nesting.** Every Profession destination serves the candidate; the one non-candidate door on the hub points away to the departments' own surface, which keeps its own doors.

### The nav-consequence decision (RECORDED)

- **Webapp tab bar: the "🧭 The Profession" tab AND the "📚 My Library" tab are REMOVED.** Result: 🎓 Cadet · 🛒 Products · 🧪 Training Lab · ❓ The Daily Size-Up · 👤 My Career.
- **Static tab bar: the "🧭 The Profession" tab is REMOVED** (static carries no My Library tab today). Result: 🎓 Cadet · 🛒 Products · ❓ The Daily Size-Up · 📱 Get the App · 👤 My Career.
- **App: the "Library" link is removed from the top Primary nav and the bottom nav.** The app carries no Profession nav tab (only a card inside the index's success section and a section inside library.html) — no (A) nav change on the app; the app's Cadet door leads to the webapp hub, which now carries the Profession section.
- The /profession and /library ROUTES themselves are untouched — they become rooms behind the hubs, exactly the Doors-Not-Scrolls pattern.

### Tap-parity accounting (Placement Doctrine: nothing becomes more taps away)

Baseline = the pre-amendment build (minimum taps from any ordinary page):

| Destination | Before | After | Parity |
|---|---|---|---|
| /profession (webapp) | 1 (tab) | 1 (estate footer door, every non-Corner page) · 1 (homepage door) · 2 (Cadet tab → hub door) | HELD at 1 |
| /library (webapp) | 1 (tab) | 1 (estate footer "My Library" door) · 1 (My Career is the state-aware header control / tab → hub section door on the same page) | HELD at 1 |
| profession.html (static) | 1 (tab) | 1 (footer door — ADDED to the static footer door row by this pass) · 2 (Cadet tab → hub section door) | HELD at 1 |
| library.html (app) | 1 (top nav / bottom nav) | 1 (app footer "Members, Glossary & FAQ" door, every page) · 2 (My Career → section door) | HELD at 1 |

The Cadet → Profession path (2 taps) sits inside the standing flagship standard (a named door within two taps). Corner pages are unchanged before and after (their chrome stands down by design; the Corner's own doors are untouched).

### B) My Career hub — real vs honestly doored (the determination)

Governing designs: `hidden_files/Profile Enrichment Exploration - 2026-10-18.md` (E4 resume vault · E5(c) structured self-check · E7(a) application tracker).

**REAL in this pass (built):**
- The hub structure ×3 surfaces: a top door index + named sections on My Career — 📚 My Library (name preserved, placement folded in) · 📄 Resume Builder · 🎤 Application Support · 👤 My Record · 📊 My Study · 🗓️ Dates & data.
- The My Library fold itself: the section carries the existing licensed-to-you shelf and doors to the full /library room.
- Doors from the new sections to the EXISTING, live guidance pages (Resume & the Application Packet · Interviews — the Oral Board · The Road In) on all three surfaces.

**HONESTLY DOORED (in-preparation labels, never fake functionality):**
- The Resume Builder TOOL (E5(c) structured self-check): the design is adopted and the build is content-first — the rubric ships only through Eric's SME material pass. The rubric is drafted in this pass as an Eric pass batch (`hidden_files/Resume Self-Check Rubric - Eric Pass Batch - 2026-10-19.md`, DRAFT, prints nowhere). The section is labeled "In preparation"; no form, no fake checker.
- The Resume Vault (E4): Wave P3 — the business's first file-ingestion surface (storage, MIME/size discipline, deletion proof). Not built; named inside the Resume Builder section as arriving, never simulated.
- The Application Tracker (E7(a)): Wave P2 professional-record build (private career log joining export/deletion). Not built; the Application Support section labels it "In preparation" and doors to the live process guidance instead. No fake tracker UI.

### C) "Cadet (Probie)"

Recorded above, verbatim. Tab NOT renamed; the hub's probie teaching line is untouched.

### Observed flag (NOT this pass's scope — routed to the Coordinator)

Eric's own 5:41 PM screenshots of the gated /profile page at phone width show the Desk Marks strip rendering with OVERLAPPING text (mark names/descriptions colliding). This looks like a real mobile layout defect on the live gated build in the DeskMarks strip. Flagged here for QA/Coordinator disposition; this pass does not touch DeskMarks rendering.

## Part 2 — Build, batteries, recheck (COMPLETE — READY-TO-DEPLOY)

### Per-surface verdicts

**Webapp — SHIPPED (commit `4520804`).** ChromeNav TABS = Cadet · Products · Training Lab · Daily Size-Up · My Career (Profession + My Library tabs removed; dated note in the header comment). Cadet hub: Road In + SYS doors moved out of the rooms grid into a new section "The Profession — the career around the certs" with 7 doors (/profession, /profession/success, hiring-road, resume, interviews, inspector-career, watch-outs); chooser untouched; zero buy doors; no Corner door; safeguarding line + teen bridge + "Nothing is sold" card intact. /profile restructured to a hub: door index (6 chips) → My Library section (name preserved, card copy byte-identical apart from the chip text) → Resume Builder + Application Support cards ("In preparation") → VoucherCard → My Study → My Record → Dates & data → AskTheDesk/PLUS/delete unchanged; visitor view gained the career-support card. `npm run build` PASSED (typecheck included).

**Static — SHIPPED (commits `da9b994` + sweep `419aab4` + cure `9c12b27`).** cadet.html mirrors the webapp hub change (7 doors to the flat room files). profile.html: doorindex (5 chips), ids on My Library / My Record / My Dates, Resume Builder + Application Support cards ("In preparation", live doors only). Estate sweep: the Profession tab removed from all baked pages + the Profession footer door inserted on non-Corner pages; generators cured (gen_certs.py, buy_gen.py, build_pack.py TABS/footer; committed tooling copies in sync). Independent recheck caught one survivor — profession.html's own tab carried `aria-current="page"`, a string variant the sweep missed — cured in `9c12b27`; tabs-nav census now ZERO estate-wide.

**App — SHIPPED (commits `ac5a037` + sweep hunks in `419aab4` + `60b24fe`).** Library entries removed from the top Primary nav and bottom nav on all 16 tracked pages; the footer door "Members, Glossary & FAQ" → library.html preserved everywhere (tap parity). profile.html: door index (4 chips), id="my-library" on the existing My Library section (name preserved), id="my-dates", Resume Builder + Application Support cards ("In preparation", doors to the webapp guidance routes). gen_qotd.py's nav template cured (it had been regenerating the Library nav into qotd-archive.html). App tests 142/142.

### Batteries

- Webapp production build: PASS.
- App tests: **142/142 PASS**.
- Profile-library audit: **90 passed, 0 failed** (one initial boot crash = transient port contention; clean re-run).
- Site QA (qa.py, 67 pages): the ONLY problems are the **5 pre-existing buy.html #item-\* anchor flags** — identical to the pre-pass known set (attributed to the IA lane's `a440c2f`); this pass introduced none and its transforms touch no item ids. Reconciliation rides the consolidated redeploy, as already queued.
- Full pipeline (build_all.py regeneration) NOT run by this pass: sibling lanes hold the tree (sequencing law — no concurrent builds). The redeploy's pipeline run closes the one remaining lag (below).

### Independent recheck (separate agent; exact-string checks; HEAD + working tree)

- Door census: **CONFIRMED** — all 7 Cadet doors ×2 surfaces resolve; My Career chips→ids 6/6 webapp, 5/5 static, 4/4 app; Resume/Application doors resolve ×3.
- Tap parity vs the Part 1 baseline: **CONFIRMED** — no destination's minimum rose (/profession 1→1 webapp footer + static footer/breadcrumb · /library 1→1 webapp footer · library.html 1→1 app footer).
- Honest-state: **CONFIRMED** — no form/input/button/file-upload in any new section ×3; one "In preparation" label per section; the Vault and Tracker are described only as arriving.
- Fences: **CONFIRMED** — Cadet hub bodies: 0 commerce hrefs, 0 Corner hrefs ×2; safeguarding line, probie line, "Nothing is sold" card intact; tab still "Cadet" ("Cadet (Probie)" appears nowhere — recorded, not renamed).
- No-collateral: **CONFIRMED-WITH-NOTES** — the 5 commits' 72 files are all in scope; Codie Harrington review block byte-identical (md5 window match at every state). Note: `60b24fe`'s message mentions profession.html but the commit contains only watch-me-first.html (profession.html's fold was already in `419aab4`) — message inaccuracy, content correct.
- Hub coherence: **WITH-NOTES** — (a) the profession.html aria-current tab survivor (CURED, `9c12b27`); (b) body scroll order: the door-INDEX order is the ruled order ×3 and the webapp body order is strict, but on static the My Record card precedes My Library in the DOM, and on the app the new sections follow the (pre-existing, internally-shelved) My Library section — the Doors-Not-Scrolls standard (named doors + top index) is met on all three; strict body-order on the two mirror surfaces is available as a follow-up if the Coordinator wants it.

### Corrections + residues carried forward

1. **Corner wording corrected:** the pre-existing Profession door on the static Corner pages is a BREADCRUMB at the top of `<main>` (from Oct 17 commit `c476f84`), not a footer door. This pass touched NO Corner file on any surface (recheck-verified across all pass commits).
2. **Bake-lag (closes at the consolidated redeploy):** 10 generator-produced static pages (cfi, emt, ff1, ff2, fi1, fi2, kit-ff1, kit-fi2, qotd, qotd-archive) still carry the old tab in their HEAD blobs; their working trees and generators are cured — the redeploy's pipeline run regenerates + commits them.
3. **Untracked gold app pages** (casebook, clear-path, fix-the-work, mark-stem, right-hospital) were cured in the working tree only; the fold rides their owning lane's commit.
4. **Pre-existing drift noted, untouched:** tmp-build/gen_qotd.py carries the logo lane's newer mark while the build-tooling copy carries the old — the logo lane's in-flight state ahead of Eric's pick; neither copy was synced by this pass.
5. **DeskMarks overlap flag** (Part 1) stands for QA/Coordinator disposition — outside this pass.

### Commits

`4520804` webapp · `da9b994` static content · `ac5a037` app · `419aab4` coordinator sweep (static tabs/footer, app hunks, generator sync, this record + rubric batch) · `60b24fe` watch-me-first cure · `9c12b27` profession.html aria-current cure · (this Part 2 completion).

**Verdict: READY-TO-DEPLOY.** No deploy performed — the pass rides the consolidated redeploy behind the gate.

