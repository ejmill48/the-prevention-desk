# App Store Readiness — Android and Apple — 2026-10-17

**Status: PREP ONLY.** No developer accounts created, no money spent, no submissions, no store contacted. Prepared under Eric's directive of Oct 17, 2026 ("Ill want the app on android and apple"), which supersedes his Oct 16 ruling that Apple stays web-install-only.

**Eric's sequencing ruling (Oct 17, 2026, as updated):**

1. **Google Play (TWA) is the only store submission sequenced after the domain goes live.**
2. **The Apple App Store submission is DEFERRED pending evidence:** 30 days of post-launch traffic data (device/OS share from the Learning Loop) reviewed at the first monthly review. iPhone users are covered at launch by the PWA install path. The Capacitor feasibility work in §3 is complete and on the shelf so the later decision is instant — it is a decision file, not a scheduled build.
3. The iOS PWA install-quality fixes in §2 are launch-scope either way, because the PWA *is* the iPhone product at launch.

Evidence base: the baked app at `~/workspace/tmp-build/views/app/` (bake of Oct 17–18, HEAD fdcee9e + eb8721c), sources in `files/app/`, the Security & Tier-Integrity audit (`Audit - Security Tier Integrity - 2026-10-17.md`), the App Excellence Round report, the Launch Sitting Checklist, and current Google Play / Apple policy as verified Oct 17, 2026 (sources at the end).

---

## 0. The one architecture fact that decides everything

A TWA or a store wrapper can only wrap a URL that is itself an installable, HTTPS-served PWA. Today there are two candidate surfaces, and they are not equivalent:

- **The baked static app** (`files/app/` → `views/app/`) **is a complete PWA today**: manifest, icons, service worker with a full offline precache, install prompt handling, and install-help copy. It is the surface every prior plan (Sitting Checklist, App Excellence Round) means by "the live PWA."
- **The webapp** (Next.js, which is what the production domain serves at its root) **is not a PWA at all today**: `webapp/public/` contains only `og-image.png` — no manifest, no service worker, no icons, and no install metadata in `app/layout.tsx`.

**Consequence:** before any packaging starts, the Coordinator must pin the TWA target URL in writing. The workable options are (a) wrap the app surface where it is publicly hosted (e.g. `thepreventiondesk.com/app/`), or (b) add a PWA layer to the webapp first (a separate build: manifest route, service worker, icons, install UX — none of it exists yet). Option (a) matches every existing launch document; option (b) is unscoped work. This dossier audits option (a), the baked app, and flags (b) as the cost of changing the target. Either way, packaging can only happen **after sitting step ⑤** — Digital Asset Links validation requires `thepreventiondesk.com` live over HTTPS, serving `/.well-known/assetlinks.json`.

A second consequence rides with option (a): whatever URL the TWA points at is what every Play user gets. That makes the Security F3 gate (§1.3) a hard precondition, not a hardening nicety.

---

## 1. Android — Google Play via TWA

### 1.1 Baked PWA vs. TWA prerequisites (verified against the bake, Oct 17)

