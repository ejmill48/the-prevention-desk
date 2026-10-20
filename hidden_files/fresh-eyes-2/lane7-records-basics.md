# Fresh-Eyes #2 — Lanes 7 + 8: Records Truth + Performance/Basics — 2026-10-19

**Scope:** AUDIT ONLY — nothing fixed, nothing committed. Tree at HEAD `e05935406f95b1c1f198b15a70224085e79d6629`; unrelated uncommitted changes in the tree were not touched. Live target: https://the-prevention-desk.vercel.app (served CSS chunk `/_next/static/immutable/chunks/3vceuorv2p9a_.css` — the same chunk the Sweep #2 consolidated recheck examined; no newer deployment is evident from fetch-level signals).
**Method:** source reads + `git show` at HEAD, live `curl` fetches (status, headers, SSR HTML, served CSS), Lemon Squeezy API reads via the registered connector (test mode), and a scripted href census. No live browser (this lane cannot operate one): no rendered-pixel, JS-runtime, or signed-in claims are made — see §8(vi) for exactly what fetch-level checks can and cannot prove.
**Audit time:** Mon 2026-10-19, ~12:25–12:50 PM PDT.

## Counts

| Severity | Count | Items |
|---|---|---|
| S1 | **0** | — |
| S2 | **3** | FE7-01 stale LS prices live · FE7-02 no Help route live · FE7-03 signup-confirmation redirect unfixed |
| S3 | **3** | FE7-04 Fix Pass record superseded on voucher publish state · FE8-01 sitemap `<loc>`s are relative · FE7-05 S3/S4 batch still open (live spot-proof) |
| S4 | **3** | FE7-06 Units record count/line inaccuracies · FE8-02 EMT meta description 353 chars · FE8-03 preview noindex is header-only (working, single-layer) |

Clean-zero areas (verified, not assumed): dead links (§8i), 404 behaviour (§8ii), app manifest + service worker (§8v), Visual Fix Pass claims (§7c), kid-games + Corner charter stamps (§7e), Units end-state on all 5 primary claims (§7b).

---

# PART 7 — RECORDS / OPEN-ITEM TRUTH

## 7(a) Sweep #2 remaining items — report vs Fix Pass vs live

Source records: `files/Full-Team Sweep 2 - Live Build - 2026-10-19.md` (findings, commit `f79f692`) and `hidden_files/Sweep 2 Fix Pass - 2026-10-19.md` (fixes 1–11 + consolidated redeploy `dpl_7uQq6aq5VMGeH3cDFay4Eq2qhvG6` + independent recheck appended).

### The named Help route (roll-call seat 7, S2, disposition "FIX — build one named help route")

- **Record side:** the Fix Pass states, in its Out-of-scope section: *"Roll-call §5 items 11–12 of the sweep report (help route build, signup redirect, S3/S4 batch, Eric-gated items) were NOT in this fix order and are untouched."* The records therefore claim **open**, not done.
- **Live side (this lane, today):** `GET /help → 404`, `GET /faq → 404`, `GET /support → 404`, `GET /contact → 404` (each 20,530 B — the custom 404 page). Source agrees: no `help/`, `faq/`, `support/`, or `contact/` directory exists under `webapp/app/`. The only support surface remains the footer mailto (`HereToHelp@thepreventiondesk.com`, present in live home SSR).
- **Verdict: records and live AGREE — item is genuinely OPEN.** Not a records-truth contradiction; carried as open S2 **FE7-02**.

### Preview signup-confirmation redirect (roll-call seat 5, Platform & Ops, S2)

