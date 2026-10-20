# Android Readiness Pack — 2026-10-18

*Prepared Oct 18, 2026, under Eric's order: "Start getting it ready to be on android. Get it all ready." DOCS + VERIFICATION ONLY — no code changed, no pipeline run, no accounts created, nothing purchased, nothing submitted. Everything that can be readied before the domain flip is readied here; everything that cannot is in §5 with its trigger.*

*Verification basis: the baked app view at `~/workspace/tmp-build/views/app/` (bake of Oct 19, 2026, 03:28 — the current baked payload), the brand kit at `files/brand/`, the webapp migrations, and Google Play / Chrome requirements re-checked on the web Oct 18, 2026 (sources in §7).*

---

## 0. The path — verified, not re-decided

| Link in the chain | Record's assumption | Verified status |
|---|---|---|
| Android first, via TWA of the live PWA | Yes | ✅ Stands. The domain must be live first — Play validates the app against the live domain via Digital Asset Links (Launch Sitting Checklist line 49). |
| TWA target URL | `https://thepreventiondesk.com/app/` | ✅ Pinned. The baked app is a self-contained PWA whose manifest scope is `./` (resolves to `/app/`), so the TWA wraps exactly this origin path. |
| Developer account | Google Play **personal** account (sole proprietor) | ✅ Stands — and because it is personal and newly created, the closed-test gate applies (next row). |
| Closed test before production | ≥12 testers × 14 consecutive days | ✅ **Confirmed by Google's own help page**: personal accounts created after Nov 13, 2023 must run a closed test with **a minimum of 12 testers opted in continuously for at least the last 14 days** before applying for production access. Sharper than the record's phrasing — see Flag F-2. |
| Production review | ~7 days typical | ⚠️ Estimate only. Play publishes no guaranteed review time; new-app reviews commonly run about a week and can run longer. Plan on the record's ~3–4 weeks domain→Play-live; do not promise a date. |
| Eric's taps | $25 one-time · identity verification · final submit | ✅ Stands — sequenced in §4 (two small additions: the package-name confirmation and the SHA-256 fingerprint hand-off). |
| Apple | Deferred to first monthly review | Unchanged by this pack. iPhone users use the PWA install path meanwhile. |

---

## 1. Installability verification — the baked app as it stands

### 1.1 Web app manifest — ✅ VERIFIED (byte-level)

The baked `manifest.webmanifest` (identical to source `files/app/manifest.webmanifest`, diff-verified) reads:

```json
{
  "name": "The Prevention Desk — Exam Prep App",
  "short_name": "Prevention Desk",
  "description": "ICC & NFPA exam prep: games, timed tests, and study systems for fire inspectors, firefighters, and EMTs.",
  "start_url": "index.html",
  "scope": "./",
  "display": "standalone",
  "background_color": "#F7F4EE",
  "theme_color": "#B3271E"
}
```

| Requirement | State | Evidence |
|---|---|---|
| `name` present | ✅ | "The Prevention Desk — Exam Prep App" |
| `short_name` present | ✅ | "Prevention Desk" (15 chars — fits launcher labels) |
| `start_url` inside scope | ✅ | `index.html` under scope `./` → `/app/` when served at the pinned target |
| `display: standalone` | ✅ | Required for a full-screen TWA presentation |
| `theme_color` | ✅ | `#B3271E` = Ember, the brand palette value; also set as `<meta name="theme-color">` in the baked `index.html` |
| `background_color` | ✅ | `#F7F4EE` = Paper, the brand palette value (splash background) |
| Icons linked from every app page | ✅ | `<link rel="manifest" href="manifest.webmanifest">` present across the baked app pages |

### 1.2 Icons — ✅ VERIFIED (files opened; real pixel dimensions, not manifest claims)

| File (in the bake) | Declared | Actual | Purpose | Verdict |
|---|---|---|---|---|
| `icon-192.png` | 192×192 | 192×192 RGBA, 6,952 B | `any` | ✅ Meets the 192 minimum |
| `icon-512.png` | 512×512 | 512×512 RGBA, 20,032 B | `any` | ✅ Meets the 512 requirement; also the Play hi-res icon source (§2.3) |
| `icon-maskable-512.png` | 512×512 | 512×512 RGB, 12,324 B | `maskable` | ✅ A dedicated maskable-purpose icon exists — required for the TWA to present cleanly under Android's adaptive-icon masks |
| `apple-touch-icon.png` | — | 180×180 RGB | iOS home screen | ✅ Bonus; keeps the deferred-Apple path warm |

