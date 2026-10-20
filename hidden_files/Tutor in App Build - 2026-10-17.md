# Tutor in App Build — 2026-10-17

Ask the Desk inside the static app, plus the "We're here" riders (A + B) and
the MISS-8 gumroad cleanup. Built on HEAD a3772c8 + the uncommitted stack
(Loops A/B/C + hub + DO-1). **Nothing committed.** One sequential
`python3 ~/workspace/tmp-build/build_all.py` pass at the finish: **BUILD OK**
(site QA all checks passed · app tests 116/116 · F3 guard clean, 418 canaries ·
baked a11y guard passed, 148 pages, aria-live 144 ≥ floor 132 · ZIPs fresh).
Webapp verified separately: `next build` compiled, 62/62 pages; `eslint`
clean; tutor audit **74/74**.

## What shipped — the app tutor surface

**New files:** `files/app/tutor.html` + `files/app/tutor.js`; `tutor.html` and
`tutor.js` added to the service-worker CORE precache in `files/app/sw.js`;
tutor styles appended to `files/app/styles.css` (mirroring the webapp's
`.tutor-*` block in `webapp/app/globals.css`, adapted to the app palette).

`tutor.html` sections, top to bottom:

1. **How it works** — the webapp panel's copy in substance: teaches only from
   the Desk's own questions, guides, and glossary; shows the code section;
   pace, never promises; never predicts a result; isn't an AHJ. Tier line
   verbatim: "Free members get a taste. Owners get a tutor for their exam.
   PLUS gets the full coach." Caps printed: free members 5 chat messages/day ·
   owners 25/day scoped to owned desks · PLUS 150/day + daily study plan +
   saved history · explanations generated once and cached. Honest-limits
   paragraph: depth follows what you own (guide-depth = owned packets'
   questions and rationales; PLUS alone grounds on sample/member material
   across all desks); live answers need a connection; offline, the demo and
   today's explanation keep working.
2. **The recorded demo** — the webapp `TutorDemo.tsx` exchange, verbatim in
   substance (standpipe 30 feet / 30 feet, IFC §905.3.1, the "So will I pass?"
   refusal: "Pace, not a promise."), labeled "▶ Recording — a sample exchange,
   not a live chat."
3. **The tutor on today's question** — today's QOTD with the tutor's cached
   explanation (see tier behavior for the order of truth and the honest
   fallback).
4. **Ask the Desk — live** — desk select (the webapp's CERT_ORDER: ff1, emt,
   ff2, fi1, fi2, cfi with the webapp's names), chat log (aria-live), usage
   line ("Tutor messages today: U / C (resets midnight Pacific)" — the
   webapp's wording), message form, an **Explain a question** entry (paste a
   missed question → walked through why the right answer is right and the
   others wrong), a PLUS block (study-plan button + saved-conversation list),
   and a sign-in card that replaces the live UI when the server says 401.

**Entry points:** the home page's Ask the Desk card now opens `tutor.html`
(it previously claimed the tutor "lives in your account library on the web"
and linked out — that stale claim is gone, test-pinned), and the library's
Profession section gained a "🎓 Ask the Desk — in the app" linkcard.

`tutor.js` is a thin client: a `PDTutor.createSession(deps)` core (fetch and
storage injected, so the node harness drives it without a DOM) plus browser
wiring that renders server responses with `textContent`-safe construction
(paragraph-split, escaped). **The app holds no keys and no provider logic** —
a test pins the absence of provider/key strings and the presence of exactly
the four endpoint paths.

## Tier behavior as built (all enforcement server-side, unchanged)

- **Visitor (no session):** demo recording + QOTD explanation only. A chat
  attempt meets the server's 401 and the panel switches to the sign-in state
  ("Sign in on the web" + "Unlock this device" → profile). No live AI, no
  locally generated answer, ever.
- **Free member:** chat through `POST /api/tutor/chat` with
  `credentials: "include"` (the same web session the vault unlock uses);
  the server's cap (5/day), scope refusals, intent-gate refusals, and cap
  replies render verbatim; the usage line shows the server's own numbers.
- **Packet owner:** same path; the server scopes to owned desks (25/day).
  The Explain-this entry posts under the selected desk slug, so owner
  scoping applies exactly as on the web.
- **PLUS:** when the server-reported usage cap is 150, the PLUS block opens:
  "Build today's study plan" (`POST /api/tutor/plan`, one per day enforced
  server-side) and saved history (`GET /api/tutor/history`) with
  conversation reopen (turns + conversation id restored). Tier is read off
  the server's numbers — the app never invents or stores a tier flag.
- **Offline:** a send that fails at the network settles the panel into the
  offline state with this exact note: "You're offline — the live tutor needs
  a connection. The recorded demo and today's explanation above are saved in
  the app and keep working." No assistant turn is fabricated (test-pinned).
- **Tutor dark / budget (503):** the server's own unavailable message is
  shown verbatim.
- **QOTD explanation order of truth:** (1) this device's cache for today
  (`pd_app_tutor_qotd_v1` in localStorage) → (2) the server's cached
  explanation, fetched once from `/api/qotd/today` and cached on-device →
  (3) the question's own CODE CHECK rationale + citation, labeled "CODE
  CHECK — the Desk's own rationale for today's question" with a line saying
  the tutor's written explanation appears when online. A rationale is never
  dressed up as a tutor generation.

## Webapp change (one, additive)

`webapp/app/api/qotd/today/route.ts`: the response gains a `tutor` field —
`{ explanation, citation }` read from the existing shared explanation cache
(`getQotdExplanation`) or `null`. **Read-only: the route never generates**;
generation stays with `ensureQotdExplanation` on page renders. Live smoke
against a production build: the route returned today's item plus a real
cached tutor explanation; anonymous `POST /api/tutor/chat` and
`POST /api/tutor/explain` both returned 401, as before. The route's
existing consumers (vault.js `refreshToday`) ignore the new field.

## Rider A — "We're here" presence (Eric, Oct 17 ~10:45 PM)

Substance on every surface: need an ear about the process (the exam, the
wait, the money, the pressure)? Write to HereToHelp@thepreventiondesk.com —
people from this work read it and answer.

- **Static `files/site/contact.html`** — a fourth card in the contact card
  row. Exact inserted text: heading "Need an ear?" — "Not a product question
  — the process itself: the exam, the wait, the money, the pressure of
  carrying this. Write to **HereToHelp@thepreventiondesk.com** and say so.
  People from this work read it and answer."
- **Static `files/site/profession.html`** — a "Need an ear?" card section
  immediately after the "Want to see something added?" requests section.
  Exact inserted text: "The road in is heavy even when it's going well — the
  exam, the wait, the money, the pressure of carrying this. If you need an
  ear about the process, write to us at HereToHelp@thepreventiondesk.com.
  People from this work read it and answer — we're here as well." (email is
  a mailto link on this surface).
