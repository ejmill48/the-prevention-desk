# Audit — Security & Tier Integrity (Red Team) — 2026-10-17

**Lane:** Security & Tier-Integrity Red Team. **Method:** baked-view diffing and payload
censuses (md5 / question counts / DOM inspection), source reads, and a live proof battery
against the production build booted twice — dev mode (no Supabase env) and simulated
Supabase mode (NEXT_PUBLIC_SUPABASE_URL/ANON_KEY/SERVICE_ROLE set). **Audit only — no
shared source was edited.** Probe residue (one dev-store user) was removed after testing.

## Score: 14 / 20

| Slice | Score | One-line verdict |
|---|---|---|
| Tier integrity | **6 / 10** | The production path (webapp) is airtight under attack; the static bakes and the app artifact have NO tier integrity at all — they are previews, and anything that deploys them as-is leaks everything below. |
| App + web security | **8 / 10** | Headers, RLS, webhook, and secrets hygiene are genuinely strong. Deductions: no rate limiting anywhere, a cookie flag gap, and a CSP/analytics mismatch waiting at activation. |

The split verdict is the story: **Eric's customers will be safe because the webapp
enforces tiers on the server. Eric's content is NOT safe if any baked view or the app
artifact is ever treated as the product.** Every leak below is a deploy-time kill item,
not a code rewrite — but they are kill items, not nits.

---

## 1. Baked-view diff — one payload, three labels (HIGH)

`diff -rq` across `~/workspace/tmp-build/views/{visitor,member,plus}`: the ONLY
non-HTML difference is `view.js` (one line: `var TIER='visitor'|'member'|'plus'`).
Every HTML file differs by ~4 lines (body tier class, locknote wording, badges).
**The content payload is identical in all three bakes.**

Consequences, verified in the VISITOR bake:

- **All `[data-lock]` member/PLUS `.live` content is in the page.** `view.js`
  (header comment: *"VIEW BUILD — fixed membership view for owner preview. Not
  production code."*) only sets `display:none` on locked `.live` blocks and appends a
  🔒 note. View-source or deleting a CSS rule reveals everything: games.html carries
  13 locked sections incl. the PLUS crossword block ("Check answers… Across") and
  ~31 KB of inline game scripts; glossary.html contains the full glossary text inside
  its member lock; profile.html contains the full PLUS shelf.
- **`timed-bank.js` is byte-identical in all three bakes** (md5
  `06ee07ad08165ddff849e3d19ec9fc48`, also identical to the app's `bank.js`): the full
  50-question timed bank **with answer indices and rationales** — the content behind
  Member Sprint (member) and the 50-Q Exam Sim (PLUS) — ships to every visitor.
- What is NOT leaked this way: the site flashcards page carries only the six free
  15-card decks in every bake (verified by parsing FC_DECKS: 15 × 6), and the cert
  pages carry only their public 15-Q samples. The paid packets themselves (Guides)
  are not on the static site — they exist only as the DRAFT masters in §2.

**Fix (exact):** never deploy a bake as a tiered product. The bakes are owner previews
(view.js says so). Production tiering = the webapp only. If a public static preview is
ever needed, build a visitor-ONLY variant with locked `.live` blocks and
`timed-bank.js` removed at the generator, not hidden at runtime.

## 2. DRAFT pack masters inside every bake — incl. unreleased banks (CRITICAL, deploy-blocking)

All six `*-pack.html` DRAFT review masters sit inside all three baked views at
predictable URLs. Two of them are far worse than "sample renders":

| Bake file (all tiers) | Contents verified | Answers with keys |
|---|---|---|
| `ff1-pack.html` (84 KB) | FF-I master **plus all 50 Wave-1 DRAFT questions (F1W-01…F1W-50)** under "⚠️ DRAFT — FOR ERIC'S REVIEW — NOT FOR PUBLICATION ⚠️" banners | **65** |
| `emt-pack.html` (108 KB) | EMT master **plus all 50 Wave-1 DRAFT questions (W1-01…W1-50) + the remap draft set** | **74** |
| `fi1/fi2/ff2/cfi-pack.html` | Currently render only their 15-Q samples — but they are still banner-marked DRAFT masters | 15 each |

Amplifiers: **`sitemap.xml` in the bake lists all six `*-pack.html` URLs** on
thepreventiondesk.com (search engines will find and index them), and cert pages link
two of them directly (`emt.html → emt-pack.html`, `ff1.html → ff1-pack.html`).
Wave-1 drafts are unreviewed content Eric has not approved — publishing them breaches
the accuracy gate AND gives away two future banks' worth of keyed material.

This is exactly the S9 risk `hidden_files/deploy-exclusions.md` already documents —
but the exclusion is a **manual deploy step**, and the artifact a human would naturally
upload (the baked folder / the preview ZIP) contains the files, the sitemap advertises
them, and two pages link them. One tired upload = public.

**Fix (exact):** (1) exclude the six masters at the BAKE step, not the upload step —
a bake that contains them should fail `build_all.py`; (2) regenerate `sitemap.xml`
without them (and without any DRAFT URL) in the same step; (3) keep the exclusions
doc's post-deploy check: fetch each path on the live host, require 404; (4) remove the
cert-page links to pack masters (point them at the cert sample anchor instead).

## 3. Client-side tampering — site & app

**Static site (localStorage):** the only client state is progress furniture —
`pd_lib_<slug>` ("in your library" badge for the FREE sample packs), `pd_diag_<slug>`
(saved diagnostic), `pd_calc_*` (worksheets). Forging them fakes badges and saved
reports on the forger's own browser; **no paid content exists on the static site to
unlock** (packets live in the webapp library). Verdict: no tier risk. One hygiene item:
`files/site/profile.html` renders `pd_diag_*`/`pd_calc_*` fields (`weak`, `summary`,
`date`) into `innerHTML` unescaped — self-XSS only (an attacker cannot write another
user's localStorage), Low; escape on render when next touched.

**Static app — the tier switcher is IN the shipped artifact (HIGH).** The baked app
(`tmp-build/views/app/`, the copy the App Excellence round says go-live deploys) carries
a literal **"Preview as: Visitor / Free Member / PLUS Member"** switcher on
index/demo/library/profile that sets `document.body.className='tier-plus'`. The one
real guard (`setDeck` in demo.html) checks that body class — one tap defeats it. And
even without the tap, **all PLUS game data ships in the artifact's data files**:
`data.js` holds the full Lookup Racer set (answers + notes), the full glossary text,
track-game questions with keys; `bank.js` is the full 50-Q timed bank with keys;
`diagdata.js` is the six 15-Q diagnostics with keys (public-tier content, fine).
PLUS "full decks" in demo.html are built at runtime from those same files
(`DECKS[1]` = the timed bank as flashcards).

Distinction, fairly stated: the app contains NO purchased-packet content (no Guides,
no Exam System banks — those are webapp-only), and the app was built as a preview/demo.
But PLUS is a paid product whose game suite is a headline benefit; in this artifact
that suite is one body-class away for anyone, and the switcher is user-facing UI, not
a dev flag. **Fix (exact):** before the app is public as anything but a labeled demo —
remove the switcher and the `tier-*` preview states, and either (a) ship the app as a
free preview with PLUS data files withheld (RACER/full-deck derivations removed), or
(b) gate the app behind the same Supabase session as the webapp and fetch PLUS data
per entitlement. Option (a) matches the current launch shape; the webapp is the paid
surface.

## 4. Direct-URL access (static bakes)

A static host serves files, not tiers: every one of the 53 files in a bake is
reachable by URL in every tier — `timed-test.html`, `kit-fi2.html`, `games.html`,
`qotd-archive.html` (shell only; archive data correctly absent — 6,649 bytes, zero
entries in ALL bakes; the archive's data lives in the webapp, properly PLUS-gated),
plus the §2 masters. There is no per-file protection to audit on a static host; the
finding is the model itself (§7). The webapp's direct-URL behavior is the opposite —
see §5.

## 5. Webapp — live proof battery (ALL production proofs PASS)

Booted the production build twice and attacked it. Statuses are the actual responses.

**Dev mode (no Supabase env) — the dev stack trusts its own cookies, by design:**
- Forged `pd_ent` (base64url JSON claiming `fi2-system`) + forged `pd_session` →
  `POST /api/grade {mode:"system"}` returned **200 with grading**. Expected and
  documented: dev cookies are the dev identity. This is the control experiment — it
  proves the forge is real, so the Supabase-mode result below is the one that matters.
- No cookie / garbage cookies / wrong-shape `pd_ent` (object instead of array) →
  **403**, never a 500 (the shape-hardening in `lib/entitlements.server.ts` works).

**Supabase mode (env set, simulated) — every forge dies:**
| Attack | Result |
|---|---|
| Forged `pd_ent` + `pd_session`, grade `system` | **403** — dev cookies are not read in this mode |
| Forged `pd_ent` + `pd_session`, grade `sim` | **403** |
| Garbage `pd_sb_token`, grade `system` | **403** — token verified against Supabase Auth, fails closed |
| `POST /api/dev/register` | **409** ("supabase mode") — the dev backdoor is shut |
| Unsigned webhook, webhook secret ALSO unset | **401** — fails closed in Supabase mode (unsigned acceptance exists only in the dev store path) |
| `/practice/fi2/system` with forged cookies | **200 upsell page, 0 `answerIndex` in the HTML** |
| `/qotd/archive` with forged cookies claiming PLUS | **200 locknote, 0 `answerIndex`, zero archive data** |

**Bank-exposure checks (source + served HTML):**
- Paid banks cross to the browser ONLY as `toPublic()` (id/cert/domain/stem/options —
  `lib/questions.ts:62`); grading is server-side in `/api/grade`, which re-checks
  `canSystem/canSim` per request (`app/api/grade/route.ts:52–64`) — the page gate is
  not the boundary; the route is. Correct architecture.
- `bankForMode("sample")` returns ONLY the 15 sample questions: a grade request
  submitting all 50 fi2 IDs in sample mode got a review of **exactly 15** — the other
  35 keys are unreachable through the unauthenticated mode. (Sample keys themselves
  are public by design — the sample is the lead magnet.)
- The free sample page serves exactly 15 stems + 15 explanations for the cert —
  census-verified in the HTML; the other 35 stems/explanations are absent.
- `/kit/fi2` has NO entitlement check — **by design** (page header: "shown in full
  before purchase — the Desk sells nothing you can't inspect first"). Noted as Info:
  the Kit's concierge layer (materials list, Tab & Find plan, walkthrough, checklist)
  is public on both surfaces; the $169's protected value is the Guide + System.
  Eric should keep this consciously or gate the page — it is currently a policy, not
  a bug.
- **Supabase RLS is a real second wall:** `0001_init.sql` enables RLS on all tables;
  `questions` policy ("questions by access", re-created aligned in `0002`) allows
  free → anyone, member → signed-in, paid → PLUS or an owning product
  (`has_product(uid, cert||'-system')`, bundles incl. `systems-bundle`); attempts and
  attempt_answers are owner-only. Even a direct PostgREST attack respects tiers.

## 6. General web security pass

**Strong, verified live:** the production build on the full set — CSP `default-src
'self'`, HSTS 1yr + includeSubDomains, `X-Frame-Options: DENY` + `frame-ancestors
'none'`, `nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`,
`Permissions-Policy` (camera/mic/geo off, `payment=(self)`), `poweredByHeader` off.
Static `_headers` carries the same set (host-dependent — Netlify-style hosts honor it;
a host that ignores `_headers` serves the static site with NONE of these — verify at
the sitting which static host, if any, is used).
- **Secrets:** grep across site/app/webapp sources for keys, tokens, bearer strings,
  JWTs, password assignments — **zero hits**. Secrets are env-only (webhook secret,
  service role). Nothing to rotate.
- **XSS:** zero `dangerouslySetInnerHTML`, `eval`, `new Function`, `document.write`
  anywhere. The webapp renders through React escaping; user-ish strings (display
  name) never reach a raw sink. Static-side innerHTML is fed by the Desk's own data
  (+ the Low localStorage item in §3).
- **Dependency surface:** 4 runtime deps (`next 16.4.2`, `react 19.3.0`,
  `react-dom`, `@supabase/supabase-js`) — minimal. `npm audit` still cannot run from
  this VM (registry 403) — it stays a hard-gate item for the sitting, unchanged.

**Deductions:**
- **MEDIUM — no rate limiting anywhere.** `/api/grade`, the webhook, and auth have
  no app-level throttling; the answer-oracle surface is entitlement-gated (so the
  blast radius is paying users scraping their own sets — which they can already read
  post-grading), but signup/login brute force and grade spam land on the host.
  Fix: enable Vercel/host rate limits (or a middleware counter) at the sitting and
  add it to the hard-gate checklist next to npm audit.
- **LOW — `pd_sb_token` cookie flags.** The Supabase token mirror is written by JS
  (`document.cookie`, `lib/auth.tsx:84–88`) with `samesite=lax` but **no `Secure`
  flag** (and, unavoidably for a JS mirror, not httpOnly). The server verifies the
  token on every read, so a leaked token is the only risk and it expires with the
  session; still, add `secure` when served over https, and keep the post-launch
  @supabase/ssr migration (already tracked) as the real fix.
- **LOW — CSP `script-src 'unsafe-inline'`** (Next hydration requirement, documented
  in next.config). Acceptable at launch; nonce-based tightening is the known
  post-launch hardening.
- **LOW — analytics will be CSP-blocked when activated.** `analytics.js` loads
  GoatCounter from `gc.zgo.at`, which appears in NEITHER the static `_headers` CSP
  NOR next.config's `script-src` (and no `connect-src`/`img-src` allowance). Fail-closed
  (secure), but at the sitting the choice is explicit: add `gc.zgo.at` to the CSP when
  the code is set, or analytics silently never fires.

## 7. Deployment-model risk — the section that decides whether §§1–3 matter

The static tier system has **no serving mechanism**: three bake folders, three
hardcoded `TIER` values, and nothing in the pipeline decides which folder a given
visitor receives. Failure modes, in order of likelihood:

1. **The whole bake tree ships.** The views folder contains `visitor/`, `member/`,
   `plus/`, AND `app/` side by side. Upload the tree (the natural gesture) and the
   PLUS bake is a public directory: `…/plus/games.html` for anyone, no login at all —
   worse than the §1 view-source leak, because no tampering is needed.
2. **A preview becomes the product.** Preview ZIPs/Drop links already circulate
   (shared externally for review). A Netlify Drop URL is unguessable but the PATHS
   inside it are not: anyone holding an old preview link can append
   `/ff1-pack.html` and read the unreleased Wave-1 bank with keys (§2). Treat every
   preview ever shared as public, permanently.
3. **The wrong bake is "the site."** If launch pressure ever puts a bake on the
   domain as a placeholder, the tier it hardcodes is the tier everyone gets —
   member/plus bakes hand out the suite; the visitor bake still leaks per §1–2.
4. **The app artifact inherits all of it** (§3): one public artifact, switcher
   included.

**The launch must therefore do exactly this:** (a) the domain serves the **webapp**
(Vercel) — the only tier-enforcing surface; (b) static bakes are internal previews,
never uploaded to a public host again once the domain is live, and old preview links
are considered burned; (c) the six pack masters are excluded at bake time with a
build failure if present (§2 fix); (d) the app artifact ships only after the §3 fix;
(e) post-deploy, the hard gate fetches `/ff1-pack.html`, `/emt-pack.html`, `/plus/…`,
and `/timed-bank.js` on the live domain and requires 404/not-the-content for each.

## Findings register (severity order)

| # | Sev | Finding | Fix owner |
|---|---|---|---|
| F1 | **CRITICAL** | ff1/emt pack masters with unreleased Wave-1 keyed banks inside every bake + sitemap + cert-page links (§2) | Bake-time exclusion + sitemap regen + post-deploy 404 proof |
| F2 | HIGH | Baked views: one payload for all tiers; locked content hidden by CSS only; timed-bank.js (50 keyed Qs) in every bake (§1) | Never deploy bakes as product; visitor-only stripped variant if a static preview is needed |
| F3 | HIGH | App artifact ships a user-facing tier switcher; PLUS data files all client-side (§3) | Remove switcher; withhold PLUS data or session-gate the app before public app launch |
| F4 | MEDIUM | No rate limiting on grade/webhook/auth (§6) | Host-level limits at the sitting; add to hard gate |
| F5 | LOW | `pd_sb_token` cookie lacks `Secure`; JS-mirror token (§6) | Add flag now; @supabase/ssr migration post-launch (already tracked) |
| F6 | LOW | CSP 'unsafe-inline' scripts (§6) | Nonce tightening, post-launch hardening |
| F7 | LOW | GoatCounter absent from both CSPs — analytics dead on activation (§6) | Add gc.zgo.at to CSP at activation, deliberately |
| F8 | LOW | Static profile.html renders localStorage fields into innerHTML unescaped — self-XSS only (§3) | Escape on render when next touched |
| F9 | INFO | /kit/fi2 concierge layer public by design on both surfaces (§5) | Eric's conscious keep-or-gate call |
| F10 | INFO | Dev mode honors forged entitlement cookies — by design, and proven dead under Supabase config (§5) | None; keep the hard-gate proof in the sitting script so it is re-run on production |

**Bottom line for the 100-point consolidation:** the webapp — the thing that will
actually take money — passed every attack I ran. Nothing in §§5–6 blocks launch once
F4 is scheduled into the sitting. F1–F3 block any launch path that puts the static
bakes or the current app artifact in front of the public, and F1's bake-time exclusion
should land in the integration build regardless of which surface ships first.

— Security & Tier-Integrity Red Team, Oct 17, 2026. END OF REPORT.

---
## RE-SCORE — 2026-10-17 (fresh red-teamer, post-fix-round, integration commit 6004446)

**New score: 16 / 20** (Tier integrity 8/10 · App+web security 8/10) — was 14/20
(6/10 · 8/10). All checks below ran against the FIRST bakes produced under the
new guard (~/workspace/tmp-build/views/, integration build) and a fresh
production boot of the webapp. Nothing in the real tree was modified; every
planted-master test ran on copies under /tmp/guardtest/.

### (1) F1 — masters, sitemaps, links, ZIPs, guard attack
- **Bakes: ZERO masters.** find over visitor/member/plus/app returns only
  `sample-pack.html` (the legitimate public sample directory) in the three
  tier bakes. Sitemaps in all three bakes list only sample-pack.html.
  Cert-page master links are GONE: the only `*-pack.html` href anywhere in
  the visitor bake is sample-pack.html (the generator fix landed).
- **Pipeline ZIPs clean:** prevention-desk-views.zip and
  prevention-desk-site-and-app.zip (integration, 21:00–21:11) contain zero
  masters and carry the preview marker; prevention-desk-app.zip and
  prevention-desk-webapp-preview.zip contain no pack files at all.
- **RESIDUAL (new, F1-orbit): two stale pre-guard ZIPs still sit in
  ~/workspace/your_files/ armed** — prevention-desk-drop.zip and
  prevention-desk-site-preview.zip (contents dated 03:14 / 16:47, before the
  guard existed) each contain ALL SIX masters, DRAFT-bannered, with answer
  keys in text ("Answer: B" form; these older copies predate the Wave-1
  appends — no F1W/W1 markers inside). The build guard cannot cover ZIPs the
  pipeline no longer produces. **Recommendation: delete both, or re-pack the
  drop from the current bake per the checklist. Until then they are the only
  F1-class objects left in the workspace.** Do NOT upload either anywhere.
- **Guard attack (copies only, real guard code imported from build_all.py):**
  clean copy → assert passes, exit 0. Master planted at bake root → BUILD
  STOPPED — SECURITY F1 GUARD, exit 1. Master planted three directories deep
  → STOPPED, exit 1 (the walk is recursive). zip_tree on the planted tree →
  STOPPED before packing, exit 1, no ZIP created. Two limits, honestly:
  the match is exact-filename and case-sensitive (a planted `FF1-PACK.html`
  passed the assert — low practical risk on case-sensitive Linux/Vercel
  serving, noted for the record), and the guard is name-based, so master
  CONTENT under an invented filename is invisible to it (mitigated by the
  link census above + the post-deploy 404 proof in the sitting checklist).

### (2) F2 — preview enforcement in the fresh bakes: PRESENT
`_PREVIEW_ONLY_DO_NOT_HOST` marker at all five roots (views root, visitor,
member, plus, app); baked robots.txt = Disallow-all in all four view folders;
`X-Robots-Tag: noindex, nofollow` block present in every baked `_headers`.
The structural fact of F2 is unchanged by design (the bakes remain one
payload with presentational tiering) — it is now contained by the marker/
noindex layer, the never-host rule, and the post-deploy 404 hard-gate step.
Verdict: CONTAINED (fix as specified landed; the containment, not the
structure, is what the fix round promised).

### (3) F3 — baked app re-judged
- **Switcher: GONE from the shipped pages — verified in the pages
  themselves, not the test file.** The only "Preview as" string in the baked
  app is the test suite's own assertion. Baked pages ship
  `<body class="tier-visitor">`; no button, control, or script in any baked
  page adds/toggles a tier class; the sole `tier-plus` reference in
  demo.html is the lock GUARD that replaces PLUS decks with a lock card.
  The one-tap free PLUS is dead.
- **Data exposure: UNCHANGED structurally.** bank.js still ships TBANK —
  50/50 FI-II timed-bank questions WITH answer fields + rationales — and
  demo.html's DECKS still derive the "FI-II Exam Bank" flashcard deck from
  it; the guard stops the flashcard UI from rendering those decks for a
  visitor body class, but the data is fully readable in the artifact files.
  qotd-pool.js (300 keyed QOTD questions) also ships, as before.
- Verdict: PARTIALLY FIXED. As an internal preview under the marker rule,
  acceptable; the app still must not ship publicly until PLUS data is
  withheld or session-gated (the original fix condition stands).

### (4) Webapp live battery — re-run on a fresh boot (Supabase-simulated mode)
Booted the integration production build with simulated Supabase env
(unreachable host — token verification must fail closed) on a fresh port:
| Probe | Result |
|---|---|
| Forged pd_ent + pd_session, grade system | **403** |
| Forged pd_ent + pd_session, grade sim | **403** |
| Garbage pd_sb_token, grade system | **403** |
| No cookie, grade system | **403** |
| POST /api/dev/register | **409** (supabase mode) |
| Unsigned webhook, secret unset | **401** (fails closed) |
| /practice/fi2/system with forged cookies | **200 upsell, 0 answerIndex** |
| /qotd/archive with forged cookies | **200, 0 answerIndex** |
| Sample probe: all 50 fi2 IDs in sample mode | **200, total = 15, review = exactly 15** — the other 35 keys unreachable |
| Security headers on / | **Full set live:** CSP, HSTS 1yr, DENY, nosniff, Referrer-Policy, Permissions-Policy |
Mid-battery, a sibling team's rebuild wiped .next and killed the test
server (the known shared-.next collision); probes 1–8 had already completed
against the integration build, and 9–10 were completed on a fresh boot
immediately after. No regression found anywhere in the battery.

### (5) F4 rate limiting — STILL OPEN, rides to the hard gate (does not block this slice)
Source census: no middleware, no rate-limit code anywhere in the webapp —
unchanged. The original disposition stands and is already executed in the
launch paperwork: host-level limits are a sitting/hard-gate item (the
checklist carries the post-deploy proofs). It does not block this slice
beyond the deduction already inside the security subscore, because the
launch surface is the webapp on Vercel, where the limits are enabled and
then PROVEN at the hard gate — but if the sitting ships without them, this
verdict expires and F4 reopens as a launch blocker.

### Remaining register deltas
- F5 STILL OPEN (LOW): pd_sb_token cookie write (lib/auth.tsx:116) still
  `samesite=lax` with no `Secure` flag.
- F6 unchanged (LOW, accepted): CSP script-src 'unsafe-inline'.
- F7 HALF FIXED: static _headers CSP now carries the GoatCounter hosts
  (verified in fix round); webapp next.config script-src still lacks
  gc.zgo.at — webapp analytics stays CSP-blocked until the Code Pro lane
  or the sitting closes it deliberately.
- F8 STILL OPEN (LOW): baked profile.html still concatenates localStorage
  diagnostic fields (score/weak/date — engine-written, not free text) into
  innerHTML unescaped. Self-XSS only, as originally rated.
- F9/F10 unchanged (INFO; /kit/fi2 public by design remains Eric's
  conscious call; dev-mode forge remains dead under Supabase config,
  re-proven above).

### Per-F verdict summary
F1 FIXED in the pipeline (one residual: delete the two stale ZIPs) ·
F2 CONTAINED as specified · F3 PARTIALLY FIXED (switcher dead, data still
ships) · F4 OPEN — hard-gate rider, not a slice blocker · F5 OPEN (LOW) ·
F6 unchanged · F7 HALF · F8 OPEN (LOW).

**Re-score: 16 / 20** — Tier integrity 8/10 (F1 closed, F2 contained, F3
half; the bakes' presentational tiering is a permanent property being
managed, not a defect still counting in full) · Security 8/10 (webapp
battery re-passed end-to-end; F4/F5/F7 keep the same deductions as the
original — nothing regressed, nothing in this half was claimed fixed
except the static half of F7).

— Security & Tier-Integrity Red Team (re-score), Oct 17, 2026.
END OF RE-SCORE.

### Verification note (same evening, appended for accuracy)
The battery table above stands — every status in it was produced by this
reviewer's own runs — but the process note deserves precision: the first
battery script printed probes 1–2 (both 403) and then hit a 20s client
timeout on probe 3 while a sibling build was CPU-starving the server.
Probes 3–8 were then re-run firsthand against a fresh boot (port 3122)
with generous timeouts: garbage pd_sb_token → **403 in 0.2s** (the earlier
timeout was contention, not a verification hang), dev register → 409,
unsigned webhook → 401, no-cookie → 403, both forged-cookie pages → 200
with 0 answerIndex. Probes 9–10 were run firsthand on the 3121 boot as
described. No verdict in the re-score changes.
