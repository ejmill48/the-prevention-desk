# Security F3 Remedy Build — Oct 17, 2026

**Status: BUILT + VERIFIED, working tree only (not committed — Coordinator reviews first).**
Pipeline: `python3 ~/workspace/tmp-build/build_all.py` → **BUILD OK** (site qa green, app tests **51/51**, F1 guard, baked a11y guard, F3 vault bake + F3 guard). Webapp `npm run build` + `npm run lint` green; both new routes request-dynamic (ƒ).

## 1. Inventory — what carried keyed data in the baked app, and what the split does to each

| File (baked app) | What it carried | Disposition |
|---|---|---|
| `bank.js` | TBANK: the 50-question FI-II timed bank **with inline answer keys + rationales** (~9 KB) | Encrypted into `vault.enc.json`. Baked file is now a data-free stub (`var TBANK = null;` + explanatory comment). |
| `qotd-pool.js` | QOTD_POOL: **390 full-bank questions with keys** (332 KB) — the whole corpus in one view-source | Pool encrypted into the vault. Baked file is now the **public engine**: same rotation code, `QOTD_POOL = []`, plus `PD_QOTD_TODAY` = the **single current-day question** (public by design — it is published everywhere daily). Its data-lock="plus" note now says the archive opens with an account. |
| `data.js` | RACER (10, PLUS), VIOLATIONS (6, member), MINIEXAM (10, member), FLASHCARDS (10 card faces incl. PLUS-guarded decks), GLOSSARY (14 definitions, member), TRACKQ (36 track questions with answers, member) | Each const is wrapped in `PD-KEYED` markers in the source; the bake extracts, encrypts, and replaces each with a `null` placeholder, then **proves the redacted file still runs** (public PRODUCTS/pricing/BYOB intact, keyed consts null) before proceeding. |
| `diagdata.js` | The six free 15-Q sample diagnostics **with keys** | **Stays public — deliberately.** The Security audit's own tier inventory ruled this content public-tier: it is the free sample, identical to the cert-page samples published on the site. Allowlisted in the guard. |
| `data.js` QOTD 5-set + catalog/pricing consts | Visitor fallback rotation (5 questions, keys inline) + PRODUCTS/BUNDLES/pricing | Stays public (visitor surface, deliberate — the app's signed-out QOTD fallback). |
| `qotd-archive.html` | ~89 previously-served QOTDs baked as answer cards (each was a prior day's *public* question, but the pile also proves pool membership) | Template changed in `gen_qotd.py`: the baked page is now a **shell** (hero + empty card grid + honest lock card). Post-unlock, `PDVault.renderArchive()` renders the same cards client-side from the decrypted pool, byte-format-compatible with the old bake. |
| `checks.js`, `tests.html`, pages | Logic only | No data; pages gained the `vault.js` script tag (and profile.html an "Unlock my member content" button). |

**Visitor behavior preserved (proven below):** today's QOTD plays, the six free sample diagnostics play, visitor games/demos play, PLUS/member features show the existing honest lock cards.

## 2. Design as built

- **Bake-time encryption** (`tmp-build/vault_bake.mjs`, run inside `build_all.py`'s app bake): loads the freshly-copied app sources in a VM, extracts the 8 datasets with **fail-closed count assertions** (TBANK 50, pool 390, RACER 10, VIOLATIONS 6, MINIEXAM 10, FLASHCARDS 10, GLOSSARY 14, TRACKQ 6×6), encrypts them as one JSON payload with **AES-256-GCM** (12-byte random IV, tag appended to ciphertext — the WebCrypto layout) into `vault.enc.json` (~473 KB), stubs `bank.js`, redacts `data.js` (marker-scoped, verified by re-execution), and rewrites `qotd-pool.js` from `qotd_pool.public_js_source()` (same generator, public variant). Both app ZIPs now pack the **baked** app, never the sources (this also retires the old "app.zip carries no bake stamps" warning).
- **Key handling:** the bake reads `PD_VAULT_KEY` (base64 32-byte) from the environment; absent that, an untracked `tmp-build/.vault-key` file (0600); absent that, it creates that file from the **labeled dev key** — base64(sha256 of a "NOT-A-SECRET" string) — and prints a loud not-production-keyed warning. The dev key is public by construction and documented as a non-secret in three code comments; it exists so the pipeline and local unlock loop work pre-launch. Production generates a fresh random key at the sitting (checklist line added, §5).
- **Unlock** (`files/app/vault.js` → `PDVault`): on load it tries, in order, (a) the IndexedDB cache (`pd-vault-v1`: key + tier + ciphertext — offline study after first unlock), (b) `GET /api/app/unlock` with the app-origin session (followed by fetching `vault.enc.json` and decrypting via WebCrypto, then caching). Decrypted datasets are assigned onto the same `window` globals the app always used, so **no consumer code changed semantics**. The returned tier sets the body's tier class. Locked state = the app's existing lock cards. A `[data-vault-unlock]` retry button sits on the profile visitor card for the sign-in-on-web-then-return flow.
- **Keyed boot ordering:** parse-time consumers were adapted without behavior change: flashcards init moved behind `PDVault.ready` (locked visitors get the honest "Sample flashcards" card as before), glossary render deferred when locked, the test-suite page runs the suite post-unlock and prints "Vault locked — suite not run" otherwise, TBANK consumers (`startDrill`, `startTest`, readiness) null-guarded. Plaintext/source contexts (tests on sources) are detected and boot ready with no network.
- **QOTD freshness:** the app checks its baked today-item against the UTC day; when stale (the normal case for an installed PWA), it fetches the public **`GET /api/qotd/today`** and swaps the item in (only if unanswered). The route serves the canonical `qotdToday()` pick in the pool's wire shape — **proven byte-identical to `qotd_pool.py`'s pick live** (same day number 20744, same EMT stem). PLUS archive cards render post-unlock from the pool; before unlock the archive page shows the lock card.
- **Service worker:** `vault.js` + `vault.enc.json` join a tolerant optional precache (a missing vault file can never fail SW install; the source tree has no vault.enc.json).

## 3. The bake guard, and attacking it

`tmp-build/f3_guard.py` runs inside every build, fail-closed. It requires: a valid AES-256-GCM envelope at `vault.enc.json`; `bank.js` free of TBANK data; `qotd-pool.js` assigning no populated pool; and **zero hits** across the baked app tree for **418 canary strings** — distinctive stems/scenarios/definitions from every keyed dataset, pre-filtered against every legitimately public file (today's question, the free samples, demo/index copy) so a hit is unambiguously leaked paid content. Allowlist: `diagdata.js` (public samples) + `vault.enc.json` (ciphertext) only.

Attack results (on a copy in /tmp, never the real tree):
- Clean copy of the baked app → **exit 0**.
- Planted file containing one canary stem ("After hot work ends, the fire watch must remain at least:…") → **exit 1**, file + canary named, BUILD STOPPED banner.
- `bank.js` swapped back to the plaintext source → **caught** (structural TBANK check + canaries).
- `qotd-pool.js` swapped back to the full-pool source → **caught** (populated-pool check + canaries).
- The shipped app ZIP unpacked and swept: **0 canary hits**; contains `vault.js` + `vault.enc.json`, stub `bank.js`.

## 4. Test results

- **App tests: 51 passed, 0 failed** (43 pre-F3 + 8 new F3 checks): dev-key constant pinned across implementations; six PD-KEYED marker pairs present; vault wiring present in demo/library/SW/pages; a vault envelope encrypted with Node's crypto **decrypts byte-identically through vault.js (WebCrypto)**; **golden scoring**: perfect / zero / deterministic-mixed runs on the decrypted bank score identically to the plaintext bank; wrong key rejected; tampered ciphertext fails GCM auth; vault settles "locked" with no key/cache/endpoint.
- **Baked-app runtime simulation** (VM, page-order load of the actual baked files): visitor's today QOTD returns the correct item from the public engine; offline/no-session → vault "locked", TBANK null; simulated unlock (dev key) → TBANK 50, perfect run grades 100/pass via the app's own `scoreRun`, pool 390, RACER 10, GLOSSARY 14.
- **Full pipeline: BUILD OK** — site qa ALL CHECKS PASSED, F3 vault (8 datasets; TBANK 50, pool 390, TRACKQ 36; 418 canaries clean), F1 guard, baked a11y (104 pages, 136 aria-live ≥ 132 floor), all three ZIPs fresh.
- **Webapp:** `npm run build` green, `npm run lint` green, both new routes ƒ (request-dynamic).
- **Endpoint boot battery** (fresh servers, sequential): dev mode — no cookies **401**; dev session **200 {key = dev key, tier "member"}**; dev session + PLUS entitlement **200 tier "plus"**; malformed entitlement cookie degrades to member (no 500); `/api/qotd/today` 200 with stem identical to the canonical generator. Supabase-simulated mode (unreachable Supabase URL + dummy anon key, no vault key env) — forged `pd_session` + PLUS-claiming `pd_ent` **401**; garbage `pd_sb_token` **401**; no cookies **401**; `/api/qotd/today` still public + identical; `/api/dev/register` **409** (house context).

## 5. Dev vs Supabase behavior of `/api/app/unlock`

Gate order: `getServerAccess()` first (401 signed-out), then key config (503), then `{key, tier}` with `Cache-Control: no-store`.

- **Dev mode** (no Supabase env): identity from the dev cookies per the house trust model; key = `APP_VAULT_KEY` if set, else the labeled dev key. Dev-mode forgery works here **by the documented dev trust model only** — the same model every other dev gate uses.
- **Supabase mode:** identity is verified against Supabase Auth via `pd_sb_token`; **dev cookies are never read** (proven above: a forged PLUS cookie earns a 401, not a key). Key = `APP_VAULT_KEY` only; unset → the key function returns null in this mode (no dev fallback) and the route answers **503** to a signed-in user — fail closed.
- The line for the sitting was added to the Launch Sitting Checklist's hard-gate section: **"F3 unlock key set in Vercel env (APP_VAULT_KEY) + app bake uses the same key (PD_VAULT_KEY) — app unlock proven with a real signed-in account."** (That file only.)

## 6. Residuals — stated plainly

1. **Decrypted data is visible in an entitled user's own browser** (memory, IndexedDB cache, view-source after unlock). Inherent to delivering study content client-side — the same is true of the webapp's own pages. F3's gate was the **public/anonymous payload**, which is now closed: without a session grant there is no key, and without the key the payload is AES-GCM ciphertext.
2. **Any free signed-in member receives the key**, not only PLUS/paid owners. By design: the datasets encrypted together include the member tier's own content (Sprint, track games, glossary, mini-exam are free-account features), and the app's tier split inside is presentational exactly as it was before F3 (the audit's F3 text defines the finding as "keyed bank data public", not the in-app tier presentation). The real money gates — Exam System banks and Sim grading over the full corpus — remain **server-side in the webapp** and are untouched. If the Desk later wants per-tier vaults (member vault vs PLUS vault), the envelope format already supports multiple files; that is a product call, not a security hole in this remedy.
3. **The static SITE bake still carries the full pool in plaintext** (`files/site/qotd-pool.js` powers the site's own QOTD widget) — unchanged, and safe only under the standing F2 regime: bakes are `_PREVIEW_ONLY_DO_NOT_HOST`, the live domain serves the **webapp only**, and the post-deploy 404 proof covers `/app/`. If the static site were ever hosted publicly, it would need the same treatment before that day.
4. **The dev key protects nothing** and must never be mistaken for the production key: the bake prints a warning whenever it is used, and the production key pair is a sitting hard-gate item (§5).
5. The app ZIP change means preview links to the app now serve the vault-locked build — intended. Local development still uses the plaintext sources (tests run 51/51 against them).

**Files changed (working tree, uncommitted):** app — new `files/app/vault.js`; `data.js` (markers only), `app.js` (QOTD fallback), `demo.html`, `library.html`, `tests.html`, `index/pricing/pitch/profile.html` (script tags; profile unlock button), `sw.js`, `qotd-archive.html` (regenerated shell), `tests/run-tests.mjs` (+8 checks). Tooling — new `vault_bake.mjs`, `f3_guard.py`; `build_all.py`, `qotd_pool.py` (`public_js_source`), `gen_qotd.py` (archive template); re-synced to `hidden_files/build-tooling/` (cmp-verified). Webapp — new `lib/vault.server.ts`, `app/api/app/unlock/route.ts`, `app/api/qotd/today/route.ts`. Docs — Launch Sitting Checklist hard-gate line (one file).

---

## Correction addendum — Oct 17, 2026 (post cross-verification; original text above stands as written)

Appended after the independent cross-verification
(`Security F3 Cross-Verification - 2026-10-17.md`) and the Coordinator
correction pass that closed its findings. Three corrections to this report:

**(a) §6.3 was understated — the full site-side plaintext inventory.**
§6.3 named only `files/site/qotd-pool.js`. The verifier's sweep established
the complete site-side surface: (1) `qotd-pool.js` — 332,587 B baked, the
full 390-question pool with keys; (2) `timed-bank.js` — the full 50-question
FI-II timed bank WITH keys (50 `"a":` entries); (3) `flashcards.html` —
stems + explanations of 89 bank questions, **19 of which are NOT in the
free sample set**. All three are unchanged in the sources and safe only
under the F2 regime (preview-only bakes, live domain serves the webapp
only, post-deploy 404 proof at the sitting). One containment gap the
verifier found in that regime is now FIXED: the site+app ZIP previously
packed its site half from the `files/site` **sources** — production
robots.txt ("Allow: /"), CSP `_headers` with no X-Robots-Tag, no preview
marker. `build_all.py` now packs that ZIP's site half from the **baked
visitor view** (preview marker, Disallow-all robots, X-Robots-Tag) like
every other ZIP, and all three preview ZIPs carry a `README-INTERNAL.txt`
at their root ("INTERNAL PREVIEW — contains full question banks for review
only. Do not host publicly, do not share the link. Production serves the
webapp only."). Verified on the correction-pass bake: site half of the
site+app ZIP shows the marker file, Disallow-all robots, and the
X-Robots-Tag header block.

**(b) §6.4 / the dev key, stated plainly.** The labeled dev key is public
by construction — it is derived from a published NOT-A-SECRET label — and
protects nothing. After this correction pass it appears **only in dev
tooling and the repo test suite**: the `DEV_KEY_B64` constant has been
removed from `files/app/vault.js` (its only consumer was the test suite,
which now derives its own fixture), and the app `tests/` directory is
excluded from the baked app and therefore from every ZIP. Proof on the
correction-pass bake: grep for the dev key value and for `DEV_KEY` across
the baked app tree and all three extracted ZIPs = **zero hits**. The dev
key cannot decrypt a production envelope (different key entirely); the
production pair — `PD_VAULT_KEY` at bake time = `APP_VAULT_KEY` in Vercel —
is proven at the sitting hard gate (checklist, APP VAULT KEY line).

**(c) Endpoint nuance the build report overstated.** §4 reported "garbage
`pd_sb_token` 401" in the Supabase-simulated battery. The verifier's rig
showed the precise behavior: against an **unreachable** Supabase host the
request **hangs** (the token-verification fetch stalls; no response past
120 s) rather than returning a clean 401. No key was returned and the
server stayed healthy throughout — fail-closed in substance — but the flat
"401" holds only when the Auth host answers. Flagged for the production
pass: auth/token-verification calls should carry timeouts; a line has been
added to the Launch Sitting Checklist hard-gate section (AUTH TIMEOUT
CHECK) to verify a prompt clean 401 against the reachable production host.

---

## Fix Loop B addendum — Oct 17, 2026 (tier split; the history above stands)

Appended after Fix Loop B closed License Enforcement Gap 2 (the §6.2
residual). The vault is otherwise exactly as built above; what changed:

- **Two envelopes, two keys.** `vault.enc.json` is now format v2 — one
  file holding a `member` envelope and a `plus` envelope, each
  AES-256-GCM under its own key. Bake env: `PD_VAULT_KEY_MEMBER` /
  `PD_VAULT_KEY_PLUS` (replacing the single `PD_VAULT_KEY`; per-tier
  labeled dev-key fallbacks with the same discipline — the member dev key
  is the same labeled value as before, the PLUS tier has its own label).
  Webapp env: `APP_VAULT_KEY_MEMBER` / `APP_VAULT_KEY_PLUS`
  (`lib/vault.server.ts` `getVaultKeys()` replaces `getVaultKey()`).
- **Dataset split** (mirrors the app's own data-lock gating): member —
  TBANK, VIOLATIONS, MINIEXAM, FLASHCARDS, GLOSSARY, TRACKQ; plus —
  RACER, QOTD_POOL. TBANK is member-tier because it is genuinely shared:
  the member Sprint (25Q), the weakest-domain drill, and the FI-II Exam
  Bank deck all draw from it; the PLUS Exam Sim uses the same bank and
  its UI stays tier-gated exactly as before. The webapp's Sim remains
  server-gated regardless.
- **Unlock route.** `/api/app/unlock` now returns
  `{ keys: { member, plus? }, tier, name, email }`. The PLUS key is
  included only when `access.isPlus` — computed server-side from the
  account's entitlements; a member session never receives PLUS key
  material (previously any free member's unlock returned the single key
  that opened every dataset — §6.2's accepted residual, now closed).
  `name`/`email` are the verified account's identity (display name from
  the profiles row in Supabase mode), feeding the app's "Licensed to"
  line (License Enforcement spec §f).
- **App loader.** PDVault decrypts the member envelope as the unlock and
  the PLUS envelope best-effort on top (no PLUS key / failed PLUS decrypt
  = PLUS datasets stay locked, effective tier drops to member). The
  IndexedDB cache moved to `pd-vault-v2`; pre-split v1 caches are never
  read — those devices re-unlock over the network once.
- **Guard.** `f3_guard.py` validates the v2 shape (both envelopes) and
  sweeps per-tier canaries: a PLUS canary in any plaintext baked file
  fails the build, as does a member canary.
- **Sitting line updated.** The checklist's APP VAULT KEY hard-gate line
  now covers BOTH key pairs, proven with a member account (PLUS content
  stays locked, no PLUS key in its response) and a PLUS account (both
  envelopes open). Full build/proof record:
  `hidden_files/Fix Loop B - Vault Key Split and Unlock Identity - 2026-10-17.md`.

## Accepted residual — site-bake keyed files (Foundation fix loop F-18, Oct 17, 2026)

Dated accepted-residual note, closing the F3 record's open edge. The baked
SITE tiers historically carried `qotd-pool.js` (full keyed pool) and
`timed-bank.js` (keyed) as plaintext; Foundation fix F-08 removed the pool from
every site bake (the baked tiers now ship the keyless public engine), and the
timed bank's keys remain reachable only inside the two-envelope app vault in
the app bake. The residual accepted here is the standing architecture, stated
plainly:

- The baked site is a PREVIEW artifact — it is never hosted. Production serves
  the webapp only (the domain's DNS points at Vercel; the static tiers are
  review copies and ZIP payloads).
- The site-side control for keyed-content leakage is qa.py's page guards (the
  QOTD-pool and timed-bank checks over the sources and bakes), run on every
  pipeline pass — not canaries: the F3 canary set guards the APP vault only.
- Named limit: the Profession pages and `officers.html` are UNGUARDED BY
  CANARY — no canary dataset covers them; their protection is the same
  preview-only/never-hosted posture plus the standard bake hygiene censuses.

Accepted as the standing posture Oct 17, 2026; any future decision to host a
static tier re-opens this note and requires the envelope discipline first.