- **Webapp `app/profession/page.tsx`** — the same card (status "We're here",
  heading "Need an ear?") directly under the Requests card, same words.
- **Webapp `/contact`** — does not exist; skipped per the rider's own terms.
- **App `files/app/profile.html`** — a "We're here" card before the preview
  note. Exact inserted text: heading "💬 Need an ear about the process?" —
  "The exam, the wait, the money, the pressure of carrying this — if that's
  the weight, write to us at HereToHelp@thepreventiondesk.com. People from
  this work read it and answer — you're writing to the professionals who
  built the Desk, not a ticket queue." (email is a mailto link). The app has
  no contact page; the profile is its account/contact home. The app's
  existing HereToHelp mentions (departments procurement, pricing crew note)
  were already in this voice and are unchanged.

## Rider B — the bounded Corner line (Eric-ruled, verbatim)

Inserted text, byte-identical in all five placements (verified by exact
string match against the hub build report's ADDENDUM):

> "And one more door, for the weight that isn't a crisis: if it's the process — the exam, the wait, the money, the pressure of carrying this — you can write to us at HereToHelp@thepreventiondesk.com. People from this work read it and answer. It is not a crisis line and it isn't monitored around the clock — if you are in crisis, call or text 988 first, always."

Placements (all AFTER and subordinate to the crisis routes, per the
placement law; plain paragraph, no link styling, no crisis-route styling):

- **Static Corner home `files/site/wellbeing.html`** — in the closing "In
  this corner" section, directly after the "Not in crisis, but not okay?"
  peer-support/EAP paragraph, before the final disclaimer line.
- **Static `files/site/help-now.html`** — inside the "Not a crisis, but not
  okay" section, after its routes paragraph.
- **Webapp `app/profession/wellbeing/page.tsx`** — same position as the
  static Corner home (rendered from a JS string expression so the approved
  text, straight apostrophes included, is byte-exact).
- **Webapp `app/profession/wellbeing/help-now/page.tsx`** — inside its "Not
  a crisis, but not okay" section, after the routes paragraph.
- **App `files/app/help-now.html`** — its own closing section at the bottom
  of `<main>`, after ALL crisis content including the international section
  (test pins it below "Outside the United States").

**Corner censuses after insertion** (baked pages): PLUS = 0 · DRAFT = 0 ·
buy/checkout hrefs = 0 on visitor `wellbeing.html`, `help-now.html`,
`mh-resources.html`, and app `help-now.html`; PLUS = 0 on all three webapp
Corner pages (sources). The line contains no link at all, so the no-buy-link
census is structural, not incidental.

## Rider C — MISS-8: dead gumroad fee math removed

- `files/app/data.js`: `const GUMROAD = {...}` and `function gumroadKeep(...)`
  deleted (they were the closed vendor evaluation's analysis model; Lemon
  Squeezy is the vendor of record).
- `files/app/checks.js`: the "At Gumroad's published rates…" check deleted
  with them — it tested only the dead math.
- `files/app/tests.html`: the two meta descriptions, the intro prose, the
  "Economics & content" card, and the browser runner's `g` object no longer
  reference Gumroad or `gumroadKeep` (leaving the identifier in the runner
  would have thrown a ReferenceError once the function was gone).
- `files/app/README.md`: pricing row no longer lists "Gumroad economics."
- **Censuses:** `grep -ri gumroad files/app/` = **0**; the same grep over the
  baked app payload (`tmp-build/views/app/`) = **0**. A regression check in
  the suite pins data.js / checks.js / tests.html / README.md gumroad-free.

## Tests

App suite: **116 passed, 0 failed** (baseline 100; −1 for the deleted
gumroad check; +17 new). New coverage:

- Structural: tutor.html shell + demo + QOTD block + live panel + explain
  entry needles; SW precache of tutor.html + tutor.js; entry points (index
  card, library card; the web-only claim is asserted gone); tutor.js
  endpoints-only (no provider/key strings); MISS-8 regression; app Corner
  line verbatim + bottom placement + Corner census on the app page; app
  profile presence card.
- Behavioral (PDTutor driven in a vm sandbox with stubbed fetch/storage):
  session core loads with no DOM · anonymous 401 → sign-in state, no live
  AI · offline send → offline state + honesty note, zero fabricated
  assistant turns · member chat renders server reply/usage/conversation id ·
  Explain-this posts the pasted question through the chat endpoint under
  its desk · PLUS cap-150 unlocks plan + history · conversation reopen
  restores turns · QOTD explanation from device cache with no fetch at all ·
  server explanation used once and cached on-device · offline fallback to
  the CODE CHECK rationale, labeled as rationale.

Pipeline proofs: site QA "ALL CHECKS PASSED" (52 pages — 0 broken links);
bake F1/F3 guards clean; baked a11y 148 pages, aria-live **144** (floor 132;
+2 over the pre-build 142 — the tutor page's log + usage regions); webapp
build + lint green; tutor audit 74/74; live route smoke as above.

## Deviations — named

1. **Explain-this transport.** The webapp's `/api/tutor/explain` is keyed by
   server-side question IDs; the app's banks deliberately carry no such IDs
   (the app grades locally, IDs live server-side), so that route cannot be
   addressed from the app without inventing an ID mapping. The app's
   Explain-this entry therefore runs through `/api/tutor/chat` — the same
   endpoint and message shape the webapp's own Ask-the-Desk panel uses for
   "Why did I miss the question on…?" — with identical server-side tiering,
   caps, scope, and grounding. The visitor-side explain surface (the QOTD
   explanation) uses the real shared explanation cache, unchanged.
2. **`/api/qotd/today` gained a field** (additive, read-only — detailed
   above). No existing field changed shape; the one existing consumer
   ignores the addition.
3. **PLUS detection in the app** reads the server-reported usage cap
   (≥150) rather than any client-side tier state; before a PLUS member's
   first message of the day, the plan/history block opens as soon as the
   first chat response reports the cap. History is also fetched lazily at
   that moment.
4. **App Rider A placement** is the profile page (the app has no contact
   page). Static + webapp placements are the contact page and the
   Profession hub, as specified.
5. **tutor.html is not a bottom-nav destination** (the bar carries six
   destinations on every page); entry is via the home card and the library
   card. The bake's aria-current stamping skips it by design, like
   qotd-archive and tests.
6. **Suite count arithmetic:** removing the dead gumroad check drops the
   baseline by 1 (100 → 99); the 17 new checks land the suite at 116. No
   other existing check was edited, weakened, or removed.
7. **No generator was touched**, so the build-tooling sync copy needed no
   re-sync (build_all.py / qa.py / vault_bake.mjs unchanged; cmp-verify
   not applicable). Nothing committed.

## Standing constraint — keyed corpora in the static app (Foundation fix loop F-18, Oct 17, 2026)

Recorded constraint on this build's architecture: the app tutor ships NO keyed
corpus as a static app file — explanations come from the device cache, the
server cache, or the packet's own CODE CHECK rationale, and live answers come
from the server. **No keyed corpus may ship as a static app file in any future
build unless its canaries join `vault_bake.mjs`'s canary set first** (the F3
guard's 418-canary census is the enforcement point). A corpus that cannot be
canaried does not ship client-side.
