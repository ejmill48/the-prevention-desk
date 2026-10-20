# S5 — Section Report — Surfaces & Words — Full Re-Run Program — 2026-10-19

**Owning team:** Design Manager + Customer & Community Manager
**Fresh-eyes reviewer (charter):** QA Manager — Consumer Panel convening seat (countersignature line at foot; not the builders of this census)
**Scope fence honored:** words and rulings only. Palette/layout/homepage structure (Visual + Homepage Redesign lane) NOT graded, NOT duplicated. **Read-only on all surfaces** — every fix below routes via the fix queue, fix state **found**, so the Redesign lane does not collide.
**Estate censused (census, not sample):** `files/site` 59 HTML pages (+12 shared JS) · `files/app` 10 HTML pages (+12 JS) · `webapp` 177 source files (app + components + lib; node_modules/.next excluded).

---

## Censuses (counts)

### 1. Station vocabulary law (Eric, Oct 19 7:57 AM)
| Item | Site | App | Webapp | Verdict |
|---|---|---|---|---|
| Ruled Station line, verbatim, under H1 (`This is the Station — the Desk's home page. Every run rolls out from here, and every page brings you back.`) | 1 (index) | 1 (index) | 1 (home, `&apos;`-encoded) | PASS — exactly once per homepage |
| `Back to the Station` | 61 = 59 header `title=` attrs + 404 button + offline button | 0 | 3 = layout title + not-found button + error button | PASS — app 0 is by design (F-7: app bottom-nav flavor fenced in Station Voice §5) |
| `Back to the home page` (button label) | 0 | 0 | 0 | PASS |
| `title="Home"` in static chrome | 0 | — | — | PASS |
| Desk = service/member area; no `Back to the Desk` home-return collision | 0 collisions | 0 | 0 | PASS |

### 2. Station Voice placements (vs `files/Station Voice - Microcopy Design - 2026-10-19.md`: 16 changed / 40 deliberately plain)
| String | Expected | Found | Verdict |
|---|---|---|---|
| `Hold on —` (W-1a ×7 content doors + W-1b ×2 run doors) | 9 | **9** (calculators, lab, lab/[activity], library, qotd/archive, hazmat practicals, hazmat erg-drill ×7; practice system + sim ×2) | PASS |
| Dispatched line, full (`Hold on — you are being dispatched. Checking your access; your run opens next.`) | 2, run doors ONLY | **2** — `practice/[cert]/system`, `practice/[cert]/sim`, nowhere else on any surface | PASS — fence intact |
| `Stand by —` (W-3…W-7 + library fallback) | 6 | **6** (library/page, LibraryClient, profile ×2, MemberDates, QotdSection) | PASS |
| Bare unprefixed `Checking your access…` | 0 | **0** | PASS |
| Errors stay plain | — | No dispatch flavor on any error/offline/tutor-unavailable string censused; static 404 head and offline head unchanged | PASS |

### 3. "House" census (Station law: building-frame "house" survives ONLY in "What's in the House")
- Total `house` tokens: site 24 · app 20 · webapp 15 = **59**, all classified:
  - Adopted section name `What's in the House`: **3** (site index H2 · app index H2 · webapp home H2) — the only building-frame uses.
  - All remaining 56 = question-bank content (house-fire stems/rationales, "house the brain" anatomy), one Lab activity title (`Radio Reports — The Ranch House`, a scenario, not the building frame), and internal code comments (`house pattern/model/rules` in JS/TS comments — not visitor copy).
- **Non-adopted building-frame "house" on visitor surfaces: 0.** PASS.

