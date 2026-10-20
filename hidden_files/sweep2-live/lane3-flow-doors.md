# Sweep #2 — Lane 3: Flow & Doors (Customer & Community + Sales seats)

**Target:** LIVE preview https://the-prevention-desk.vercel.app
**Method:** curl / page-text fetch of the logged-out HTML + href-target and HTTP-status verification of every destination, cross-checked against source in `webapp/`. No interactive browser was available to this lane; client-rendered (post-JS) states that cannot be observed in SSR HTML are flagged as such and never asserted. Audit only — no fixes, no source edits, no commits.
**Date:** Mon 2026-10-19 (PDT)

**Severity key:** S1 = flagship door dead / funnel blocked · S2 = major flow break on a named door · S3 = mislabeled, misrouted, or misplaced door · S4 = minor / observational.

---

## 1. Door census

Every internal href was extracted from the live homepage and from every hub (Tracks/cert pages ×9, Play & Practice `/app`, Training Lab, Practicals, The Profession, Products, Division Start Here `/start-here`, `/departments`, `/officers`, Library, Calculators, QOTD, Profile), deduplicated, and fetched.

- **73 unique internal paths checked — all returned HTTP 200** with real, destination-titled content, including: all 9 cert desks, `/practice/<cert>` and `/practice/<cert>/system` ×6, `/lab/<drill>` ×14, `/cert/hazmat-awareness/{erg-drill,practicals,test-day}`, `/kit/ff1`, `/kit/fi2`, `/profession/success/{hiring-road,interviews,resume,watch-outs,inspector-career}`, `/profession/wellbeing/{help-now,resources}`, `/qotd/archive`, `/seat-assignment`, `/one-pager`, `/legal`.
- Trailing-slash variants (`/cert/cfi/`, `/products/`, `/start-here/`) 308-redirect to the canonical route — no loops found anywhere.
- Fragment targets verified **present**: `/products#plus`, `/products#byob`, `/products#crew`, `/products#first-readers`, `/#tracks`, `/#start`, `/lab#lab-ff`, `/lab#lab-emt`, `/cert/fi1#edition-tab`, all `/app/demo.html` fragments (`#demo-top #dashboard #deck-picker #diagnostic #lab #practicals #missdeck`), `/app/pricing.html#{byob,crew,first-readers}`.
- Fragment targets verified **absent** at the logged-out landing: `/profile#ask-the-desk`, `/profile#miss-deck` → finding L3-02.
- External doors sampled (Pearson VUE ICC/NREMT, myICC, ICC Store, NFPA certification, nremt.org, USFA, CDC/NIOSH, FEMA IS, Stop The Bleed) — all 200. `wsp.wa.gov/fire-training-academy` returned 000 to curl from the audit VM but loaded fully via page fetch — alive; not a finding.
- Dead / misrouted doors found: L3-01 (the `/app` shell's production-domain doors), L3-04 (one misrouted join door), L3-05 (one door whose promise is not at its landing).

## 2. Findings

### L3-01 — S1 — The Play & Practice app shell's doors to the desks, signup, and site are dead on the live preview
- **Where:** Every page of the `/app` static shell (`/app`, `/app/demo.html`, `/app/library.html`, `/app/pricing.html`, `/app/departments.html`, `/app/tutor.html`, `/app/start-here.html`). **42 anchors** in total href absolute `https://thepreventiondesk.com/…` URLs — including the `/app` home's own four track buttons (`/cert/ff1`, `/cert/emt`, `/cert/hazmat-awareness`, `/cert/cfi` — the FIRE INSPECTOR button among them), all nine footer cert doors, The Profession, Calculators, Practicals, the resume/interview doors, `/app/pricing.html`'s 11 anchors (all cert desks + signup), and the signup doors in `demo.html` / `library.html`.
- **Evidence:** `href="https://thepreventiondesk.com/cert/cfi"` (and siblings) → `curl -I` returns **302 to `https://thepreventiondesk-com.l.ink/cert/cfi`** (domain registrar link/parked forwarding); following the redirect chain for any deep path ends in **code 000 — no page loads**. The registrar root loads only a small parked/link page (2,893 bytes), never the Desk.
- **Effect:** A visitor who enters Play & Practice from the homepage (a flagship doorgrid door) and then taps any track button, cert door, pricing cert door, or signup door inside the app leaves the site for a dead redirect. The app's internal relative doors (`index.html`, `demo.html`, `library.html`, `pricing.html`, `profile.html`, `departments.html`, `help-now.html`, `tutor.html`, `start-here.html`, `qotd-archive.html`) all return 200 — only the absolute production-domain doors are dead.
- **Scope note (fact, not a fix):** these hrefs would resolve if/when the production domain is pointed at this deployment; on the live preview as audited, they land nowhere.

### L3-02 — S2 — "Ask the Desk" and "Review the due misses" doors land logged-out visitors on a profile loading shell where the named section does not exist
- **Doors:** homepage doorgrid `💬 Ask the Desk — The tutor…` → `href="/profile#ask-the-desk"`; the same door on every cert page (`Ask the Desk →`); quiz/sample doors `Review the due misses →` → `href="/profile#miss-deck"` (homepage-linked cert pages, `/products`, practice autopsies).
- **Evidence:** logged-out SSR of `/profile` (200, 23,245 bytes, generic site title) contains **neither `id="ask-the-desk"` nor `id="miss-deck"`** (full id list: only `_R_`, `main-content`); its body text at the landing is "Stand by — loading your profile…" plus chrome. Both ids exist only in member-rendered client components (source: `app/profile/page.tsx:525` `<div id="ask-the-desk">`, `components/MissDeck.tsx:103` `<section id="miss-deck">`).
- **Effect:** the flagship tutor door, tapped by exactly the logged-out visitor the doorgrid addresses, lands at the top of an unnamed loading/auth shell — no tutor, no section, dead fragment. For signed-in members the anchors presumably resolve (source-verified; this lane had no credentials to verify the signed-in landing live).

### L3-03 — S3 — Census fact tied to the §4 measurement: the CFI desk carries no in-body door to FI-I or FI-II
- **Evidence (full anchor extraction of the CFI body, header certbar and footer excluded):** `/cert/cfi` body anchors are `/practice/cfi`, `/practice/cfi/system`, `/practicals`, `/lab`, `/products`, `/products#plus`, `/signup`, `/profile#ask-the-desk`, `/qotd`, `/app/` — **zero** anchors to `/cert/fi1` or `/cert/fi2`, and the page never mentions Exam 66. Every other multi-desk track's landing page carries the sibling door in-body: FI-I body → FI-II and CFI; FI-II body → FI-I ("Start at the Inspector I desk →") and CFI; FF-I body → FF-II; HazMat Awareness body → HazMat Operations. On the CFI desk, the onward tap to FI-I/FI-II exists **only** in the global chrome (header certbar / footer cert list). Recorded as census fact; the tap consequences are in the §4 table, which this lane reports without recommendation.

### L3-04 — S3 — "join the Desk List" door routes to /profile instead of /signup
- **Where:** the CFI pipeline note rendered on `/cert/cfi` and on `/products` — anchor text `join the Desk List`, `href="/profile"`.
- **Evidence:** source `components/CfiPipelineNote.tsx:26` — `<Link href="/profile">join the Desk List</Link>`. Every other join door on the site hrefs `/signup` (homepage Desk List tier, final CTA band, sticky CTA, `JoinFreeBand`, footer `FooterJoinLink`).
- **Effect:** a logged-out visitor tapping the one door whose label is the join action lands on the /profile loading shell (see L3-02) instead of the signup form.

### L3-05 — S3 — Homepage "First-Due Samples" door and "Guides & Exam Systems" door are the same door; the samples promise is not at the landing
- **Evidence:** homepage doorgrid: `📦 First-Due Samples — Free samples on every desk — then the whole pack, free inside.` → `href="/products"`, and `🎓 Guides & Exam Systems — The packets themselves…` → `href="/products"`. Identical href, no fragment on either. `/products` has no samples anchor (its ids are `byob`, `crew`, `crew-seats`, `first-readers`, `plus`, `main-content`).
- **Effect:** the samples door lands at the top of the 216 KB sales page; the free samples themselves live on the cert desks / `/practice/*`, one further tap away via the desk links. Two distinct promises, one destination, one promise unfulfilled at landing.

### L3-06 — S3 — Two placements put a PLUS door in front of a not-yet-member
- **(a) Homepage Daily Size-Up section:** the first membership-adjacent door in the section is `PLUS members: browse the archive of past questions →` → `/qotd/archive`, printed **above** the section's free-join band (`JoinFreeBand` — "Keep the streak — join free"). Source order, `app/page.tsx`: archive link, then `JoinFreeBand`, then `MissionSlot`. The archive landing for a logged-out visitor is "PLUS archive… Hold on — checking your access…".
- **(b) Cert desks:** every cert page carries an in-body purchase door `See PLUS purchase options →` → `/products#plus`. On the FI-I and FI-II desks there is **no in-body free-membership door at all** (full body anchor extraction: no `/signup` anchor) — the join door exists only in chrome (header AuthNav and the client-render
...[truncated 6836 chars]