- **Record side:** Sweep #2 seat 5 — *"a new user who clicks the confirmation email lands on the DEV Supabase project's default site URL, off the preview"*; disposition FIX (preview-level redirect/instruction); production redirect remains a sitting hard gate. Fix Pass: untouched (quoted above).
- **Source side (this lane):** `webapp/lib/auth.supabase.ts` `signUp()` (L279–294) calls `sb.auth.signUp({ …, options: { data: { … } } })` — **no `emailRedirectTo` is passed anywhere in the signup or resend paths** (grep: the only `redirectTo` in the file is `requestPasswordReset`, L354, which correctly uses `` `${window.location.origin}/reset-password` ``). With no redirect override, GoTrue falls back to the Supabase project's configured Site URL — exactly the mechanism seat 5 describes. Nothing in source has changed that.
- **Live side:** `GET /signup → 200` but the SSR body is a loading shell ("Loading…" + chrome, script-stripped) carrying **no on-screen instruction** about where the confirmation link lands. (The post-submit "check your email" copy lives in client-rendered states in `webapp/app/signup/page.tsx` L109/L144; fetch-level checks cannot exercise the actual email round-trip or read the DEV project's Site URL setting — that value lives in the Supabase dashboard, not in anything fetchable from the preview.)
- **Verdict: records and live/source AGREE — item is genuinely OPEN**, and the source mechanism confirms the defect is still present, not merely un-redeployed. **FE7-03 (S2).**

### The S3/S4 batch (Sweep #2 §5 fix-order item 12)

- **Record side:** Fix Pass — untouched, same out-of-scope line.
- **Live spot-proof that the batch is still open:** Lane 4's **L4-02 (S3)** — home track card *"FF-I & FF-II — IFSTA, keyed to NFPA 1001"* (banks are keyed to NFPA 1010 (2024); 1001 is only WA's skills-packet layer) — is **still on the live homepage today**: the string `keyed to NFPA 1001` is present in the live `/` payload. One live spot-proof suffices to show the batch has not been swept; the remaining S3/S4 items (L1-02…L6-05, seats 9/18, etc.) were not individually re-censused.
- **Verdict: records and live AGREE — batch OPEN.** **FE7-05 (S3).**

### What the Fix Pass DID close — live agreement spot-check

The Fix Pass's own independent recheck (`hidden_files/sweep2-live/recheck-consolidated.md`) reported 8/9 groups CONFIRMED and one partial (checkout 28/29). This lane re-verified the load-bearing live signals independently and agrees: live CSS chunk has 0 dark blocks + light pin + cream 0 (see §7c), `.tei-move{min-height:var(--tap)…}` with `--tap:44px` in the live chunk, home SSR fragment hrefs (`#start`, `#tracks`, `#tutor-demo`, `#main-content`) all resolve to ids present in the same SSR (L3-02 cure holding), and the voucher checkout — the recheck's one failure — has since changed state (see §7d, FE7-04).

## 7(b) Units + Language Sweep — claimed end-state vs tree at HEAD

Record: `hidden_files/Units and Language Sweep - 2026-10-19.md` (commit `dded5fb`). Five claims spot-checked; **all five CONFIRMED**:

| # | Claim (record) | Tree at HEAD (this lane) | Verdict |
|---|---|---|---|
| 1 | Sole shipped fix: "armour"→"armor" in `files/site/lab.js` + `files/app/lab.js` code comments | `files/site/lab.js:318` and `files/app/lab.js:322` both read `// interruption armor: timers pause when the tab does (A-4)`; no `armour` remains in either file | ✅ CONFIRMED |
| 2 | EX-1: EMT Q118 is the only kg item — stem "weighs 22 kg", junior band "15–30 kg", NOT converted | `webapp/data/questions/emt.json:2230` stem verbatim `A 6-year-old who weighs 22 kg…`; master `files/sample-pack/Free Sample Pack NREMT EMT v1 - DRAFT.md:1604` identical. Estate grep for other narrative kg: none outside the EX-1 band | ✅ CONFIRMED |
| 3 | EX-2: AHA aspirin dose "162–325 mg" NOT converted | `emt.json:183` — `"Chewable aspirin, 162–325 mg"` present verbatim | ✅ CONFIRMED |
| 4 | EX-3: dual-unit thresholds print imperial-first, e.g. FI-II "73.4°F (22.8°C) … 100°F (37.8°C)" | `webapp/data/questions/fi2.json:529` stem verbatim as claimed | ✅ CONFIRMED |
| 5 | Total sweep diff = Brand Playbook +3 lines, lab.js ×2 one-word edits, the record; leaf-diff zero on banks/corpus | `git show dded5fb --stat`: exactly `files/Brand Playbook.md \| 3 +`, `files/app/lab.js \| 2 +-`, `files/site/lab.js \| 2 +-`, + the sweep record itself. Playbook §"Units & Language (Eric, Oct 19, 2026)" present at L65 | ✅ CONFIRMED |