### 4. Ten adopted renames (`files/Naming Pass - Titles and Tabs - 2026-10-19.md`)
New names present: Daily Size-Up 114/18/32 (site/app/webapp) · The 8-Week Tour 2/0/0 (site study-plan title+H1 form; app has no study-plan page, webapp has no study-plan route — see F5) · Run the Numbers 1/0/1 (site + webapp calculator H1s; app has no calculators page) · The Second Look — present all surfaces as `your Second Look` card/export labels (site cert cards + profile · app profile · webapp cert cards ×4 + DataExport) · The Riding List 1/0/1 · `The Desk List — join the watch` 1/0/0 (site members H1, its ruled home) · First-Due Samples 60/0/0 (site doors/nav; webapp door exception = F4) · What's in the House 1/1/1 · The PLUS Bay — app 3 (library H2, archive, profile); site profile carries `PLUS Bay` chip (see F5) · The Code Watch 70/1/0 (webapp exception = F3).
Old strings on **visitor** surfaces:
- `Question of the Day` as a label: **0** (11 residual hits, all code comments / API route / internal JS — F7).
- `Miss Deck` as a label: **0** (8 residual hits, all code comments / internal store names / export internals — F7).
- `What members get`: **0** everywhere. `8-Week (FI-II) Study Plan` as a standalone title: **0** (survives only after the dash in the ruled title form).
- `Prevention Updates`: 3 hits, all inside the ruled title form `The Code Watch — Prevention Updates` (site updates.html title/og/H1) — allowed per N-10. PASS.
- `Free Sample Pack`: 20 site + 1 webapp — the 20 are pack-document titles/H1s, which N-7 expressly keeps; the 1 webapp cert-page card is a door label = F4.
- `How Crew Seats Are Assigned`: 2 site + 1 webapp, as the factual page title N-5 expressly keeps (section name is The Riding List). PASS.
- `PLUS shelf`: 1 hit, a JS code comment in app `vault.js` — not visitor copy (F7).

### 5. GOLD-8 Guardian paragraph
- `Credit where it is due` paragraph: exactly **1 per surface** — site `emt.html` · app `demo.html` · webapp `components/GuardianWelcomeNote.tsx` (renders for the EMT desk only).
- Paragraph order inside the note, identical on all 3 surfaces: closing announcement (pre/post-Oct 31 variants) → **Credit where it is due** → **GOLD-8 "And if you paid ahead" paragraph** → "The honest part" (no affiliation / nothing migrates) → free-restart paragraph → facts-checked footer line.
- **GOLD-8 paragraph present exactly once per surface, positioned immediately after "Credit where it is due": PASS.**

