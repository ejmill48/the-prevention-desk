# S6 — App & PWA · Section Report — 2026-10-19

**Program:** Full Re-Run Program (charter Oct 19, 2026). **Owning team:** Platform & Ops Manager, Mobile seat. **Fresh-eyes reviewer:** Customer & Community Manager — countersign PENDING (see foot; roll-up "complete" stamp for S6 is blocked until countersigned or dissented, per charter §4).
**HEAD audited:** `d62d738` (charter commit; app/site sources clean at HEAD — `git status` on `files/app`, `files/site/bottomnav.js`, `files/site/qotd-pool.js`, `webapp/public` empty). **Bake audited:** `~/workspace/tmp-build/views/app/` (bake of Oct 19, 2026) + the three site tier bakes for cross-checks.
**Discipline:** read-only except this report. The test battery ran in an isolated copy under `/tmp` (pid-derived dir, sibling `files/` layout preserved, no ports, no dev DB, no build in the main tree, no other lane's process touched).

**Totals: S1 × 0 · S2 × 2 · S3 × 2 · S4 × 1.** All findings fix state **found** (no fix pass was run inside this section).

---

## 1. App test battery — 141/141 ✓ (run, not inferred)

- Harness: `files/app/tests/run-tests.mjs` — pure Node `vm` execution of the shipped scripts + structural checks; no server, no ports, no file writes.
- Run in an isolated copy (`/tmp/pd-s6-full-<pid>/`, full `files/` sibling layout copied, main tree untouched): **exit 0 — "141 passed, 0 failed, 141 total."**
- Control evidence the isolation matters: a first run copying `files/app/` alone scored 136/137 with the single failure `ENOENT … /tmp/site/qotd-pool.js` — the H3-01/H3-02 battery genuinely loads the *site's* QOTD engine as its cross-surface fixture. With the sibling layout present it passes, which is itself parity evidence (§3).

## 2. Parity census — app vs site (sync rule)

| Check | Verdict | Counts / evidence |
|---|---|---|
| Ten renames (573d78d) present in app | **6 present · 3 no-app-surface · 1 gap (S6-4)** | Present, visible: N-1 The Daily Size-Up (app `index.html` ×5, `app.js` ×2, `library`/`pricing`/`profile`/`qotd-archive`/`tutor`) · N-4 The Second Look (`profile.html` export card ×1) · N-6 The Desk List (`library` ×5, `pricing` ×8, `index`/`departments`/`demo`) · N-8 What's in the House (`index.html` ×1) · N-9 The PLUS Bay (`profile` ×2, `library` ×1, `qotd-archive` ×1) · N-10 The Code Watch (`library.html` ×1). No corresponding app surface exists for: N-2 The 8-Week Tour (app has no study-plan page), N-3 Run the Numbers (rename was the site calculators **H1**; app has no Code Calculators H1 — its library calculator cards are titled by standard), N-5 The Riding List (rename was the site crew-seats **H1**; app has no crew-seats page). |
| Old rename strings, visible | **0** | "Question of the Day" in app = 6 lines, all code comments / README / the H3 test fixture's own description — matches the naming build's census claim. "Miss Deck" = 2 lines, both code comments (`app.js:276`, `checks.js:275`); ids/routes unchanged per the rename's own fence. |
| Station line on app home | ✓ | `files/app/index.html` ×1, bake ×1, text identical to site: *"This is the Station — the Desk's home page. Every run rolls out from here, and every page brings you back."* Position verified by offsets: `</h1>` ends 3704 → `station-line` 3720 → lede 3848 (after H1, before lede). |
| SV-1 Home item in bottom nav | ✓ | Site: `bottomnav.js` item array leads `['index.html','🏠','Home']` (unchanged). App: its native `.bottomnav` leads with 🏠 Home → `index.html` on **10/10 source pages, 9/9 baked pages** (`tests.html` is not baked). |
| GOLD-8 paragraph | ✓ | Exactly **1** occurrence, app `demo.html` (source and bake, identical offsets): "Credit where it is due" 7489 < GOLD-8 "And if you paid ahead:" 7779 < "The honest part:" 8226 — the ruled slot. |
| ONE-QOTD law | ✓ | See §3. |
| HereToHelp@ in all app footers | ✓ **10/10** | Every app HTML page carries HereToHelp@thepreventiondesk.com inside its `<footer>` (per-file counts 2–4). Bake: 9/9 baked pages. |
| Corner / Help Now — native + offline | ✓ | Native app page `help-now.html` (9,427 B source / 9,469 B bake); linked from **10/10** app pages (footer "Mental Health Corner →"); listed in the SW **CORE precache** in both source and baked `sw.js` → available offline. No selling on the page: 0 "$" characters; crisis content present (988 ×11, Crisis Text Line 741741 ×4). |

## 3. ONE-QOTD law — same question as web that day; old rotation DELETED

- **Same pool, byte-identical:** source `files/app/qotd-pool.js` ≡ `files/site/qotd-pool.js` — sha-256 `5b2967f03f490ebd…`, 430,865 B, 480-item pool, same `pdQotdFor(day)` derivation (EPOCH 20742 · STEP 89 · N 480) and `pdQotdToday()` on the UTC day number.
- **Same baked today item:** `PD_QOTD_TODAY` (day **20745**) is byte-identical across all four bakes — app / visitor / member / plus (sha-256 `abfc30874fb8…`, 1,189 chars; the EMT anaphylaxis auto-injector item).
- **Old hardcoded 5-question rotation — DELETED, verified absent as a mechanism:** `data.js` and `app.js` define **no** `QOTD` value (grep: `const/var/let QOTD` = 0, `QOTD=[` = 0); `data.js:53` records "no QOTD data lives here anymore" (H3-01); `vault.js:12` records "the old 5-question visitor rotation was removed, H3-01"; the battery's H3-01 assertion (`g.QOTD === null` + cross-engine agreement) passes inside the 141/141. Precision note: individual stem *text* from that era survives inside the separate MINIEXAM / VIOLATIONS demo sets (e.g. the exit-sign item in `MINIEXAM`, independently authored demo content per RC-4) — those are not a daily-question mechanism and no renderer falls back to them.

## 4. PWA state — byte-verified; CB-1 unchanged

- **Manifest:** source ≡ bake, byte-identical (sha-256 `c51b45ffaa4e3334…`, 566 B): `scope: "./"` · `display: "standalone"` · `start_url: "index.html"` (inside scope) · name/short_name present · theme `#B3271E`, background `#F7F4EE`.
- **Icons — real pixel dimensions measured, not manifest claims:** `icon-192.png` 192×192 (any) · `icon-512.png` 512×512 (any) · `icon-maskable-512.png` 512×512 (maskable) · `apple-touch-icon.png` 180×180. All four byte-identical source ↔ bake.
- **Install plumbing:** manifest link + `theme-color` + `apple-mobile-web-app-capable` + touch icon on **10/10** app pages; SW registered on load via shared `app.js:636`.
- **CB-1 — CARRIED S2, state UNCHANGED at HEAD (grade unchanged):** both `build_all.py` copies (tmp-build + `hidden_files/build-tooling/`, line 309) still stamp `pd-` + `strftime('%Y%m%d')` — **date only**. All four baked workers carry today's date-only stamp (`pd-20261019` site tiers, `pd-20261019-app` app) and remain cache-first with no revalidation, so a same-day fix-deploy still does not reach installed users. Source app SW keeps the `pd-app-v1` template the pipeline overwrites. **Fix state: found** (routes to the post-preview fix pass, pipeline lane — unchanged routing).
- **Sitting-checklist check (asked for explicitly): NOT confirmed.** The Launch Sitting Checklist contains no CB-1 line and no live two-deploy SW test (grep: no "CB-1", no service-worker update test). Both live only in the Compat Pass §5 residual and the program charter's carried queue. Recorded as S6-3 below.

## 5. Android readiness claims — re-verified against the pack

| Claim | State at HEAD |
|---|---|
| Package name `com.thepreventiondesk.app` | **Not set — correctly still Eric's Tap 2.** The string exists only in documents (Android Readiness Pack §1.5/§4, App Store Readiness record). No TWA/Bubblewrap/PWABuilder project, config, or manifest in the tree asserts it. |
| `assetlinks.json` correctly ABSENT pre-deploy | ✓ `find` across goal + tmp-build: **0 files**. `webapp/public/` holds only `og-image.png` — the file ships at deploy, after Eric's Tap 3 supplies the Play app-signing SHA-256 (pack §1.5, G-1). |
| TWA target `https://thepreventiondesk.com/app/` | ✓ Consistent with the verified manifest: scope `./` resolves to `/app/` at the pinned target; `start_url` inside scope; standalone. Nothing in the four builds since the pack moved a pack assumption (Compat Pass §3.4 cross-check re-run: holds). |
| Target API 36 | Packaging-day check only — nothing in the estate can confirm or refute it pre-packaging (pack F-3). Unchanged. |
| **Consumption model — NO purchase CTAs in the Play build** | **GATE DOES NOT EXIST YET — see S6-2.** Census below. |

**Buy-CTA census of the app (single shared build — there is no Play variant):**
1. `pricing.html` — rendered **Buy buttons for every product, bundle, kit, crew pack, PLUS term, and owner upgrade**, all wired to `buyItem(this)`. Today `buyItem` is a launch stub: it shows a note ("checkout opens with the store at launch… nothing is charged in this preview") — **no live checkout link exists in the app today**.
2. `pricing.html` — sticky `.homecta` price bar ("Guides $59 · Systems $99 · Bundles from $82 · PLUS from $39" + "Build your own ↓" anchor).
3. `departments.html` — crew cards "See crew packs & buy →" → `pricing.html#crew` (internal door onto the same shelf).
4. `library.html` — kit shelf copy "Buy the Kit…" / "Buy the bundle…" (text doors on locked shelves).
5. Not Desk-goods purchase CTAs (excluded, for the record): "Join free" → `thepreventiondesk.com/signup` (free account creation) on demo/library/pricing; `demo.html` "Buy Exam 66/67 in myICC" (third-party exam purchase guidance); `analytics.js` only *listens* for `lemonsqueezy.com` / `buy.html?item=` link clicks (no such link ships in the app).
**Play-build gate check:** grep for any variant mechanism (`PLAY_BUILD`, `playBuild`, `isPlay`, `BUILD_VARIANT`, build-variant) = **0 hits**. The consumption model currently rests entirely on the pack's packaging-day exit criterion (§3.6 #5) — no code removes these CTAs from a Play build.

## 6. Compat residuals — printed, with named nets, not absorbed ✓

Re-verified at HEAD: the Compat Pass (unchanged since `4ad36f7`) §5 prints all six residuals plainly, each with its catching net, and this section adopts them verbatim rather than re-absorbing them:

1. **Physical iPhone Safari rendering** (layout at real pixels, S2-2 overlap bite, focus-zoom, PWA standalone on notched hardware) — net: sitting-week device checks on a physical iPhone (named sitting item; the Play closed test does **not** cover iOS).
2. **Real Android install / TWA fullscreen** (install prompt, asset-links verification, splash/theme, API-36 packaging) — net: the Play closed test's real devices (≥12 testers × 14 days, pack §3) — the only net that can prove it.
3. **Low-end device performance, incl. vault decrypt** (788 KB AES-GCM on a low-end phone CPU) — net: closed-test device spread + sitting-week checks; no other net exists pre-launch.
4. SW behavior over real time (incl. the CB-1 fix's proof) — net: live two-deploy test in sitting week (see S6-3: not yet on the checklist).
5. Lighthouse ≥80 on the live URL — net: deploy-week gate G-3 (pack §5).
6. Firefox/Edge at real pixels — net: preview captures + closed-test Blink spread; desktop Firefox named as the thinnest net.

Android pack §5 gap list G-1…G-7 likewise stands with its triggers (G-8 closed Oct 18). Nothing in S6's verdicts above should be read as covering any residual item.

**Note (checked, not a finding):** the app pricing page's `.homecta` twin is *not* a CB-2 clone — app `styles.css:614` gives the bar inset-aware bottom padding (`calc(8px + env(safe-area-inset-bottom))`), yielding a small computed clearance over the app bottom nav on notched hardware, where the site twin's bar does not. Real-pixel proof remains owed under residual #1.

---

## Findings register

| ID | Sev | Finding | Fix state |
|---|---|---|---|
| CB-1 (carried) | **S2** | SW cache names stamped with build **date only** (`pd-YYYYMMDD` / `-app`), cache-first, no revalidation → same-day fix-deploys invisible to installed users until the next day's build. Re-verified at HEAD in both `build_all.py` copies (line 309) and all 4 baked workers. Grade unchanged. | **found** |
| S6-2 | **S2** | Consumption model has **no code gate**: the single shared app build carries the full buy-CTA set (§5 census) and zero Play-variant mechanism exists (0 hits), so a wrap-as-is packaging would ship purchase CTAs into the Play build against the adopted model (Eric's Oct 18 store ruling). Mitigants on record: today's `buyItem` is a non-charging launch stub, and pack §3.6 exit criterion #5 gates the production application on the decision being implemented — but the Compat Pass §3.4 line "the Play build still carries no purchase CTAs of its own" does not hold at app-source level and should not be relied on at packaging. | **found** |
| S6-3 | **S3** | CB-1's fix and the live two-deploy SW test are **not on the Launch Sitting Checklist** (no CB-1 / SW-update line exists there); they are carried only in the Compat Pass §5 residual and the program charter queue. The sitting is the last controlled moment before installed users exist — the fix + test should be checklist lines, not queue references. | **found** |
| S6-4 | **S3** | Rename parity gap, N-7 only: the app **has** sample-pack doors (`index.html` "Get the free 15-question sample packs →", `library.html` sample-pack shelf, `pricing.html` Shelf 1) and none carries **First-Due Samples** — the site renamed its sample-pack doors in 573d78d and the app's doors did not ride along, against the sync rule. (N-2/N-3/N-5 are not gaps: no corresponding app surface exists — §2.) | **found** |
| S6-5 | **S4** | Rename remainder in meta only: app `library.html` `<meta name="description">` and `og:description` still read "…fire code glossary, **prevention updates**, F…" (N-10's old name, lowercase, ×2 meta tags). No visible-body remainder. | **found** |

**Signed:** Platform & Ops Manager (Mobile) — S6 owning team, Oct 19, 2026.

**Fresh-eyes countersign (Customer & Community Manager):** **COUNTERSIGNED, Customer & Community Manager** — Oct 19, 2026. I built none of this and re-verified with my own eyes, at HEAD `29e0f31` (report filed at `f2a25e1`):

- **Battery (§1):** re-run independently in my own isolated copy (`/tmp/pd-s6-cc-<pid>/`, full `files/` sibling layout, main tree untouched): **141 passed, 0 failed, 141 total, exit 0** — the 141/141 claim holds, not merely on the owning team's evidence.
- **S6-4 / N-7 (S3) — CONFIRMED:** `grep -r "First-Due" files/app/` = **0 hits** across the whole app tree, while the site carries "First-Due Samples" widely. The app's sample doors exist and carry the unrenamed labels exactly as reported: `index.html` "Get the free 15-question sample packs →", `library.html` `<h2>Sample packs — in your library</h2>`, `pricing.html` Shelf 1 "Free sample packs" — none says First-Due. N-7 is really absent.
- **S6-5 (S4) — CONFIRMED:** app `library.html` lines 3–4 — `<meta name="description">` and `og:description` both read "…fire code glossary, **prevention updates**, F…" — exactly **×2**, meta only, as reported.
- **S6-2 (S2) — CONFIRMED:** my own grep for any Play/consumption build-variant mechanism (`PLAY_BUILD`, `playBuild`, `isPlay`, `BUILD_VARIANT`, `buildVariant`, `PLAY_VARIANT`, `playVariant`) across `files/app`, `files/site`, the build tooling, and webapp source = **0 hits** — no code gate exists. The buy-CTA census holds at source: `pricing.html` wires `buyItem` (×8) behind the non-charging launch stub ("checkout opens with the store at launch… nothing is charged in this preview"), and `departments.html` carries "See crew packs & buy →". The gate rests on the pack's packaging-day criterion only, exactly as S6-2 states.
- **CB-1 (carried S2) — CONFIRMED unchanged:** both `build_all.py` copies (tmp-build + `hidden_files/build-tooling/`, line 309) still stamp `'pd-' + strftime('%Y%m%d')` — date only. All four baked workers at HEAD's bake carry the date-only form: `pd-20261019` (visitor/member/plus) and `pd-20261019-app` (app).
- **S6-3 (S3) — spot-confirmed:** `files/Launch Sitting Checklist.md` contains **0** occurrences of "CB-1" and 0 two-deploy / service-worker-update test lines.
- **Parity spot-check (§2) — CONFIRMED (both offered checks):** Station line — source `files/app/index.html` and the baked app `index.html` are position-identical (`</h1>` at offset 3704, the `station-line` paragraph immediately after it, the lede paragraph following), text byte-identical to the site's line as quoted. SV-1 — all **9/9** baked app pages lead their native bottom nav with Home → `index.html`, and site `bottomnav.js` still leads `['index.html','🏠','Home']`.

No dissent on any claim. Findings stand as graded: **S1 × 0 · S2 × 2 (CB-1 carried + S6-2) · S3 × 2 (S6-3, S6-4) · S4 × 1 (S6-5)**, all fix state **found**.