Two inaccuracies inside the record's supporting detail (**FE7-06, S4** — neither touches the end-state):

- Record: *"'Sport Grey' in the Merch Approval Packet (×6)"*. Actual at HEAD: **4 occurrences** (`grep -oi "sport grey"` on `files/Merch Approval Packet - 2026-10-18.md` → 4, at L46, L48, L102, L105). The exception itself is real and correctly left; only the count is wrong.
- Record: *"the only cm/mm in the estate is a print stylesheet technical value: `files/site/styles.css` L446, `@page{margin:18mm 16mm 20mm}`"*. The value is real but sits at **L354** at HEAD (L446 was presumably true in the pre-Visual-Fix file; the D-1 block removals shifted lines). Same rule in `files/app/styles.css:299`, which the record does not mention.

## 7(c) Visual Fix Pass — 4 claims, source + live CSS

Record: `hidden_files/Preview Visual Fix Pass - 2026-10-19.md`. All four claims **CONFIRMED at CSS level** in both source (HEAD) and the live served chunk (`3vceuorv2p9a_.css`, 48,538 B — identical size to the chunk the lane's own recheck examined):

| Claim | Source at HEAD | Live served CSS | Verdict |
|---|---|---|---|
| D-1 dark blocks removed estate-wide | `grep prefers-color-scheme` over `webapp/app/globals.css`, `files/site/styles.css`, `files/app/styles.css` → **0 occurrences** (only dated REMOVED notes remain) | Live chunk: `prefers-color-scheme` count **0** | ✅ CONFIRMED |
| `color-scheme: light` pin | `globals.css:6 color-scheme: light;` · `files/site/styles.css:3 :root{color-scheme:light}` · `files/app/styles.css:3` same | Live chunk contains `color-scheme:light` | ✅ CONFIRMED |
| D-3 track-button fit | All three stylesheets carry `.trackbtn b{font-size:clamp(.6rem,2.8vw,.92rem);letter-spacing:.01em;overflow-wrap:break-word}` (webapp `globals.css:1476`) | Live chunk contains `clamp(.6rem,2.8vw,.92rem)` verbatim | ✅ CONFIRMED (CSS-level; this lane performed no rendered-pixel measurement — the record's own both-schemes captures remain the pixel evidence) |
| D-4 certbar fade | `globals.css:1466` `.certbar{…-webkit-mask-image:linear-gradient(90deg,#000 0,#000 calc(100% - 30px),transparent 100%);mask-image:…}` (`.tabs` same at L1463) | Live chunk: mask-image gradient with `calc(100% - 30px)` present ×4 (`.tabs` + `.certbar`, prefixed + standard) | ✅ CONFIRMED |

Bonus agreement: the Sweep #2 seat-4 cream cure rides the same CSS — live chunk `fffaf0` count **0** and `--paper:#e8ecf0` present.

## 7(d) Lemon Squeezy publish state + stale prices (API, test mode, today)

Connector proof: `lemonsqueezy me` → user "The Prevention Desk", `meta.test_mode: true`. Store 500541.

**EMT Voucher Bundle, product 1448975** — the Fix Pass recheck root-caused its checkout 404 to `status = draft`, and the Fix Pass record still states that as the current state (*"Product 1448975 … sits in the LS TEST catalog as `status = draft` — it was created and priced but never published"*).

- **API today:** `GET /v1/products/1448975` → `"status": "published"`, `"status_formatted": "Published"`, `"test_mode": true`, `"updated_at": "2026-10-19T19:19:15.000000Z"` (= 12:19 PM PDT today — the publish happened today, after the Fix Pass record was written).
- **Live consequence:** the previously-404 buy URL now resolves — `GET https://thepreventiondesk.lemonsqueezy.com/checkout/buy/9bffae41-8388-4fcd-92a4-cbde335321db` → **302 → checkout cart**. The L5-01 class is now 29/29 at fetch level.
- **Verdict: record claiming pending that is actually done = FINDING (FE7-04, S3, records-currency).** The underlying S1 money blocker is *cured* — this is a good-news finding — but as committed at HEAD the Fix Pass record misdescribes the current LS state, and any sitting checklist generated from it would re-chase a closed gap.

**The two stale prices — both STILL stale (records and API agree; carried as FE7-01, S2):**

| Item | Ruled | LS API today | Site prints | Evidence |
|---|---|---|---|---|
| Systems Bundle variant | $119 | **$135.00** — variant `2261781`, price `13500`, product `1448965` "Systems Bundle — Inspector I + II Exam Systems" (`status: published`) | $119 | `GET /v1/variants/2261781`; `GET /v1/products/1448965` price `13500` |
| EMT Voucher Bundle variant | $229 | **$259.00** — variant `2261791`, price `25900`, product 1448975 | $229 (live `/products` catalog payload, per the consolidated recheck and unchanged) | `lemonsqueezy variants 1448975` |

Consequence, now sharper than when the voucher product was in draft: **both buy URLs resolve today** (voucher 302 above; systems `…/buy/d4aea3a5-663b-4b82-86e6-caafa05d564c` → 302 → cart), so a test order placed through the preview would charge $135 / $259 against pages that print $119 / $229. Still a sitting LS-pass item per every record — no record claims these fixed — but the publish of 1448975 removed the accidental protection the draft state provided. (Variant-level `"status": "pending"` on both variants is Lemon Squeezy's normal variant state — the published Systems Bundle's variant shows the same value; it is not a draft signal. Product status governs.)

## 7(e) The two stamps

- **Kid-games placement stamp, `fef20b7` — CONFIRMED as claimed.** `git show fef20b7`: commit *"Kid games placement law (Eric, Oct 19, 2026): kid games live only in Kids Corner"* touches exactly the four files its message names — the KC record (`hidden_files/Kids Corner and Fire Prevention Division - Expansion Review - 2026-10-19.md`, +23-line PLACEMENT LAW addendum naming G-1/G-2/G-3/G-5 adopted, G-4 build-last behind the sound gate, "Race the Truck" REJECTED 6–0, zero census at stamping), the Lab concept design §7 one-line boundary pointer, the Navigation design Play & Practice one-line pointer, and the evolution-backlog PF-12 disposition. Message and diff agree.
- **Corner charter stamp, `e059354` = current HEAD — CONFIRMED as claimed.** `git show e059354`: *"Corner charter ruling stamped (Eric, Oct 19 2026): zero commerce governs the SERVED page itself"* — adds the ERIC RULING block (Oct 19, 2026, 12:11 PM PDT widget tap) to `files/Career and Wellbeing Sections - IA and Content Design - 2026-10-17.md` after Gate 8, ratifying the L6-01 shipped state (`54a4414`; recheck: zero commerce strings in served HTML on all three Corner routes) as the permanent bar, plus the matching DISPOSITION line in the Sweep #2 report §6. `git rev-parse HEAD` = `e05935406f95b1c1f198b15a70224085e79d6629`. Message, diff, and the Sweep #2 report's §6 disposition text all agree.

## Open-items truth table (Part 7 summary)

| Item | Record claims | Live / source / API today | Agree? | State |
|---|---|---|---|---|
| Help route (seat 7, S2) | Open — "NOT in this fix order… untouched" (Fix Pass) | `/help` `/faq` `/support` `/contact` all 404; no source route | ✅ | **OPEN** (FE7-02) |
| Signup confirmation redirect (seat 5, S2) | Open — untouched; production redirect = sitting hard gate | `signUp()` passes no `emailRedirectTo`; live /signup SSR has no instruction copy | ✅ | **OPEN** (FE7-03) |
| S3/S4 batch (§5 item 12) | Open — untouched | L4-02 "keyed to NFPA 1001" still on live home | ✅ | **OPEN** (FE7-05) |
| Eric-gated items (seats 1, 3, 15, 16 claims) | Open, gated | Not re-litigated by this lane; nothing in source/live contradicts "still gated" | ✅ | OPEN (unchanged) |
| JIT voucher rehearsal (seat 10) / NVDA walk date (seat 12) / build queue (seats 13–20) | Open / sitting / queued | No contradicting evidence found; not independently exercisable at fetch level | ✅ | OPEN (unchanged) |
| Sweep #2 fixes 1–11 (L5-01 code, L6-01, cream, L3-01, crew, L6-03, L2-01/02, L3-02, L6-02, L1-01, PF records cure) | Done + independently rechecked (8/9 groups CONFIRMED, checkout 28/29) | This lane's spot re-verification agrees (live CSS markers, TEI rule, home fragments, corner/legal per recheck record) | ✅ | DONE (checkout now 29/29 — see next row) |
| Voucher Bundle LS publish (Fix Pass gap) | Record states product 1448975 `draft`, buy URL 404s, cure = publish at sitting | API: `published`, updated 2026-10-19T19:19:15Z; buy URL 302 → cart | ❌ **CONTRADICTS** | **DONE, record stale** (FE7-04) |
| Systems Bundle price (seat 8 / sitting) | Stale: $135 vs ruled $119, sitting item | API variant 2261781 = `13500` | ✅ | OPEN (FE7-01) |
| Voucher Bundle price (seat 8 / sitting) | Stale: $259 vs ruled $229, sitting item | API variant 2261791 = `25900` | ✅ | OPEN (FE7-01) |
| Units sweep end-state | Imperial-first already; 1 comment fix; exceptions EX-1–EX-3 unconverted; leaf-diff zero | 5/5 claims verified in tree + commit diff | ✅ (2 detail errors, FE7-06) | DONE |
| Visual Fix D-1…D-4 | Cured at source, deployed in consolidated redeploy, CONFIRMED by own recheck | Source 0 dark blocks + pins + clamp + masks; live chunk carries every marker | ✅ | DONE |
| Kid-games stamp `fef20b7` | Placement law stamped in 4 files | Commit exists; diff matches message | ✅ | DONE |
| Corner charter stamp `e059354` | Ruling stamped in charter + Sweep #2 §6 | HEAD commit; diff matches message | ✅ | DONE |

---

# PART 8 — PERFORMANCE / BASICS (live preview)

## (i) Dead-link / anchor census — CLEAN-ZERO

Extracted every `href` from the live home + 25 major routes (`/`, `/products`, all 9 cert desks, `/profession`, `/legal`, `/departments`, `/officers`, `/calculators`, `/practicals`, `/lab`, `/start-here`, `/one-pager`, `/kit/ff1`, `/kit/fi2`, `/app` + 3 app pages): **59 distinct internal hrefs; 57 non-asset routes fetched — every one returned 200; non-200 count = 0.** Separately probed expected-absent routes are listed under (ii)/§7a and are not link targets. Anchor check on home SSR: fragment hrefs `#start`, `#tracks`, `#tutor-demo`, `#main-content` — **all four ids present in the same SSR** (0 dead fragments). Disclosure: the scripted census's first pass hit client-side read timeouts on 7 large pages (status 0, no response) — each was re-fetched individually with curl and returned 200 with full metadata (below); the timeouts were this lane's fetch client, not server errors, and are not counted as site failures. Assets spot-checked: `/og-image.png` 200, `/favicon.ico` 200, `/app/icon-192.png`, `/app/icon-512.png`, `/app/favicon.png`, `/app/apple-touch-icon.png` all 200.

## (ii) 404 behaviour — CLEAN

`GET /this-route-does-not-exist-xyz123` and `/nonexistent-abc` → **HTTP 404** (not a soft-200) with the custom page: title *"Page not found — The Prevention Desk"*, heading *"404 — not at this Desk / That page isn't here"*, recovery copy + full chrome, and `X-Robots-Tag: noindex` on the error response. Bare prefixes `/cert`, `/practice`, `/kit` also 404 (already recorded as L3-09 S4 in Sweep #2; unchanged). `/api/qotd` 404s while the real route `/api/qot
...[truncated 4216 chars]