### 6. Funnel + trust law in copy
- Banned-language census (case-insensitive, all surfaces): `guaranteed pass` 0 as a claim — the only `guarantee…pass` matches (66 site / 14 app / 5 webapp) are the negated footer disclaimer `no guaranteed-pass promises` and tutor guardrails; `pass guarantee` 0 · `act now` 0 · `limited time` 0 · `only N left` 0 · `don't miss` 0 · `expires soon` 0 · `100% pass` 0. `hurry` 9 hits = all inside one EMT question stem (a driver "waving at you to hurry"), not marketing. `countdown` hits = the adopted Countdown Plan study feature name in code/labels, not a sales timer. **No fake urgency, no countdown selling, no guaranteed-pass language: PASS.**
- Savings decimals: printed save-values across the estate are exactly **30.5% (×10) · 39.9% (×9) · 40.8% (×10) · 47.4% (×12)** plus the 10% PLUS10 member pricing (×6). No rogue savings percentage exists. Decimal-exact set: PASS (webapp renders only 47.4% in cert-page copy — F5 note; price substance is S1's lane).
- EMT break-even line: the ruled sentence (`…The EMT Guide is $59 once — it breaks even in about 3.7 months, and it's yours permanently…`, inside the identical "subscription math" paragraph) present site ×2 (index, emt) · app ×1 (pricing) · webapp ×2 (home, EMT cert). PASS.
- Refund law in plain words: present at buy decisions on all surfaces (`full refund within 14 days if never accessed` family) — wording variants graded F6.
- Funnel direction (member → PLUS → buy more) in copy reads directing, never pressuring, wherever censused. PASS.

### 7. Mental Health Corner charter
- Help Now numbers, exact, on every Help Now surface (site `help-now.html` · app `help-now.html` · webapp `…/wellbeing/help-now` · site `mh-resources.html` · webapp `…/wellbeing/resources`): **988 ✓ · HOME→741741 ✓ · Veterans 988-then-1 / text 838255 ✓ · Fire/EMS 1-888-731-FIRE ✓ · Safe Call Now (206) 459-3020 ✓ · SAMHSA 1-800-662-HELP ✓ — 6/6 on 5/5 surfaces, zero deviations.**
- Corner overview pages (site `wellbeing.html`, webapp wellbeing) print 988 / HOME→741741 / Veterans in full and door to the full Help Now page — consistent with the approved copy structure.
- Copy commerce: **0** on all Corner pages (copy expressly: "nothing sold here and nothing asked of you").
- Chrome commerce: webapp Corner stands commerce chrome down (Quiet Mode layout) ✓ · app Help Now carries no commerce ✓ · **static site Corner pages carry the full commerce chrome = F2.**
- No Station Voice flavor on any Corner/Help Now string. PASS on copy + numbers.

### 8. Identity law
- `Eric Miller` customer-facing: **0 / 0 / 0** (site/app/webapp). PASS.
- Marysville home address (`5431 95th Pl NE` in any form): **0 on every visitor surface.** PASS (would have been S1).
- Hero lede = professionals frame on all 3 homepages ("built by fire-service professionals — NFPA and ICC certified fire inspectors and instructors with 18+ years…"). PASS.
- Footer email `HereToHelp@thepreventiondesk.com`: site **59/59** pages · app **10/10** pages · webapp footer ✓.
- Footer PO Box 12333, Everett, WA: **0/59 site · 0/10 app · 0 webapp** — `12333` occurs nowhere on any visitor surface = **F1**.

### 9. Codie Harrington review — RECOMPUTED, not trusted from the record
- Placements found: **exactly 5** (site index · site fi1 · app index · webapp home · webapp cert/[slug]).
- Extraction per the amended control (span `An Exceptional Study Resource` → `passed her ICC Fire Inspector I exam` → tag-strip → entity-decode → **fold ’→'** → whitespace-collapse → trim), recomputed this run on each placement:
  - **All 5: md5 `f66da59339fce3b8f224a93332e7908c` · 1,473 chars · 221 words — identical.**
- `preview tester` attribution present exactly once per placement. **PASS — control reproduces.**

### 10. Edition Tab words
- Standing notice, verbatim (`2024-specific study material lands in the first post-launch wave — until then, this tab teaches the verified-identical core and names what's coming.`): present site `fi1.html` ✓ · app `demo.html` ✓ · webapp `EditionTab.tsx` (`EDITION_2024_NOTICE`) ✓.
- Delta Brief: present all 3 surfaces with the audited numbers (48/50 identical · 2 citation moves). PASS.
- Two-layer basis naming (governing authority + study text) in the desk heads/edition lines: e.g. `2021 IFC · 2021 IBC · IFSTA Fire Inspection and Code Enforcement, 9th edition` on both 2021 and 2024 lines, all surfaces. PASS.

---

## Findings (all fix state: **found** — read-only lane; fixes route via the fix queue)

| # | Sev | Finding |
|---|---|---|
| S5-F1 | **S2** | **Footer address missing estate-wide.** The ruled footer (PO Box 12333, Everett, WA + HereToHelp@thepreventiondesk.com) is only half-shipped: the email is on 59/59 site + 10/10 app footers, the PO Box line is on **0** — `12333` appears nowhere on site, app, or webapp. A ruled identity/contact element is absent from every footer. |
| S5-F2 | **S2** | **Static Corner pages keep commerce chrome.** Site `wellbeing.html`, `help-now.html`, and `mh-resources.html` render inside the full shared chrome — `Products` nav, the `🛒 Products` tab, and footer join/products links — against the Corner charter's zero-commerce rule for copy **and** chrome. The webapp Corner already complies (Quiet Mode stands the chrome down) and the app Help Now carries none, so the static site is the lone deviant surface. Copy and numbers on those pages are clean (see census §7). |
| S5-F3 | **S3** | **The Code Watch (N-10) has no webapp surface.** `Prevention Updates` was renamed on site (updates.html + estate-wide footer link, 70 hits) and mentioned in app (1), but the webapp has no updates/Code Watch route or label at all (0 hits) — the rename, and the page, exist on 2 of 3 surfaces. |
| S5-F4 | **S3** | **One un-renamed sample door in the webapp.** `webapp/app/cert/[slug]/page.tsx` titles its sample card `Free Sample Pack` (H3) — a section door, where N-7 rules the label `First-Due Samples`. (The 20 site occurrences are pack-document titles/H1s, which N-7 expressly keeps — not part of this finding.) |
| S5-F5 | **S4** | **Rename parity nits.** Site profile's PLUS chip reads `PLUS Bay` without the adopted `The`; Run the Numbers and The 8-Week Tour have no app/webapp counterpart surfaces to land on (no calculators page in app, no study-plan route in webapp); webapp cert-page savings copy prints only the 47.4% figure where static prints the full decimal set. Cosmetic/parity only — no wrong words anywhere. |
| S5-F6 | **S4** | **Refund wording is plain everywhere but not verbatim-uniform:** `if never accessed` (site/app) vs `if the product was never accessed` / `if a product was never…` (webapp layout, home FAQ, products). Substance identical; the ruled sentence is not one string across surfaces. |
| S5-F7 | **S4** | **Old names survive only off-stage.** `Question of the Day` ×11 and `Miss Deck` ×8 remain in code comments, an API route, internal store keys, and one `vault.js` comment (`PLUS shelf`). Visitor-surface census for both labels is 0. Recorded so a future grep doesn't false-alarm; no customer sees them. |

**S1 count: 0.** (The two S1-class checks — Marysville address anywhere public, any Help Now number deviation — both came back clean, estate-wide.)

## Totals
- Findings: **S1 0 · S2 2 · S3 2 · S4 3** — all fix state **found**.
- Clean censuses: Station line/returns, Station Voice 16-placement table, House law, GOLD-8 position + uniqueness, banned-language, savings decimals, break-even line, Help Now numbers, Eric Miller (0), Marysville address (0), Codie control (recomputed, exact), Edition notice + Delta Brief + two-layer naming.

Signed: **Design Manager + Customer & Community Manager** — S5 owning team, 2026-10-19.

Fresh-eyes countersignature (QA Manager — Consumer Panel convening seat): **COUNTERSIGNED WITH ONE PREMISE DISSENT (S5-F1) AND ONE ADJUDICATION (S5-F2)** — see appendix below. All other findings and censuses spot-verified stand as filed.

---

## Countersign Appendix — QA Manager, Consumer Panel convening seat — 2026-10-19

Independent re-runs (reviewer's own greps on the current tree, HEAD `19fdb55`):

### 1 · S5-F1 (S2) — census CONFIRMED; rule premise DISSENTED (printed unresolved per charter)
- **Absence census CONFIRMED:** `12333` = **0** hits in `files/site`, **0** in `files/app`, **0** in webapp source (`app`/`components`/`lib`); `PO Box` = **0** across all three. Email half CONFIRMED: `HereToHelp@thepreventiondesk.com` on **59/59** site pages and **10/10** app pages (reviewer's own count).
- **Premise dissent:** no record found makes the PO Box a ruled element of the *site/app/webapp page footers*. The Brand Playbook carries no PO Box footer spec (its only footer line is the tagline lockup). The Oct 16, 2026 ruling (MEMORY.md, launch rulings) and Brand Growth Roadmap rule 7 scope the PO Box to **marketing footers**: "public contact is the email only, marketing footers use PO Box 12333, Everett, WA." The Launch Sitting Checklist scopes it expressly to the **email** footer (CAN-SPAM). The Oct 19 Full-Team Sweep, SW-40, recorded the same estate state as a **non-finding**: "No postal address prints in any web/app footer (PO Box 12333 exists only in email footers, where CAN-SPAM requires it)… if a footer address is ever added, PO Box 12333 is the only permitted one."
- **Disposition recommended:** F1 stands as a *record* (the line is absent estate-wide) but its S2 grade rests on a footer rule the records do not support as written; the governing question — whether Eric wants a postal line in web footers at all — is a true fork for Eric, not a shipped-rule breach. Severity/grade dispute is printed here unresolved per the charter; the Program Coordinator carries it as noted, not as a confirmed S2.

### 2 · S5-F2 (S2) — ADJUDICATION: **REFUTED-WITH-EVIDENCE** (no chrome fix dispatches on this finding)
What a visitor actually receives on the three static Corner pages, verified by this reviewer in (a) current sources, (b) the baked views (`visitor`/`member`/`plus` tiers, finder bake tree), and (c) the suppression mechanism:
- **Footer join/products links — absent at source.** `Join the Desk List` = **0** in `wellbeing.html`, `help-now.html`, `mh-resources.html` (normal pages carry it ×2); the Corner footers carry only Contact · Privacy/Terms & Refunds · Glossary · The Code Watch · Inspector Careers · the HereToHelp@ mailto · the Corner/Help Now doors. The S5 source read on the footer is stale — that element was removed at source by the Oct 19 sweep fix pass (§6, commit `363fe41`) and finder-verified on the rendered bake (recheck item 6, CONFIRMED).
- **Header `Products` nav + `🛒 Products` tab + certbar — present in HTML bytes, stood down in what renders.** Mechanism is **CSS, not JS**: all three pages ship `<body class="quiet">` and link the shared `styles.css`, whose quiet block (`files/site/styles.css` lines 563–582) sets `display:none` on `body.quiet > nav.tabs`, `body.quiet > nav.certbar`, `body.quiet header nav`, `body.quiet footer a[href="profile.html"]`, and `body.quiet .pd-bottomnav`. Verified present in the baked `styles.css` of all three tiers and the quiet class present in all nine baked Corner files (3 pages × 3 tiers); baked `Join the Desk List` = 0 in all nine. `display:none` needs **no JavaScript** (works JS-off, and removes the elements from the accessibility tree); the only JS-injected chrome (bottom nav, via the shared `bottomnav.js` appended at bake) is covered by the same CSS rule.
- **Note (recorded, does not change the verdict):** the static stand-down is CSS-level, not render-code removal — the nav/tab HTML bytes ship inside the page and would render only if `styles.css` failed to load (a same-origin static file shipped in the same bake). The stricter render-code standard was applied to the *webapp* Corner (AuthNav `JoinCta` returns `null` on Corner routes, finder-verified). If the Program wants byte-level removal on static too, that is a new, separately-scoped cure — it is not what F2 as filed claims, and F2 does not justify dispatching it as an S2 breach.

### 3 · Spot-verifications
- **S5-F3 CONFIRMED (reviewer's own grep):** `Code Watch` = **0** and `Prevention Updates` = **0** across webapp `app`/`components`/`lib` — no webapp Code Watch surface exists.
- **S5-F4 CONFIRMED:** `webapp/app/cert/[slug]/page.tsx:273` — `<h3>Free Sample Pack</h3>`; no `First-Due` string in that file.
- **Passing census spot-check (reviewer's choice — dispatched-line fence): CONFIRMED.** The full dispatched line ("you are being dispatched. Checking your access…") occurs in exactly **2** files estate-wide — `webapp/app/practice/[cert]/sim/page.tsx` and `webapp/app/practice/[cert]/system/page.tsx` (the two run doors) — and **0** in site and app. (Incidentally re-confirmed: the ruled Station line appears exactly once in each of site/app/webapp homepages.)

**Countersign verdict:** S5 is countersigned. Findings S5-F3, S5-F4, S5-F5, S5-F6, S5-F7 stand as filed. S5-F2 is **refuted-with-evidence** by the adjudication above — no chrome fix dispatches on it. S5-F1's census is confirmed; its ruled-footer premise and S2 grade are **dissented, printed unresolved** above for the Program Coordinator / Eric fork.

Signed: **QA Manager — Consumer Panel convening seat (fresh-eyes reviewer; built none of this census), 2026-10-19.**

---

## Countersign Addendum — Re-Dispatch Lane Concurrence + Vocabulary Stamp Check — QA Manager, Consumer Panel convening seat — 2026-10-19

The re-dispatched countersign lane (the first lane's append landed as the appendix above, commit `dfe1d70`, while this lane worked) independently re-ran every named task and **concurs with the appendix on all verdicts**: S5-F1 census CONFIRMED (my counts: email 59/59 site, 10/10 app, `12333` = 0 across site/app/webapp source) with the premise dissent as printed; S5-F2 **REFUTED-WITH-EVIDENCE** — I verified the same mechanism in the baked views (`visitor`/`member`/`plus`): `<body class="quiet">` on all three Corner pages, the full quiet block incl. the footer rule present in each tier's baked `styles.css`, Corner source footers carrying no join/products link, and the bake-injected `bottomnav.js` Products bar covered by `body.quiet .pd-bottomnav {display:none}`. The appendix's render-code note stands as the governing caveat: suppression is CSS-level — the commerce bytes remain in the delivered HTML and would render only if the same-origin `styles.css` failed to load. S5-F3 CONFIRMED (my grep: `Code Watch` 0 and `Prevention Updates` 0 in webapp source; site 70, app 1). S5-F4 CONFIRMED (`webapp/app/cert/[slug]/page.tsx` — `<h3>Free Sample Pack</h3>`). Passing controls: dispatched line exactly 2 estate-wide (sim + system run doors) AND, additionally, the Codie control recomputed on the site-index placement under the amended extraction — **md5 `f66da59339fce3b8f224a93332e7908c` · 1,473 chars · 221 words**, exact match.

### Vocabulary Stamp Check (Eric, Oct 19, 2026, 8:16 AM PDT — "FIRE STATION")

- **(a) Building-frame "house" outside the adopted section name: CLEAN.** My census of visitor surfaces (site + app HTML, webapp TSX) classifies every "house" token: the adopted `What's in the House` (×3 homepages), question-bank/flashcard content (house fire, warehouse, boarding houses, "houses tenants"), and the Lab scenario title `Radio Reports — The Ranch House`. Non-adopted building-frame "house" naming the home base: **0**.
- **(b) Full building name presence: NOTED — `Fire Station` occurs 0× on every visitor surface; no ruled copy violates the stamp.** Every home-base naming on the estate is a ruled short form the stamp itself preserves: the Station line verbatim (×3 homepages — `files/site/index.html`, `files/app/index.html`, `webapp/app/page.tsx`) and `Back to the Station` (header `title=` attrs estate-wide, `webapp/app/layout.tsx`, 404/offline buttons). No surface currently describes the home base in prose at a length where the full name is ruled to appear. If Eric wants the full name `Fire Station` present in copy (e.g., a homepage or About setting line), that is a new placement for the Redesign lane / fix queue — a stamp-check finding of absence, not a defect in any ruled string. Locations censused: site index + about, app index, webapp home + layout.

**Stamp verdict: (a) CLEAN · (b) full name absent estate-wide (0×), ruled short forms stand as ruled — absence noted for the Coordinator, no S-grade assigned by this lane.**

---

## Fix Record — Fix Pass S5 (confirmed word items only) — 2026-10-19

Scope honored: F1 (Eric fork) untouched · F2 (refuted) untouched · F3 (webapp route build) NOT in this pass · F7 no fix. All commits scoped per file, staged by explicit path.

- **S5-F4 (S3) — FIXED, awaiting fresh-eyes recheck.** `webapp/app/cert/[slug]/page.tsx` sample door card `<h3>Free Sample Pack</h3>` → `<h3>First-Due Samples</h3>` (commit 33c49b7). Census: `Free Sample Pack` = 0 in webapp (all surfaces); the 20 site pack-document titles/H1s expressly kept by N-7 untouched.
- **S5-F5 chip nit (S4) — FIXED, awaiting fresh-eyes recheck.** The literal chip `<span class="status">PLUS Bay</span>` sits in `files/app/profile.html` (commits d486742) → `The PLUS Bay`; the site profile's matching label `<h4>⭐ PLUS Bay — unlocked</h4>` in `files/site/profile.html` (553edc2) → `⭐ The PLUS Bay — unlocked`. Source note: no generator carries either string (verified by estate grep) — the two HTML files ARE the sources; no baked profile copies exist in-tree, and no isolated rebake was run (full pipeline only), so source = the shipped surface here. Census: old chip/heading forms = 0 on visitor surfaces. F5's other components (counterpart surfaces, savings parity) NOT touched, per pass scope.
- **S5-F6 (S4) — FIXED, awaiting fresh-eyes recheck.** Canonical core adopted: `full refund within 14 days if never accessed` — the site/app baseline form S5 graded against (stated verbatim in Brand Playbook; the Refund Ops Runbook contains no general verbatim customer sentence — its only verbatim refund sentence is the packet-specific voucher carve-out, kept untouched). Aligned, character-for-character in the core clause: webapp `app/layout.tsx` (50560ab), `app/page.tsx` home FAQ (6aed916), `app/products/page.tsx` (c3fa271), `app/one-pager/page.tsx` (b24f3e5), and the deviant site counterparts `files/site/index.html` FAQ (1892307), `files/site/one-pager.html` (7bd7643), `files/site/products.html` ×2 clauses (3d2e760). Census: deviant general forms (`if the product was never accessed` / `if a product was never accessed` / `if a packet was/is never accessed`) = 0 estate-wide on visitor surfaces. Remaining non-core 14-day clauses, by design: voucher carve-out `if the packet was never accessed` ×3 (runbook verbatim) and crew-seat `if a seat was never accessed` ×1 (subject-specific sentence, not the general sentence). Legal long-form policy paragraphs unchanged (full terms, not the short sentence).

State: **fixed — awaiting fresh-eyes recheck** (all three items).

---

## Fresh-Eyes Recheck — Fix Pass S5 — QA Manager, finder-recheck lane — 2026-10-19

Rechecker's own greps at HEAD `c26942e` (fix record `3a2b1cf`); neither built S5 nor ran its fix pass.

- **S5-F4 — FIXED-CONFIRMED.** `Free Sample Pack` in webapp source (`app`/`components`/`lib`) = **0**. `webapp/app/cert/[slug]/page.tsx:273` reads `<h3>First-Due Samples</h3>`. N-7 fence held: site `Free Sample Pack` = **20** occurrences across the 7 pack files (sample-pack ×2 · fi1/fi2/cfi/ff1/ff2/emt-pack ×3 each), unchanged — no fix commit touched them.
- **S5-F5 (chip) — FIXED-CONFIRMED.** `The PLUS Bay` in the two profile files = **3** occurrences total (`files/site/profile.html` ×1 — `⭐ The PLUS Bay — unlocked` heading · `files/app/profile.html` ×2 — the `<span class="status">The PLUS Bay</span>` chip + the unlock sentence on the same card). Old forms on visitor surfaces (site/app/webapp): `>PLUS Bay<` = **0** · `⭐ PLUS Bay` = **0**.
- **S5-F6 — FIXED-WITH-NOTES.** Deviant general forms on visitor surfaces = **0** (`if the product was…` / `if a product was…` / `if a packet was/is…` — pattern grep across site/app/webapp = 0). The 8 aligned clauses across the claimed 7 files were verified in the fix diffs and at HEAD: every one now ends `if never accessed` with no deviant subject. Kept sentences intact: crew-seat `full refund within 14 days if a seat was never accessed` ×1 (`files/app/departments.html`); voucher carve-out clauses ×3 carriers (`files/site/buy.html`, `webapp/lib/products.ts`, `webapp/components/VoucherCard.tsx` — opening clause + `a full refund within 14 days if the packet was never accessed` tail, ×1 each per carrier). **Notes (wording-exactness, substance cured):** (1) the literal quoted core `full refund within 14 days if never accessed` (whitespace-normalized, case-insensitive) appears 6× in the claimed 7 files — 3 of the 8 aligned clauses retain an `of purchase` infix (`webapp/app/one-pager/page.tsx`, `files/site/one-pager.html`, `files/site/products.html` clause 2), and the family total in those 7 files is 9 including site index's pre-existing second exact clause; uniformity therefore holds at the deviant-subject/clause level, not as one character-identical full string. (2) Against `files/Refund Ops Runbook.md`, the full voucher blockquote is verbatim (normalized) in buy.html and products.ts only; VoucherCard's paragraph is a pre-existing abridged variant — its two carve-out clauses are verbatim, the surrounding wording is shortened; untouched by this pass. (3) A literal estate grep beyond visitor surfaces finds the deviant form ×1 in an internal planning doc (`files/Proof Plan - Why They Buy - 2026-10-17.md:223`, prose describing the terms) — non-visitor, outside the cure's scope as filed.

**Recheck totals: FIXED-CONFIRMED 2 · NOT-FIXED 0 · FIXED-WITH-NOTES 1.**

Signed: **QA Manager — finder-recheck lane (fresh eyes; built none of S5, ran none of its fix pass), 2026-10-19.**