| Prerequisite | State in the bake | Verdict |
|---|---|---|
| Web app manifest present and linked | `manifest.webmanifest` linked from all 8 pages | ✅ |
| `name` / `short_name` | "The Prevention Desk — Exam Prep App" / "Prevention Desk" | ✅ (name is 34 chars — over Play's 30-char app-title limit; the Play *listing title* must be a shortened variant, e.g. "The Prevention Desk" — listing copy decision, not a manifest change) |
| Icons 192 + 512 (`purpose: any`) | `icon-192.png` is exactly 192×192; `icon-512.png` exactly 512×512 | ✅ |
| Maskable icon | `icon-maskable-512.png`, 512×512, mark inside the safe zone (App Excellence Fix 1–2) | ✅ |
| `display: standalone` | Set | ✅ |
| `theme_color` / `background_color` | `#B3271E` / `#F7F4EE` (brand Ember / Paper) | ✅ |
| `start_url` / `scope` | `index.html` / `./` (relative — resolves correctly under the app's host path) | ✅ |
| Service worker with offline cache | `sw.js` precaches the full shell (pages, data, banks, icons, manifest); runtime cache + offline fallback; cache name date-stamped by the bake | ✅ |
| Install prompt handling | `beforeinstallprompt` captured in `app.js`; "Download the app" button falls back to the install-help card | ✅ |
| HTTPS | Not yet — domain still parked; lands at sitting step ⑤ (Vercel) | ⏳ sequencing |
| Digital Asset Links (`assetlinks.json`) | Cannot exist until the domain is live and the Play app record + signing key exist | ⏳ sequencing |
| Manifest `description` currency | Still reads "ICC and NFPA exam prep for fire inspectors…" — predates the FF-I/EMT main-track ruling | ⚠️ copy fix (one line in `files/app/manifest.webmanifest`; align with the site manifest's broader wording) |

Bubblewrap or PWABuilder can generate the TWA project from the live URL once the domain is up; both are run by the team, not Eric. Play App Signing is mandatory for new apps (Google holds the app signing key; the team generates and safeguards an upload key — the keystore and its passwords are credentials: Secure Vault storage, never in the repo).

### 1.2 What the TWA serves — restating the wrapper honestly

A TWA is not a copy of the app; it renders the live site in a full-screen Chrome Custom Tab shell. Every Play user therefore receives exactly what the wrapped URL serves at that moment — including anything that URL exposes to a plain browser. There is no "app-only" version of the content. That is why §1.3 gates the submission.

### 1.3 ⚠️ HARD GATE — Security F3 (blocks public distribution until resolved)

The Security & Tier-Integrity audit's F3 (HIGH), re-judged in the fix round as **partially fixed**: the user-facing tier switcher is gone from the shipped pages (verified in the bake; app tests now assert its absence), **but the baked app still ships keyed bank data client-side behind UI guards**. Verified directly in the current bake:

- `bank.js` ships `TBANK` — timed-bank questions with the answer key inline (`"a":0` index on every item) to any visitor who opens the file.
- `diagdata.js` and `qotd-pool.js` (332 KB) ship the diagnostic/QOTD pools with answer data on the same terms.
- The UI locks are presentational: a "locked" PLUS deck is a lock card rendered over data the browser already has.

Audit wording (fix round): *"F3 PARTIAL — the static app still ships keyed bank data (bank.js TBANK + qotd-pool.js) behind UI guards by architecture → the app must not go public as a store app until PLUS data is withheld or session-gated."*

**Gate, stated as a launch condition:** the TWA submission waits until one of the audit's two remedies is built and re-verified — (a) PLUS/keyed data withheld from the public app payload (visitor/member data only in the shipped files), or (b) the app served session-gated so keyed files require an entitled session. This is a build + cross-verification job for the Coordinator to dispatch; it is **not** optional polish, and the Play timeline in §1.5 starts only after it clears. (The hosted preview artifact Eric has seen is his private preview — this gate is about *public store* distribution.)

### 1.4 Play listing assets — what exists vs. what is still needed

| Asset (Play requirement) | Exists today | Still needed |
|---|---|---|
| App icon, 512×512 PNG | ✅ `icon-512.png` (also the listing icon source) | — |
| Feature graphic, 1024×500 (required) | ❌ Not in brand or social files | Compose from brand kit (shield mark + heat gradient; `logo-horizontal.png` 1400×267 and `banner-youtube-2560x1440.png` are usable source art, wrong aspect) |
| Phone screenshots, 2–8 (min 320px/side) | ❌ No product screenshots exist anywhere in `files/` | Capture 4–6 from the live app on a real Android device after the domain is up (home, diagnostic + Desk Check result, a game, flashcards, library). Zero can be captured honestly before the app is publicly reachable |
| Short description (≤80 chars) / full description (≤4,000) | Draftable from existing copy (one-pager + Playbook) | Write at packaging time; no pass-rate/guarantee claims (Proof Plan §4 red lines apply to store copy too) |
| Privacy policy URL (required) | ✅ `legal.html` — "Privacy, Terms & Refunds" page exists on the site | Confirm its live URL at deploy; the same URL serves Apple if that day comes |
| Data safety section | Facts known (email via accounts, payments via Lemon Squeezy as merchant of record, GoatCounter analytics) | Fill the form at submission; declarations must match the privacy policy text |
| IARC content rating questionnaire | — | Complete at submission (education app, no objectionable content expected) |
| App access / review credentials | E2E test accounts exist in the dev stack only | Create a reviewer demo account on the production system at submission |
| Category / contact email | Education; HereToHelp@thepreventiondesk.com | — |

### 1.5 Eric's taps and the realistic Play timeline

Eric's taps (his account, his identity, his payment — team preps everything else):

1. Create the Google Play developer account — **$25 one-time**, government ID for **identity verification**, and **device verification** (Play Console app on his Android phone). The business is a sole proprietorship, so this is a **personal** account (an organization account would require an LLC + D-U-N-S number; neither exists).
2. Later: review the finished listing and tap **Submit** on the production application/release (the team's standing rule: he submits).

**The timeline fact the old plan missed:** personal developer accounts created after Nov 13, 2023 **cannot go straight to production**. Google requires a **closed test with at least 12 opted-in testers for 14 consecutive days**, then a production-access application (review typically ~7 days or less). Testers who drop out stall the clock. Recruiting the 12 is a team prep item (Desk List / First Readers / personal network — Codie Harrington is already buyer #1 on the waitlist) and should start the day the account exists, in parallel with the F3 fix — the closed test can run on the TWA build while listing assets are finished.

**Realistic Play timeline from domain-live (step ⑤):**

| Phase | Duration | Notes |
|---|---|---|
| F3 remedy built + cross-verified | Team build time (gate) | Submission clock does not start before this |
| Account + identity/device verification | ~1 day typical (can stretch if documents are re-asked) | Eric's taps |
| TWA package (Bubblewrap/PWABuilder) + assetlinks validation | ~1 day of team work once the domain is live | Needs the Play app record to exist for the signing-key fingerprint |
| Closed test (12 testers × 14 days) | **14 days minimum, hard floor** | Runs parallel with listing-asset finishing |
| Production application + review | ~7 days typical | Google may ask follow-up questions about the test |
| **Total, realistic** | **≈3–4 weeks after the domain is live** | Not a launch-week item; the old checklist's "expect review to take days" understated this for a new personal account — corrected here |

---

## 2. iOS — PWA install quality (the iPhone product at launch)

Because Apple is deferred (§3), **the PWA install path is the iPhone launch product** — Share → Add to Home Screen. Audited against the current bake, page by page (all 8 pages share the same head pattern). What works, then the gap list.

**Already right:** `theme-color` (#B3271E) on all 8 pages; an install-help card on all 8 pages whose iPhone instructions are present and accurate ("tap **Share** → **Add to Home Screen**" — verified verbatim in the bake); no `target="_blank"` anywhere (0 hits) and no external or parent-directory links in app navigation (only Google Fonts loads external), so in-app navigation stays inside the standalone window once installed; the service worker and offline shell are the same files Android uses — a home-screen install on iOS gets the offline demo, games, and flashcards.

### Gap list (file-level fixes for a Coordinator-dispatched pass)

| # | Gap | Evidence in the bake | Fix |
|---|---|---|---|
| G1 | **No `apple-touch-icon`** on any page | 0 hits for `apple-touch-icon` across all 8 baked pages. Without it, iOS builds the home-screen icon from a page screenshot | Generate a dedicated **180×180 PNG, flattened (no alpha)** from the shield mark on Paper (iOS rounds corners itself; transparent corners render black). Add `<link rel="apple-touch-icon" href="apple-touch-icon.png">` to the head of all 8 pages in `files/app/*.html` **and** the app template in `~/workspace/tmp-build/gen_qotd.py` (line ~22 — it emits qotd-archive's head), then re-bake. The App Excellence Round's go-live list item 5 proposed pointing at `icon-192.png` instead — workable fallback, but 192 is RGBA and off-size; a purpose-built 180×180 flattened icon is the correct asset and costs minutes |
| G2 | **No `apple-mobile-web-app-capable`** (nor the modern `mobile-web-app-capable`) | 0 hits on all pages. This meta is what makes the home-screen launch open full-screen standalone instead of in a Safari tab | One line per head, same files as G1: `<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">` |
| G3 | **No `apple-mobile-web-app-status-bar-style`** | 0 hits | Add `<meta name="apple-mobile-web-app-status-bar-style" content="default">` (or `black-translucent` paired with G4). Same files |
| G4 | **Viewport lacks `viewport-fit=cover`; CSS has zero safe-area insets** | All 8 pages: `content="width=device-width,initial-scale=1"`. `styles.css`: 0 hits for `safe-area`. The fixed `.bottomnav` (styles.css line 94, `position:fixed;bottom:0`) and the body's 64px bottom padding take no account of the iPhone home-indicator area | Viewport → `width=device-width,initial-scale=1,viewport-fit=cover` (all heads, incl. gen_qotd template). In `files/app/styles.css`: `.bottomnav a` bottom padding → `calc(11px + env(safe-area-inset-bottom))` and body `padding-bottom` → `calc(64px + env(safe-area-inset-bottom))`. Harmless on Android/desktop (inset = 0 there) |
| G5 | **No splash screens** (`apple-touch-startup-image`) | 0 hits | **Absent — and not worth generating for launch.** iOS falls back to a plain background-colored launch (manifest `background_color` Paper #F7F4EE governs Android; iOS uses the page background). A full startup-image set means ~10 device-size media-query variants of a branded splash — real polish, zero functional value, and it must be regenerated on any brand change. Recommendation: skip at launch; revisit only if the Apple decision (§3) goes ahead, when the Capacitor shell provides a native splash properly |
| G6 | **Standalone-mode link behavior** | Verified clean (see "already right") — no fix needed | Re-verify after any navigation change; keep the no-`target=_blank` rule for app pages |
| G7 | **Install-help copy exists but buries the iPhone path** | The card (all 8 pages) leads with Android/Chrome and puts iPhone second in the same paragraph | Minor copy reorder for iOS user agents is possible in `app.js` (show the visitor's own platform first) — optional, low value; the text itself is accurate as written |
| G8 | **Manifest description stale** (shared with §1.1) | "…exam prep for fire inspectors" | Same one-line fix in `files/app/manifest.webmanifest` |

G1–G4 are the launch-relevant set: together they are the difference between "Add to Home Screen gives a screenshot icon that opens in Safari" and "a real icon that opens a full-screen app that doesn't hide its nav under the home indicator." All are small, mechanical, and provable by a re-bake + app-tests run (the suite already asserts PWA facts; add assertions for the new tags in the same pass). Nothing in this section requires any store, account, or spend.

---

## 3. Apple App Store — Capacitor feasibility (DEFERRED by Eric's ruling; decision file)

**Framing per the Oct 17 ruling:** this section exists so that when the first monthly review looks at 30 days of traffic data, the Apple decision takes minutes. Nothing here is scheduled. If the data does not support it, this file is the whole cost of having asked.

### 3.1 What wrapping this app in Capacitor actually entails

Capacitor takes the built web app (the same baked app — Capacitor bundles web assets into a native shell; it does not point at the live URL the way a TWA does) and produces a real iOS project:

1. Add Capacitor to a wrapper project (`@capacitor/core`, `@capacitor/ios`), set the app id (e.g. `com.thepreventiondesk.app`) and app name, point `webDir` at the baked app output.
2. `npx cap add ios` generates the Xcode project (Swift Package Manager is the current default; CocoaPods is legacy).
3. Sync (`npx cap sync`) copies each new web build into the shell — meaning **every content update to the app needs a sync + (for anything beyond pure web assets, or to reach installed users) a store update cycle**. Unlike the TWA, there is no live-URL freshness; the binary is the product.
4. Native configuration the wrapper must carry: app icon set (1024×1024 master, no alpha), a native launch/splash screen, status-bar and safe-area handling (the §2 G4 CSS work transfers directly), and any native plugins chosen for §3.3.
5. Signing: Apple Distribution certificate + provisioning profile tied to Eric's Developer Program membership; uploads to App Store Connect via Transporter/fastlane from the build machine; TestFlight for pre-release testing.

Consequence worth stating plainly: Capacitor converts a website the team can update instantly into an app whose changes move at store-review speed for native changes. That is the structural cost of App Store presence, on top of review risk.

### 3.2 The build-path problem — and its answer

**This VM is Linux. Xcode does not exist for Linux, and iOS builds are impossible without macOS + Xcode** (current Capacitor requires a recent Xcode — Capacitor 8 pairs with Xcode 26). Eric has **no Mac on record**. Options, in order of fit:

| Path | How it works | Cost shape | Fit |
|---|---|---|---|
| **Cloud Mac CI — GitHub Actions (macOS runners)** | Team writes a workflow: on the macOS runner, install Node/Xcode, build the web app, `cap sync`, archive + sign with certificates stored as CI secrets, upload to App Store Connect (fastlane) | macOS minutes bill at ~10× Linux minutes; at this app's build size, a handful of builds/month is small money, but it is a **new spend line — Eric's approval** | ✅ Recommended if the day comes: no hardware purchase, reproducible, team-operated |
| Cloud Mac CI — Codemagic (Capacitor-focused) | Purpose-built Capacitor pipelines, automatic code signing, TestFlight publishing | Free tier exists for small use; paid tiers above it | ✅ Credible alternative; evaluate against GitHub Actions at build time |
| Dedicated cloud build services (Capawesome Cloud / Capgo / Ionic Appflow) | Trigger signed `.ipa` builds from Linux directly | Per-build or subscription pricing | Workable; adds a vendor dependency for a maybe-project |
| Buy/rent a Mac | Mac mini purchase, or MacStadium-style rental | Largest cost; hardware Eric doesn't otherwise need | ❌ Disproportionate unless the business later justifies it |

**Answer: cloud Mac CI is the build path. No Mac purchase is needed or recommended.** The certificates and App Store Connect API keys the CI needs are credentials — Secure Vault / CI-secret storage only, created at build time, not in this prep.

### 3.3 Review risk — Guideline 4.2 and its neighbors (the real Apple question)

**Guideline 4.2 (Minimum Functionality)** is the standing risk for any wrapped website: Apple rejects apps that are "not sufficiently different from a mobile browsing experience" — a webview with an icon is the canonical rejection, and Capacitor wrappers are a known 4.2 pattern. Our honest position:

**Mitigations already true of this app (real, not cosmetic):** full offline study (service-worker shell + on-device data — demo, games, flashcards work with no network); interactive products a browser tab doesn't frame as an app (timed Exam Sim, Member Sprint, six track games, Spot the Violation, Crossword/Word Search); streaks and a readiness dashboard (Desk Check) computed and stored on-device; flashcard piles that persist. This is materially more than a repackaged brochure site — but it is still a WebView UI, and 4.2 calls are reviewer-judgment calls. **The risk cannot be retired on paper; it can only be reduced.**

**Strengthening options if the decision goes ahead** (choose at build time, not now): push notifications (e.g. QOTD reminder — needs a native plugin + a sending service, and is the single most-cited 4.2 satisfier); a native-feeling bottom tab bar (the app already navigates by a fixed bottom nav — the shell should not add a second one); Sign in with Apple is **not** required as things stand (accounts are email/password via Supabase; guideline 4.8 only bites if a third-party/social login is added — adding Google login later would trigger it).

**Two neighboring guidelines the submission design must respect (flagged now so they never surprise):**

- **3.1.1 (In-App Purchase):** digital goods unlocked in the app must be sold through Apple's IAP. Our store sells through Lemon Squeezy on the web. The app design for iOS must not offer in-app purchase links/flows for packets — members sign in and use what they own; buying happens on the website. (US storefront rules on external purchase links have moved since the Epic ruling and must be re-verified at build time; the safe design is no purchase path inside the iOS binary.)
- **5.1.1(v) (Account deletion):** because the app offers account creation (Supabase signup), Apple requires **in-app account deletion** — "email us" does not satisfy it. The webapp has no self-serve deletion flow today; one must exist before an iOS submission. This item is worth building on its own merits regardless (it's also a Play Console expectation for apps with account creation).

Also budgeted at submission: a **reviewer demo account** (App Review requires working credentials with features unlocked — the E2E test-account pattern transfers), App Privacy "nutrition labels" matching the privacy policy, support URL, and iPhone screenshots (6.9″ set; iPad set only if iPad support is declared — simplest is to design for iPhone and declare accordingly).

### 3.4 Apple metadata/asset list (for the decision file)

App name (≤30 chars — same constraint as Play; "The Prevention Desk" fits, the manifest's long name does not) · subtitle (≤30) · description (≤4,000) · keywords (100 bytes) · promotional text (≤170) · 1024×1024 icon, no alpha (derivable from the shield mark; the 800×800 `logo-mark.png` must be re-rendered at 1024, flattened on Paper) · iPhone screenshots 1–10 at 6.9″ (1320×2868) — captured from TestFlight builds on real devices/simulators · privacy policy URL (same `legal.html`) · App Privacy labels · age rating questionnaire · support + marketing URLs · demo account credentials in App Review Information · "What's New" text. None of these exist yet except source art and the privacy page; all are team-prep once a decision lands.

### 3.5 Apple timeline (when, and only when, triggered)

Developer Program enrollment: **$99/year**, Eric's Apple ID + government-identity verification (Apple Developer app), individual enrollment typically clears in ~1–2 days. Then: wrapper build + cloud CI setup (team, days) → TestFlight internal testing → submission → App Review (commonly 1–3 days per round, with a real possibility of a 4.2 round-trip adding a week or more). **Realistic from decision to live: ~2–4 weeks**, dominated by the same unknowns as any first submission. The $99 recurs annually whether or not the app earns — one more reason the traffic-data gate is the right shape for this decision.

---

## 4. Costs + Eric's taps — summary

| Item | Cost | Whose | When | Status |
|---|---|---|---|---|
| Google Play developer account | **$25, one-time** | Eric (his Google account, his ID, his card) | After domain live (step ⑤) | Not started |
| Play identity + device verification | $0 (government ID + his Android phone) | Eric | With account creation | Not started |
| Play closed test | $0 (12 testers recruited by the team) | Team recruits; Eric owns the account | 14 consecutive days, starts once the TWA build exists | Prep item ready to draft |
| Play submission tap | $0 | Eric reviews listing, taps submit | After closed test + production application | — |
| Apple Developer Program | **$99/year, recurring** | Eric (his Apple ID, his identity) | **Only if the 30-day data review says go** | DEFERRED by ruling |
| Apple submission tap | $0 | Eric (App Store Connect) | Only if triggered | DEFERRED |
| Cloud Mac CI (if Apple triggers) | Small per-build cost; possible free tier | Business spend — **Eric's approval at that time** | At Capacitor build time | Not authorized, not needed now |
| iOS PWA gap fixes (§2) | $0 | Team | Launch-scope, independent of both stores | Ready to dispatch |

No other store costs exist in this plan. No account in this dossier may be created by the team on Eric's behalf; both stores' accounts are identity-bound to him personally as a sole proprietor.

---

## 5. Recommendation (implements Eric's Oct 17 ruling)

1. **Android is the store launch.** Sequence, in order: domain live (sitting step ⑤) → **F3 remedy built and cross-verified** (§1.3 — the hard gate) → TWA target URL pinned (§0) → Eric creates the Play account ($25 + verification taps) → team packages the TWA, generates the asset-links file, finishes listing assets → **12-tester closed test starts as early as physically possible** (its 14 days are the long pole) → production application → Eric's submit tap. Realistic live date: **~3–4 weeks after the website launches.** The older checklist wording ("Apple stays web-install; expect Google review to take days") is superseded on both points by this dossier and should be reconciled by the Coordinator.
2. **Fix the iOS PWA gaps (§2, G1–G4) in the launch window regardless of anything Apple-related.** The PWA is the iPhone product for at least the first month and, on the evidence standard Eric set, possibly permanently. These are small mechanical fixes with bake-level proofs.
3. **Apple is an evidence decision, calendared, not a roadmap promise.** At the first monthly review, the Learning Loop's device/OS data answers the only question that matters: what share of real users are on iPhone, and is that share large enough to justify $99/year, a cloud-CI build path, store-review latency on updates, and a standing 4.2 risk? If yes, §3 is the complete starting file (build path = cloud Mac CI; no hardware). If no, iPhone users keep a properly-built PWA install (§2) and nothing was spent.
4. **Two by-products worth doing on their own merits** (Coordinator's call, independent of stores): the self-serve **account-deletion flow** (§3.3, 5.1.1(v) — expected by both stores and by users) and the **manifest description one-liner** (§1.1/§2 G8).

---

## Sources and verification notes

- Bake evidence: `~/workspace/tmp-build/views/app/` inspected directly Oct 17, 2026 — manifest contents, `sw.js` precache list, per-page head census (viewport / theme-color / apple-* counts across all 8 pages), `app.js` install flow + install-help text, `styles.css` fixed-nav and safe-area census, icon pixel dimensions, `bank.js`/`diagdata.js` answer-key formats.
- F3 wording: `hidden_files/Audit - Security Tier Integrity - 2026-10-17.md` (finding table + fix-round §3 re-judgment, verdict "partially fixed").
- Prior plan text: `files/Launch Sitting Checklist.md` (Play/TWA item) and `files/Go-Live and Revenue Outline - 2026-10-17.md` step 9 — both predate the Oct 17 Apple ruling and the personal-account closed-test reality; §5.1 flags the reconciliation.
- Play policy (verified Oct 17, 2026 via Play Console guidance coverage): $25 one-time registration; mandatory identity + device verification; **new personal accounts (post-Nov 13, 2023) must complete closed testing with ≥12 testers opted in for 14 consecutive days before applying for production access**; production-access review typically ~7 days. Organization accounts skip closed testing but require a D-U-N-S number.
- Play listing specs: icon 512×512; feature graphic 1024×500 (required); 2–8 phone screenshots; title ≤30 chars; short description ≤80; privacy policy URL + Data safety + IARC rating all required.
- Apple (verified Oct 17, 2026 via the current Review Guidelines and reviewer guidance): Developer Program $99/year; Guideline 4.2 minimum functionality (repackaged-website rejections; native capability, offline function, and app-like navigation are the recognized satisfiers); 3.1.1 IAP for in-app digital unlocks; 5.1.1(v) in-app account deletion when account creation is offered; 4.8 Sign in with Apple only when third-party login is offered (not our case today); demo account required in App Review Information when login gates content.
- Capacitor: iOS builds require macOS + current Xcode (Capacitor 8 ↔ Xcode 26); building without owning a Mac via cloud Mac CI (GitHub Actions macOS runners ≈10× Linux minute pricing; Codemagic; dedicated cloud build services) is a documented, standard path — Capacitor's own docs note it.

## TWA target-URL pin (Foundation fix loop F-19, Oct 17, 2026)

**PINNED: the TWA wraps the baked PWA at `https://thepreventiondesk.com/app/`
(option (a)).** This is the standing target for the Android packaging pass:
when the domain is live, the TWA is generated against that URL and the Digital
Asset Links file is published at the domain root so the wrapped app opens
full-screen without the browser chrome bar. Packaging itself waits for the
live domain (asset links cannot be verified against a parked domain); the
Play sequence (personal developer account → closed test ≥12 testers × 14
consecutive days → production application) is unchanged. This pin closes
Roll-Up Wave 0 item 5 (Section Completion Reviews — Roll-Up, Oct 17, 2026).

---

## Refresh addendum — Oct 17, 2026 (Wave 1B): §1.3 F3 verdict corrected; §2 iOS gaps closed

**§1.3's F3 verdict is STALE and is superseded by this addendum.** §1.3 records F3 as "partially fixed… the baked app still ships keyed bank data behind UI guards." That was true when written; it is no longer the state. The F3 remedy was **built and signed off** in the Fix Loops (L0 era): paid bank data now ships only inside an **AES-256-GCM encrypted vault with a two-envelope split** — a MEMBER envelope and a PLUS envelope, the PLUS key served only to PLUS-verified accounts; the plaintext app files carry samples only (the f3_guard canary census stands at 418 canaries = 114 member + 304 plus, and plaintext-bank greps of the bake are pinned by regression tests). **The live F3 gate is no longer the bake — it is the launch sitting's production vault-key proof with real member + PLUS accounts** (member account: PLUS content stays locked; PLUS account: unlocks), which sits on the sitting hard-gate list. Any reader using §1.3 for launch sequencing should read this addendum as the current verdict: **F3 remedied in build; production proof owed at the sitting, like the other hard-gate items.**

**§2 iOS PWA gaps — G1–G4 + G8 verified CLOSED on disk Oct 17, 2026 (Wave 1B re-check, by direct inspection of `files/app/`):**
- **G1** — `apple-touch-icon.png` exists in `files/app/`; all 10 app HTML pages carry the `apple-touch-icon` link (grep: 1 per page).
- **G2** — all 10 pages carry `apple-mobile-web-app-capable` (1 per page).
- **G3** — status-bar handling rides with the G2/G4 head work (pages carry the capable metas + viewport-fit; recorded closed with the set).
- **G4** — all 10 pages carry `viewport-fit=cover`; `files/app/styles.css` carries safe-area insets in 2 places (bottom-nav padding and body `padding-bottom: calc(64px + env(safe-area-inset-bottom))`).
- **G8** — manifest description widened, now: "ICC & NFPA exam prep: games, timed tests, and study systems for fire inspectors, firefighters, and EMTs." — no longer inspector-only.

The §2 table's per-gap text is left as written (it is the historical record of the gaps as found); this addendum is the closure record. The remaining store-path items are unchanged: TWA target URL pinned (F-19 note), Play closed-test sequence, Apple decision deferred to the first monthly review on device/OS data.