> **Measurement correction (Oct 19, 2026, overnight rotation — Checker C-3 finding ND-2):** the byte sizes / color modes in the table above (and in §2.3's hi-res row) are pre-C4-re-cut values. Measured on the current baked files: `icon-512.png` 512×512 RGBA, **14,137 B** · `icon-192.png` 192×192 RGBA, **3,935 B** · `icon-maskable-512.png` 512×512 **RGBA, 13,125 B** · `apple-touch-icon.png` 180×180 **RGBA**. All dimensions still meet requirements; the art is the C4 simplified cut (icon-512 is a resize of `files/brand/logo-compact.png`; favicon/logo-mark are byte-identical to the C4 masters).
| `favicon.png` / `logo-mark.png` | — | 800×800 RGBA | browser / brand | ✅ `logo-mark.png` is byte-identical (sha-256 match) to the brand kit's `files/brand/logo-mark.png` |

Icon art is the B-system mark per the Team Brand Decision (B-primary for large formats; the Play icon at 512 px is a large format). The sub-48 px Bc-compact rule governs in-page favicon use, not the store icon. (Mark correction, Oct 19, 2026: the B system was retired the evening of Oct 19; the current mark is C4 Shield + Bay Door, simplified cut below 48px. The B-system icon lines in this pack are pre-retirement history; store/app icons are re-cut from C4 at packaging — see hidden_files/Logo Redesign - 2026-10-19.md.)

### 1.3 Service worker — ✅ VERIFIED (source read in the bake)

`sw.js` (version stamp `pd-20261019-app`, registered on window load from every app page):

- **Scope:** default scope = the directory the script is served from → `/app/` at the pinned target. Every app page and asset lives under that scope; nothing the TWA needs sits outside it.
- **Install:** precaches the full app shell (all pages, scripts, styles, manifest, icons) into a versioned cache; the encrypted vault files (`vault.js`, `vault.enc.json`) are cached *tolerantly* — a missing optional file can never fail the install. The ciphertext is safe to cache; the key never ships (F3 posture, unchanged).
- **Activate:** deletes every older cache version, claims clients — updates roll cleanly.
- **Fetch:** GET-only, cache-first with network fill (successful network responses are added to the cache), and an **offline fallback to `index.html`** — the app never shows the browser's offline page. Non-GET requests (account/API calls) bypass the worker entirely, so nothing about sign-in, grading, or checkout is ever served stale from cache.
- **Offline behavior:** the demo, games, glossary, and saved study state work offline from the shell + on-device storage; account-synced features resume when the connection returns. This matches the promise printed in the app's own install-help card.

### 1.4 TWA readiness

| TWA requirement | State |
|---|---|
| Installable PWA (valid manifest + SW + HTTPS) | ✅ Manifest/SW verified above. HTTPS arrives with the domain (Vercel) — deploy-day property, §5. |
| Maskable icon ≥512 | ✅ §1.2 |
| Lighthouse performance ≥ 80 on the wrapped content (Chrome's TWA quality criteria — TWAs must meet PWA installability **and** load fast; content failing the criteria can be denied entry) | ⏳ **Cannot be measured pre-domain** — a Lighthouse score is only meaningful against the live URL on the real host. The pre-domain mitigations are already in place (fully static shell, precached assets, no framework runtime in the app payload). Measurement is a deploy-week gate — §5, G-3. |
| Digital Asset Links verified | ⏳ §1.5 — drafted below; finalizable only after the Play app exists (needs the app-signing fingerprint) and the domain serves HTTPS. |

### 1.5 Digital Asset Links — exact draft, one slot open

Deploy-day placement: **`https://thepreventiondesk.com/.well-known/assetlinks.json`** — at the **domain root**, not under `/app/` (Android only ever looks in `/.well-known/` on the host). In our stack the domain serves the webapp, so the file ships as a static file in the webapp's public root at deploy. Serving rules (Android Developers documentation): content-type `application/json`, over HTTPS, **reachable with no redirects**.

```json
[{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": {
    "namespace": "android_app",
    "package_name": "com.thepreventiondesk.app",
    "sha256_cert_fingerprints": [
      "<<< SLOT — Play APP SIGNING key certificate SHA-256, copied from Play Console at account/app creation >>>"
    ]
  }
}]
```

- **Package name: `com.thepreventiondesk.app`** — reverse-domain of the owned domain, `.app` suffix. This name is chosen the moment the app entry is created in Play Console and **can never be changed afterward** (a wrong name means abandoning the listing and starting over). It appears in Eric's tap list (§4, tap 2) for his confirmation before he creates the entry.
- **Why the SHA-256 slot cannot be filled today — two independent reasons:**
  1. *The fingerprint does not exist yet.* With Play App Signing (mandatory for new apps), Google holds the final signing key. The fingerprint that belongs in this file is the **app signing key certificate's** SHA-256, which only exists after Eric creates the developer account and the app entry; Play Console shows it under **Release → Setup → App signing** (and provides a ready-made Digital Asset Links snippet on that page — copy from there, it is authoritative). The locally generated *upload* key's fingerprint is a different value; putting it here alone is the classic cause of a TWA that falls back to showing a browser bar.
  2. *There is no live host to verify against.* The domain is not deployed yet, so the file cannot be served or validated. Verification (fetch the live URL, confirm 200 + JSON + no redirect, then confirm the TWA opens full-screen with no address bar on a real device) is a deploy-day check.
- **Belt-and-suspenders at deploy:** the fingerprints array accepts multiple values — at packaging time, include the app-signing fingerprint (required) and, during testing, the upload-key fingerprint as a second entry so locally built test packages also verify (Chrome's TWA guidance recommends exactly this for debugging).

---

## 2. Play listing draft — ready to paste

*All copy checked against Desk claim law: no "the only," no pass guarantees, no readiness/pass predictions, no fabricated proof, no urgency mechanics. Tagline is the standing T2. Prices are stated structurally (one-time terms) without printing figures that could drift — the listing is not a price surface.*

### 2.1 Store listing fields

| Field | Draft (paste-ready) | Check |
|---|---|---|
| **App name** (≤30 chars) | `The Prevention Desk` | 19 chars ✅ |
| **Short description** (≤80 chars) | `Firefighter, EMT & fire inspector exam prep: questions, sims, games, a tutor.` | 77 chars ✅ (counted) |
| **Default language** | English (United States) — en-US | |
| **App category** | Education | |
| **Tags** | Education | |
| **Contact email** | HereToHelp@thepreventiondesk.com | Public business contact of record ✅ |
| **Website** | https://thepreventiondesk.com | Live at deploy |
| **Privacy policy URL** | **https://thepreventiondesk.com/legal** | ✅ Page exists — verified in the baked site views (`legal.html`, "Privacy, Terms & Refunds") and as the webapp `/legal` route. The account-deletion wording Flag F-4 required is on the page — closed Oct 18, 2026 (see §6, F-4). |

### 2.2 Full description (≤4,000 chars — draft ≈1,900)

> The Prevention Desk — exam prep for the fire service, built by working professionals and grounded in the code.
>
> Find it fast. Know why. Walk in ready.
>
> Practice for Firefighter I & II, Driver/Operator, ICC Fire Inspector I & II, NFPA Certified Fire Inspector, NREMT EMT, and HazMat Awareness & Operations — with original questions written to the official exam blueprints and the governing standards. No dumps, no recycled exam questions, and no guaranteed-pass promises. Every answer carries its source citation, so you can check the reasoning yourself.
>
> WHAT'S INSIDE
> • A free diagnostic and a free 15-question sample for every cert — see where you stand before you spend anything.
> • A timed Exam Sim that behaves like the real thing — 50 questions, Fire Inspector II, at real Exam 67 pace: silent while you run, the clock keeps running, full review when time expires.
> • Practice drawn from each cert's full bank, reshuffled every run, with domain scoring and a weak-spot report.
> • A miss-deck that keeps the questions you missed in rotation until they stick.
> • The Interactive Training Lab: labeling drills, practicals study sheets, and the ERG lookup drill for HazMat.
> • Games and flashcards for short study sessions, plus the Daily Size-Up — one question a day.
> • Ask the Desk — a tutor grounded in our own reviewed explanations and citations, scoped to the certs you study.
> • A study plan built around your exam date, with progress saved to your account across devices.
>
> FREE TO START
> The diagnostics and samples are free. A free account unlocks more practice; PLUS adds the full game suite, the 50-question Exam Sim (Fire Inspector II, at real Exam 67 pace), and the archives. Study packets (Guides and Exam Systems) and PLUS are sold on our website at one-time prices — PLUS is a one-time term, never an auto-renewing subscription.
>
> BUILT ON A SIMPLE RULE
> Training never stops, and looking out for each other is part of the job. The app includes the Mental Health Corner — free support resources for first responders. Nothing is sold there, ever.
>
> The Prevention Desk is not affiliated with ICC, NFPA, or NREMT. Study material is educational; your adopted code edition and your AHJ's amendments govern your work and your exam.

*Note the interplay with Flag F-1: this copy already describes purchases as happening "on our website," which is the consumption-model wording. If the packaging decision (§6, F-1) goes the other way, this paragraph is the one place listing copy changes.*

### 2.3 Graphic assets

| Asset | Requirement (Play, re-checked Oct 18, 2026) | Our file | Verdict |
|---|---|---|---|
| Hi-res icon | 512×512, 32-bit PNG, ≤1 MB | The baked `icon-512.png` — 512×512 RGBA, 20,032 B, B-system mark | ✅ Ready |
| Feature graphic | 1024×500, JPEG or 24-bit PNG (**no alpha**) | `files/brand/feature-graphic-1024x500.png` — measured **1024×500, RGB (no alpha channel)**, 42,939 B | ✅ Ready — dimensions and format both exact |

### 2.4 Screenshot plan (captured post-domain, before the closed track opens — §5, G-4)

Specs (Play, re-checked): JPEG or 24-bit PNG, each side 320–3,840 px, **phone: minimum 2, maximum 8**. Plan the full 8 — the first three carry the listing.

**Phone set — 1080×1920 (9:16), in this order:**
1. **Home** — today's Daily Size-Up + the free diagnostic card (the hook: free, useful, now).
2. **A sample question** with its source-citation chip visible (the trust artifact).
3. **Exam Sim mid-run** — question, clock running, no feedback (the "behaves like the real thing" shot).
4. **Run readout** — score, domain split, interpretation block (the artifact a run leaves you with).
5. **Interactive Training Lab** — a labeling drill in progress.
6. **Ask the Desk** — a tutor answer with its citation.
7. **Play & Practice** — games + flashcards shelf.
8. **Library / profile** — progress, miss-deck, Desk Marks (the come-back loop).

**Tablet sets — same eight screens, responsive captures:** 7-inch at 1200×1920 and 10-inch at 1600×2560. Tablet screenshots are optional for publishing but required for tablet-store presence ("Designed for tablets"); upload at least the first four in each set.

**Capture method:** from the live `https://thepreventiondesk.com/app/` after the domain flips — real device or emulator at the exact resolutions, clean status bar, signed into the demo account in member state. Screenshots must show the app as distributed, so capture happens **after** the Flag F-1 packaging decision (it can change which purchase surfaces appear in-app).

### 2.5 Content rating (IARC) — drafted answers from the app's actual content

| Questionnaire area | Drafted answer | Basis in the actual app |
|---|---|---|
| Violence | None depicted. Educational text describes fire/EMS emergency scenarios; no graphic imagery. | Banks and scenarios are text + generated diagrams/illustrations. |
| Sexual content / nudity | None. Anatomy study uses clinical system diagrams (skeleton, airway). | Anatomy Lab packs. |
| Fear / horror | None. | — |
| Drugs | Educational references only: EMT-administered medications (aspirin, epinephrine, oxygen, glucose, nitroglycerin) taught in a clinical exam-prep context. No depiction of illegal drug use. | EMT bank + Med Kit content. |
| Alcohol / tobacco | No promotion or depiction as products; any mention is educational context only. | — |
| Gambling | None. | — |
| Profanity | None — study text is professional. | — |
| User interaction | Users can send questions to the business (tutor, question flags, contact). **Users cannot interact with each other; no user content is shared publicly.** | Tutor + flag + contact surfaces, per the built product. |
| Location | The app does not collect or share user location. | §2.6. |
| Digital purchases | Yes — digital study content is available for purchase (final wording follows the Flag F-1 decision). | — |
| Health content | Educational health-related study material and a free first-responder mental-health **resources directory**. No diagnosis, no treatment, no personal health data collected. Play Console may additionally present its health-apps declaration — answer it with exactly this at submission (§5, G-7). | Corner + EMT content. |
| **Expected outcome** | **Everyone** (IARC) — an expectation from these answers, not a promise; the issued rating is whatever the questionnaire returns. | |

### 2.6 Data safety section — drafted answers, exact against the built stack

*Basis: webapp migrations 0001–0010 (tables actually created), the app's `analytics.js` loader as baked, and the Legal page's own promises. Play's definitions: transfers to service providers acting on our behalf are not "sharing"; nothing here is sold or shared for a third party's own use.*

**Data collected** (only when the feature is used — free samples run with no account; saving is the member act):

| Play data type | Collected | Purpose | Exact basis |
|---|---|---|---|
| Email address | ✅ Yes | App functionality, account management | Supabase Auth account creation; also the Desk List signup the Legal page describes. Never sold, rented, or shared (Legal page promise). |
| User IDs | ✅ Yes | App functionality | Account ID tying entitlements, attempts, and library to the buyer. |
| Purchase history | ✅ Yes | App functionality | `orders` + `entitlements` written by the checkout webhook. **Card numbers are never seen or stored by us** — the checkout partner is merchant of record (Legal page). |
| App interactions + other actions (learning data) | ✅ Yes | App functionality, analytics (internal) | `attempts` / `attempt_answers` (answers + scores), `exam_run_state` (saved runs), `grade_marks`, `member_favorites`, `member_dates`, question flags. The Learning Loop reads aggregates only. |
| Other messages | ✅ Yes | App functionality | `tutor_conversations` / `tutor_messages` (questions a user types into Ask the Desk), question-flag text, support email. |
| App activity (page-view/event counts) | ✅ Yes — from launch | Analytics | Cookieless GoatCounter counting. **Verified in the baked `analytics.js`: the loader is DORMANT (code empty) until launch — today it makes no network calls and collects nothing.** When live: page paths + named funnel events, aggregate only — by design it never sends user IDs, answers, or free text (documented in the file header). |
| Location (precise or approximate) | ❌ No | — | Nothing in the stack requests it. |
| Contacts, photos, files, calendars | ❌ No | — | **No upload surface exists anywhere in the app** (independently attested in the ED-5 evidence pack). *Scope note (Oct 19, 2026, Hunt 3 H3-13): true of the app as built through Profile Wave P2. The post-launch Profile P3 Ingestion wave adds the app's first upload surface (profile photo + resume vault) — when P3 ships, this row must be re-drafted the same cycle (Keeper re-check hook: any P3 build record re-opens this section).* |
| Health & fitness data | ❌ No | — | The Corner is a read-only resources directory; nothing is collected there. |
| Financial info beyond purchase history | ❌ No | — | See card note above. |
| Device IDs / advertising IDs | ❌ No | — | No ads anywhere in the product. |
| Web browsing history | ❌ No | — | — |

**On-device data (not "collected" while it stays on the device):** the PWA keeps offline progress in local storage (`localStorage` study state — verified in the baked `app.js`). It transmits nothing unless the user signs in and saves, at which point the server copy is the learning data declared above.

**Data shared:** None — for any third party's own purposes. Hosting/database (Supabase), the checkout merchant of record (Lemon Squeezy), and email delivery process data on our behalf as service providers.

**Security practices (as the form asks):**
- Data encrypted in transit: ✅ (HTTPS everywhere; account data behind Supabase Auth + row-level security).
- Users can request data deletion: ✅ — in-app account deletion is built (`/profile` → DeleteAccount → `POST /api/account/delete`; deletion cascades across attempts, run state, favorites, dates, and grade marks — migration 0010 carries the cascade) with production proof scheduled in the launch hard gate. The *web* deletion-request path Play also requires is live: the Legal page carries it on both surfaces (static `legal.html` + webapp `/legal`, byte-identical) — Flag F-4, closed Oct 18, 2026 (see §6, F-4).
- Independent security review: answer **No** (an external assessment is gated to the Bureau console under ED-5; do not claim one for the consumer app).

### 2.7 Remaining listing mechanics (drafted, entered at console setup)

- **Target audience:** drafted as **18 and over** — recommendation, Eric's confirmation at console setup (§4, tap 4). Rationale: accounts + purchasing sit at the center of the app. The trade-off is recorded honestly: Eric wants high-school students *interested in the field* to find us — they still can, on the open web PWA with its free samples; the Play audience declaration governs the store listing, and choosing 18+ keeps the listing out of Play's child-safety/Families policy regime. If Eric prefers 13+, the listing must be re-checked against those policies before submission.
- **App access (reviewer credentials):** Play requires working credentials for sign-in-gated apps. Plan: the team test account created during the launch hard gate (PLUS + entitlements) is supplied in the App access section at submission (§5, G-5).
- **Ads declaration:** "No ads" — true of the product.
- **News app / government app declarations:** No / No.
- **COVID / health declarations:** only as §2.5's health row requires.

---

## 3. Closed-test plan — 12+ testers, 14 continuous days

### 3.1 The rule, precisely (Google Play Console Help, re-checked Oct 18, 2026)

At the moment Eric **applies for production access**, at least **12 testers must be opted in and must have been opted in continuously for the preceding 14 days**. Two consequences the plan is built around:

1. **A late joiner doesn't count.** A tester who opts in on day 10 has 4 days on day 14 — the group only satisfies the rule when 12+ testers each have a full, unbroken 14 days *at application time*.
2. **An opt-out breaks that tester's streak.** Recruit a buffer: **invite 18–20, land 15+ opted in inside the first 48 hours**, so dropouts can't pull the count under 12. Testers must actually accept the opt-in and install (addresses on a list count for nothing); Google also weighs genuine engagement when it reviews the production application — a silent install farm is not a test.

### 3.2 Roster strategy — named sources only (no invented people)

| Source | Who | Why them | Count target |
|---|---|---|---|
| **Launch waitlist #1** | **Codie Harrington** — Boeing fire-inspector coworker, preview viewer, first committed buyer on record, already gave the Desk its first review as a labeled preview tester | First invite, day 0. Working inspector = a real quality signal, and she has already tried to create an account on the preview | 1 |
| **First Reader circle** | The 3–5 candidates Eric selects under `files/First Reader Program.md` — people actually studying for (or recently passed) FI-I, FI-II, CFI, or EMT, drawn from the students he taught (~14 years) and inspectors he works alongside | They are already being asked for honest eyes on the sample pack; the closed test is the same ask on the real app. **Names are Eric's to supply** — the program file deliberately leaves selection to him | 3–5 |
| **Preview circle** | The people who already received the password preview from Eric | They have context, devices, and a reason to return; Codie is the named member of this circle | 2–4 |
| **Academy / department contacts** | Eric's own network: Sno-Isle TECH teaching years, Fire Districts 17 & 22, and the training-officer relationships behind the officer door / Bureau Bridge outreach | Working firefighters, EMTs, and training officers are the app's real users; two or three officers testing also warms the Bridge conversation. Recruited by Eric personally, per the standing rule that he sends asks under his own name | 4–8 |
| **Buffer rule** | Total invited 18–20 across the sources above | Holds ≥12 continuous through normal attrition (§3.1). If the opted-in count is under 15 at hour 48, a second wave goes out **immediately** — not on day 10, when it can no longer mature in time. | |

*Every invitation is sent by Eric himself (standing rule: nothing goes out under his name without his tap). Play Console generates the opt-in link; Eric shares it. No tester is promised anything but early access and a straight ask for honest feedback.*

### 3.3 Recruitment message — drafted for Eric to send

> I'm launching The Prevention Desk — exam prep for firefighters, EMTs, and fire inspectors (original practice questions, everything cited to the code). Before the Android app can go public, Google makes new developers run a two-week closed test with real users, and I'd rather have real fire-service people than strangers.
>
> What it involves: I'll send you a Google Play link. You tap it, accept the test, and install the app (it's the study app itself — free diagnostics and samples for every cert, and it works offline). Use it however you'd actually study over the next two weeks — a few sessions is plenty. The one thing that matters for Google's count: please stay opted in for the full two weeks (don't uninstall or leave the test early — that restarts my clock, not just yours).
>
> What I want back: honest feedback. What's accurate, what's confusing, what's missing, what would make you actually pay for it. Corrections are worth more than compliments. Send it however you like — reply here or email HereToHelp@thepreventiondesk.com.
>
> No cost, nothing to buy during the test. Thanks for helping me get this right.

### 3.4 The 14-day clock plan (Day 0 = the day the domain flips and the account can be created)

| When | Step | Owner |
|---|---|---|
| Deploy day (sitting) | Domain live → hard gate passes → **Eric creates the Play account (§4, taps 1–2)** → team builds the TWA from the live URL (must target API level 36 — Flag F-3) → assetlinks.json finalized (Eric's tap 3) and verified on a real device: full-screen, no browser bar | Eric + team |
| Day 0 | Closed track created; TWA uploaded; listing assets (§2) entered; tester email list loaded | Team |
| Day 0–1 | Eric sends the §3.3 message + opt-in link to the full roster (18–20) | Eric |
| Hour 48 checkpoint | Count opted-in + installed. ≥15 → on plan. <15 → second wave same day | Team counts, Eric sends |
| Days 1–14 | Testers use the app as they study. Feedback lands (§3.5). Any crash-on-launch or sign-in blocker is a same-day fix + new upload to the closed track (uploads do **not** reset the tester clock — the clock counts opted-in testers, not builds) | Team |
| Day 14 | Confirm ≥12 testers at a continuous 14 days | Team |
| Day 15 | **Eric applies for production access** — application answers drafted from the real test record (what was tested, what feedback arrived, what changed because of it); listing already complete (§2) | Eric taps; team drafts |
| ~Day 15–22+ | Play production review (~7 days typical, not guaranteed). On approval, Eric's final submit releases to production (§4, tap 5) | Play, then Eric |
| **Total** | **≈3–4 weeks after the domain flips** — matches the sitting checklist's standing estimate. The 14 days cannot start before the account + live domain exist; nothing in this pack pretends otherwise. | |

### 3.5 Feedback — collection and where it lands

- **Channels:** replies to Eric's message · email to HereToHelp@thepreventiondesk.com · the in-app **Flag this question** control (feeds the SME queue via `question_flags`) · Play Console's own tester feedback on the closed track.
- **Landing:** every item is logged to the **evolution backlog** under a closed-test heading; the **Keeper weekly digest** carries the roll-up (Learning Loop §5c pattern — aggregate patterns, never a tester's private data). Accuracy corrections route SME → fix → re-verify like any bank correction, and the tester who sent one is credited in the updates log (First Reader Program rule).
- **Production-application answers** are drafted from this record — Google asks how the app was tested and what feedback showed; the honest log *is* the answer.

### 3.6 Exit criteria — production application is filed only when ALL hold

1. ≥12 testers opted in continuously for the preceding 14 days (Console's own count).
2. Zero unresolved crash-on-launch, sign-in, or data-loss reports from the test.
3. TWA verified full-screen (asset links live and matching) on at least two real devices.
4. Offline shell confirmed: app opens and the demo/games/glossary work with the connection off.
5. The Flag F-1 payments decision is implemented in the packaged build (not pending).
6. Listing (§2) complete in Console, including the privacy URL and the F-4 deletion line live on the Legal page.
7. Production-application answers drafted from the §3.5 log.

---

## 4. Eric's taps — the only steps that are his, in order

*Everything not on this list is team work. Eric performs every sign-in, payment, and identity step himself; no credential is ever supplied by the assistant.*

| # | When | Tap | What he sees | What he sends back / does |
|---|---|---|---|---|
| 1 | Deploy day | **Create the Google Play developer account (personal)** and pay the **$25 one-time** registration fee; complete Google's **identity verification** (government ID, in Google's own flow) | Play Console sign-up under his own Google account; fee at checkout; identity-verification prompts | Nothing to send back — he confirms "account is open." (Account type must be **Personal** — that choice is what makes the §3 closed test mandatory.) |
| 2 | Same session | **Create the app entry** and confirm the package name | Console asks for app name (`The Prevention Desk`), default language (en-US), app/game (App), free/paid (Free) — and the package name is set from the build we upload: **`com.thepreventiondesk.app`** | He confirms the package name reads exactly `com.thepreventiondesk.app` before the first upload — **it can never be changed later**. |
| 3 | After the team uploads the first build | **Copy the SHA-256 fingerprint** from Play Console → **Release → Setup → App signing** (the *App signing key certificate* row; the page also offers a ready-made Digital Asset Links snippet — copy that too) | A fingerprint string like `AA:BB:…` and a JSON snippet | He pastes both back to the team → we finalize `assetlinks.json` (§1.5) the same day. |
| 4 | While the closed test runs | **Review the listing + two confirmations**: (a) the target-audience call — drafted **18+** (§2.7); (b) the Flag F-1 payments decision if the manager hasn't already closed it under his Oct 18 ruling | The §2 draft in Console, pre-filled by the team | His yes/edits in chat. Nothing publishes on this tap — the listing only goes live with production. |
| 5 | After Play approves production access + review | **Final submit**: release the production build | Console's release review screen | His tap on "Release." This is the only irreversible store step, and it happens ~3–4 weeks after the domain flips — not launch week. |

---

## 5. Gap list — what cannot be readied before the domain, and its trigger

| # | Item | Why it can't be done today | Trigger |
|---|---|---|---|
| G-1 | **assetlinks.json finalized + served** | Needs the app-signing SHA-256 (doesn't exist until the Play app is created) and a live HTTPS host to serve/verify it | Eric's taps 1–3 on deploy day |
| G-2 | **TWA package built** (Bubblewrap/PWABuilder from the live URL) | Play validates the package against the live domain; the generator must run against the real manifest at the real origin — and must emit **target API level 36** (Flag F-3) | Domain live |
| G-3 | **Lighthouse performance ≥80 measured** (TWA quality criteria) | Only meaningful against the live URL on the production host | Domain live; measured deploy week, before the closed track opens |
| G-4 | **Screenshots captured** (§2.4) | Must show the app as actually distributed, incl. the F-1 decision's effect on in-app purchase surfaces | Domain live + F-1 decided; before closed track opens |
| G-5 | **Reviewer/demo account credentials** for Play's App access section | Must be a real account on the production stack with PLUS + entitlements | Launch hard gate (team test accounts are created there) |
| G-6 | **The 14-day closed-test clock** | Cannot start before the account + live domain + uploaded build all exist | Day 0 per §3.4 |
| G-7 | **Console-final declarations** — data safety entry, IARC questionnaire run, health-apps declaration if presented, production-application answers | Entered in Console at setup; the *answers* are fully drafted in §2.5–2.6 and §3.5 — only the typing waits. Production answers additionally need the real test record | Console setup (deploy week); production answers at Day 15 |
| G-8 | **F-4 legal-page deletion line live** (Flag F-4) | ✅ CLOSED Oct 18, 2026 (`5664855`, Doctrine Fix Pass): the web deletion path is live on both Legal twins (static `legal.html` + webapp `/legal`), byte-identical, finder-verified | No action — the listing's deletion URL (`thepreventiondesk.com/legal`) points at a page that carries the path |

---

## 6. Flags — where Play's current requirements differ from the record's assumptions

**F-1 ⚠️ THE BIG ONE — Play's Payments policy vs. the app's web checkout links.**
The record's plan wraps the live PWA as-is. The PWA contains buy buttons that lead to our Lemon Squeezy checkout. Play's Payments policy (primary source, §7) states that apps distributed on Play must use Google Play's billing system for digital goods, and that — outside narrow exceptions — **an app may not lead users to another payment method, including via in-app links, buttons, or calls to action to a webpage**. Chrome's own TWA criteria state that **all content in TWAs must comply with Play policy, including payments**. So "wrap everything, checkout links included" is a rejection/removal risk, not a formality. Three honest options, for a manager/Eric decision **before the TWA is packaged** (the choice changes what the packaged build shows — and which screenshots get captured):
- **(i) Submit as-is.** Fastest; risks rejection or later enforcement. *Not recommended.*
- **(ii) Consumption model (recommended default).** Inside the Play-distributed app, purchase calls-to-action and checkout links are not presented; copy may say — without a direct purchase link — that packets and PLUS are available on our website (the policy's own FAQ blesses exactly this pattern for consumption-only apps). Members who bought on the web sign in and use everything in the app. Lemon Squeezy remains the only checkout; no second commerce stack is built. Cost: a build variant of the app shell for the Play package, and in-app revenue discovery runs through the website.
- **(iii) Play Billing via the Digital Goods API.** In-app purchases become Play products. This contradicts the standing LS-only commerce ruling, adds a second entitlement/reconciliation stack, and is a large build. *Not recommended; listed so the option set is complete.*
*Timing note: Google has been rolling out alternative-billing and external-offer programs in some regions under court-ordered changes (secondary reporting, Jun 2026). If a compliant link-out program covers us at packaging time, option (ii)'s restrictions could relax. Do not plan on it — verify in Console at packaging.*

> **Correction of record (Oct 18, 2026) — see the Doctrine Audit, §6b.** This flag's premise ("Play policy bars links to non-Play checkout") predates the June 30, 2026 rule change and no longer states Play's policy. Corrected rule: Play's service fee is **10% on the first $1M of annual earnings regardless of billing method**, plus a **5% billing fee only when Play Billing processes the payment**; external purchases owe the 10% service fee plus transaction reporting from **Oct 1, 2026**. The Desk's adopted model — **consumption** (no purchase CTA, no checkout link in the app) — owes Google **$0**, per Eric's store ruling of Oct 18, 2026; option (ii) above is therefore the adopted path, and Play Billing / link-out remain shelved options, not obligations. The fee structure is carried in the Currency Register as row **PLAT-PLAY-01** (Keeper's quarterly watch, next due 2027-01-18).

**F-2 — The closed-test rule is sharper than "14 consecutive days."** Google's wording: the 12+ testers must be opted in **continuously for the 14 days immediately preceding the production application** (§3.1). A plan that recruits slowly across the two weeks silently fails. The record's ~3–4 week total still holds — but only with the §3.2 front-loaded recruiting and buffer. (Source: Play Console Help, §7.)

**F-3 — Target API level 36 is now mandatory for new submissions.** Since **Aug 31, 2026**, new apps and updates must target Android 16 (API 36) or Play rejects the upload — *including the first closed-test upload*. The record never mentioned API level (the TWA was "prepped from the live URL"). Current Bubblewrap/PWABuilder tooling targets API 36; an older cached template targeting 35 would bounce. Verify `targetSdkVersion 36` in the generated bundle before the first upload. (Source: Play Console Help, §7.) Related Android-16 note from the same change: raising the target mid-test does **not** reset the 14-day clock — the clock counts testers, not builds.

**F-4 — The Legal page deletion line: ✅ CLOSED Oct 18, 2026 (Doctrine Fix Pass, `5664855`).** Play's account-deletion policy requires **both** an in-app deletion option (**✅ built** — profile → DeleteAccount → `/api/account/delete`, cascade-verified) **and a web link in the Data safety section where users can request deletion**. The line is live on both twins: the static `legal.html` and the webapp `/legal` page both carry the web account-deletion path (sign in → Delete Account on the profile page; can't sign in → email HereToHelp@thepreventiondesk.com), byte-identical on the two surfaces and finder-verified. (As first written on Oct 18 this flag read "zero mentions of deletion" — true that morning, cured the same day; Hunt 3 (H3-12, Oct 19, 2026) caught this pack still asserting the pre-cure state.) What remains is only the sitting's production proof of deletion (launch hard-gate item, A-5 stored-state standard). The listing's deletion URL field points at `https://thepreventiondesk.com/legal` — the page says it.

**F-5 — Review time is an estimate, and the production *application* is a second gate.** The record's "~7 days review" is typical, not promised; and before review there's the production-access application itself, which asks how the app was tested and judges tester engagement (Google's help page). The §3.5 feedback log exists partly to answer it honestly.

**F-6 — Things the record assumed that check out exactly:** the $25 one-time personal-account fee and identity verification (Eric's taps) · the privacy-policy URL living on the site's legal page (exists in both bakes) · the feature-graphic size 1024×500 and a 512 icon existing in the brand system (both measured, §2.3) · tester recruiting starting the day the account exists (it must — §3.1) · Play live ≈3–4 weeks after the domain (holds under §3.4).

---

## 7. Sources (checked Oct 18, 2026)

- **Closed-test requirement (primary):** Play Console Help — "App testing requirements for new personal developer accounts" — https://support.google.com/googleplay/android-developer/answer/14151465 (12 testers, opted in continuously for the last 14 days, production features disabled until met).
- **Target API level (primary):** Play Console Help — "Target API level requirements for Google Play apps" — https://support.google.com/googleplay/android-developer/answer/11926878 (from Aug 31, 2026: new apps/updates target API 36).
- **Payments policy (primary):** Play Console Help — "Understanding Google Play's Payments policy" — https://support.google.com/googleplay/android-developer/answer/10281818 and the Payments policy page https://support.google.com/googleplay/android-developer/answer/9858738 (billing requirement; the prohibition on leading users to other payment methods; the consumption-only FAQ wording).
- **Digital Asset Links format + Play App Signing fingerprint location:** Android Developers — "Configure website associations" — https://developer.android.com/training/app-links/configure-assetlinks (multiple fingerprints supported; with Play App Signing the correct fingerprint — and a ready-made asset-links snippet — is in Play Console under Release → Setup → App signing / App integrity); Chrome for Developers TWA guidance — https://developer.chrome.com/docs/android/trusted-web-activity/android-for-web-devs (signing vs. upload key distinction).
- **TWA quality criteria:** Chromium Blog — TWAs must meet PWA installability criteria and a Lighthouse performance score of 80, and all TWA content must comply with Play policy including payments.
- **Listing asset specs (secondary roundups of Play's published specs, cross-agreeing):** icon 512×512 32-bit PNG ≤1 MB · feature graphic 1024×500 JPEG/24-bit PNG no alpha · phone screenshots 2–8, sides 320–3,840 px · 7″/10″ tablet sets for tablet presence · app name ≤30 chars · short description ≤80 · full description ≤4,000 (capgo.app and appdesigns.click 2026 listing guides).
- **Closed-test mechanics (secondary, consistent with the primary):** opt-in + install is what counts; opt-outs break a tester's streak; recruit above the minimum; raising targetSdk mid-test doesn't reset the clock (ontest.app; primetestlab.com; dev.to explainers, Oct 2026).

*End of pack. Next action sits with the launch: when the domain flips, §3.4 Day 0 begins and §4 is Eric's whole part in it.*
