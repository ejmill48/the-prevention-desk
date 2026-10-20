# Security F3 — Independent Cross-Verification — Oct 17, 2026

**Verifier did not build the remedy. Nothing was fixed — findings only.**
Method: fresh `python3 ~/workspace/tmp-build/build_all.py` run by the verifier
(BUILD OK), all checks against that fresh bake; webapp rebuilt and booted fresh
by the verifier for the endpoint battery (dev mode, then a simulated-Supabase
build), then restored to a plain build. Verdicts per claim:

## Claim 1 — Public payload clean: **CONFIRMED for the app payload; PARTIAL for the site+app ZIP taken as a whole**

Independent sweep: 851 probes (distinctive mid-stem + explanation substrings
from all 440 webapp bank questions, 7 JSON banks incl. FI-II timed) against the
fresh baked app tree and both ZIPs.

- Baked app tree: 179 probe hits, ALL in allowlisted public content —
  `diagdata.js` 177 (= exactly the 90 free sample questions, verified
  15 per cert × 6 certs, 1:1 against diagdata's own 90 stems);
  `qotd-pool.js` 2 (= today's single public item, emt-079, day 20744);
  `index.html` 1 (= ff1-003, a member of the free FF-I sample set, shown as a
  labeled preview illustration with its answer marked — sample content, not
  paid-only data). Zero hits in bank.js (222 B stub, `var TBANK = null`),
  data.js (all six keyed consts null placeholders; the only `"a":` keys are
  the disclosed 5-question visitor QOTD set), demo/library/tests/pages, or
  qotd-archive.html (now a shell). Key-shaped data outside the allowlist:
  none beyond the today item (1) and visitor 5-set (5).
- `prevention-desk-app.zip`: identical profile (177/1/2), stub bank.js,
  vault.enc.json present at 473,031 B. Clean.
- `prevention-desk-site-and-app.zip`: the **app half is identical and clean**.
  The archive as a whole also carries the **site source half** with plaintext
  keyed data (site/qotd-pool.js 751 probe hits; site/timed-bank.js 74;
  site/flashcards.html 177) — that is the disclosed residual §6.3 territory
  (see Claim 6), not the app payload. The builder's sentence "the only
  plaintext keyed data left is the free 15-Q samples + a 5-question visitor
  QOTD rotation" is true of the app payload only.

## Claim 2 — Envelope real: **PARTIAL**

- REAL, proven independently: `vault.enc.json` = `{v:1, alg:"AES-256-GCM",
  iv (12 B), ct}`; raw ciphertext contains no readable question text (word
  probes "the/question/fire/answer/Which/sprinkler" all absent; ≥8-char ASCII
  runs are random gibberish). Verifier decrypted it with the bake key via
  Node crypto: exactly the 8 claimed datasets with claimed counts (TBANK 50,
  QOTD_POOL 390, RACER 10, VIOLATIONS 6, MINIEXAM 10, FLASHCARDS 10,
  GLOSSARY 14, TRACKQ 36). A random wrong key fails GCM authentication.
  `tmp-build/.vault-key` is untracked, mode 0600; no `.env`/key file is
  git-tracked; this bake's key equals the labeled dev key, as disclosed,
  with the bake's loud not-production warning reproduced in the verifier's run.
- BUT "no key material anywhere in the baked tree, ZIPs, or git-tracked
  files" is **literally false**: the dev key value ships at
  `views/app/vault.js:26` (`var DEV_KEY_B64 = "ahdU…"`) and in
  `views/app/tests/run-tests.mjs`, in both ZIPs' app halves, and in the
  tracked sources `files/app/vault.js` + the derivation label in
  `webapp/lib/vault.server.ts`. Anyone holding this bake can decrypt its
  vault.enc.json by hand. Mitigations are real but procedural: the shipped
  constant is the public-by-construction dev key (the app runtime never uses
  it — decryption takes `grant.key` from the endpoint or the IndexedDB
  cache only; the constant is exported for the test suite), it cannot decrypt
  a production envelope, and the production key pair (PD_VAULT_KEY bake env =
  APP_VAULT_KEY server env) is a sitting hard-gate item. If a dev-keyed bake
  were ever deployed to the public app URL, the encryption would be theater;
  the only guards against that are the bake warning and the checklist line.

## Claim 3 — Unlock endpoint: **CONFIRMED, one sub-case discrepancy**

Verifier's own boots (fresh sequential build + boot each mode):

- Dev mode: no cookies → **401**; dev session → **200 {key = dev key,
  tier "member"}**; session + well-formed active PLUS entitlement → **200
  tier "plus"** (an under-formed entitlement missing startsAt degrades to
  member, correctly); malformed `pd_ent` → 200 member, no 500.
- Simulated Supabase mode (unreachable URL + dummy keys, no APP_VAULT_KEY):
  forged `pd_session` + PLUS-claiming `pd_ent` → **401** (decisive case:
  dev cookies are dead in this mode); no cookies → **401**;
  `/api/dev/register` → **409**.
- `GET /api/qotd/today` (public, both modes): exactly one question,
  day 20744, and stem/options/answer/note are **identical** to
  `qotd_pool.py`'s `pick(20744)` computed independently by the verifier
  (N=390, STEP=89, EPOCH=20742); the baked app's PD_QOTD_TODAY matches too.
- Discrepancy (minor): the garbage `pd_sb_token` case did **not** return the
  builder's reported clean 401 in the verifier's environment — the request
  hung past 120 s because the token-verification fetch to the unreachable
  host stalls, and curl gave up (HTTP 000). No key was returned, the server
  stayed healthy, and other routes answered normally throughout. Fail-closed
  in substance; the 401-vs-hang difference is unreachable-host network
  behavior, but the report's flat "garbage pd_sb_token 401" overstates what
  happens when the Auth host is unreachable rather than merely wrong.

## Claim 4 — Guard independence: **CONFIRMED**

Verifier ran `f3_guard.py` directly:
- Clean fresh bake → exit **0** (418 canaries clean).
- Tampered copy A (one paid-only FI-II timed stem planted in a new file,
  `notes.txt`) → exit **1**, file + canary named, BUILD STOPPED banner.
- Tampered copy B (one decrypted GLOSSARY definition appended to `app.js`)
  → exit **1**, file + canary named.
The guard catches content it was never shown by the verifier, in files that
did not exist at build time — it is a real sweep, not a checksum of knowns.

## Claim 5 — Behavior: **CONFIRMED**

- App test suite run by the verifier against sources: **51 passed, 0 failed**
  (matches the claimed 51/51).
- Independent VM harness over the BAKED files (verifier-written):
  locked state — TBANK null, all six data.js keyed consts null, QOTD_POOL
  empty, today's public item present, free diagnostics present (6 certs /
  90 questions). Simulated unlock — decrypted vault TBANK is **JSON-identical**
  to the plaintext source TBANK (50), pool 390, TRACKQ 36; the app's own
  `scoreRun` from the baked app.js grades the decrypted bank: perfect run
  100/pass, zero run 0, and a deterministic mixed run is byte-identical
  between the decrypted and source banks (25/50, same domain splits).

## Claim 6 — Residuals accuracy: **PARTIAL — residuals #1, #2, #4, #5 accurate; #3 understated**

Verified accurate: #1 (decrypted data is necessarily visible to an entitled
user's own browser — inherent); #2 (any free member receives the key —
reproduced in the dev battery; the money gates stay server-side); #4 (dev
key protects nothing — see Claim 2); #5 (app ZIPs now pack the baked,
vault-locked app — verified byte-profile above).

§6.3's core fact is TRUE: the static site still carries the full pool in
plaintext (`files/site/qotd-pool.js`, 332,587 B baked; 751 probe hits;
byte-identical in the views and in the site+app ZIP). It is understated in
three ways:

1. **The named file is not the whole site-side surface.** The site also
   ships `timed-bank.js` — the full 50-question FI-II timed bank WITH keys
   (50 `"a":` entries, 74 probe hits) — and `flashcards.html` carrying
   stems + explanations of 89 bank questions, **19 of which are NOT in the
   free sample set** (e.g. emt-075, cfi-021, fi2-013, fi2-001, cfi-010,
   ff2-033). §6.3 names only qotd-pool.js.
2. **The cited F2 containment does not cover the site+app ZIP's site half.**
   The baked views are contained exactly as claimed (verifier checked:
   `_PREVIEW_ONLY_DO_NOT_HOST` in every view incl. the views ZIP,
   Disallow-all robots.txt, X-Robots-Tag in every view's _headers). But
   `build_all.py` (zip staging, ~lines 290–304) packs that ZIP's site half
   from the **files/site sources**: it carries the production robots.txt
   ("Allow: /" + sitemap), CSP _headers with **no X-Robots-Tag**, and **no
   preview marker**. Host that half as-is and it is indexable plaintext —
   pool, timed bank, and flashcards included. Its containment today rests
   solely on "the live domain serves the webapp only" + the post-deploy
   404 proof.
3. **"Domain serves webapp only" is a deployment fact**, not something the
   tree can prove; nothing in the tree contradicts it, and it remains a
   sitting-time proof, as the report frames it.

## Bottom line

The remedy does what F3 required: the public APP payload — baked tree and
app ZIP — no longer ships paid-bank content or keys in readable form; the
encryption is genuine AES-256-GCM; the unlock endpoint enforces the house
gate order (dev cookies dead under Supabase config); the bake guard is
independently tamper-evident; behavior parity is proven. The store gate can
be considered cleared **for the app payload**, conditional on the sitting
proving the production key pair. Two things the build report should be
corrected on (report-only; nothing fixed here): the dev key's presence in
the shipped vault.js/tests (Claim 2), and §6.3's incomplete site-side
inventory + the site+app ZIP's uncontained site half (Claim 6).

---

## Coordinator correction pass — Oct 17, 2026

Closes the two report corrections and the one sub-case discrepancy above.
Working tree only; nothing committed, published, or sent. All proofs are
from a fresh `python3 ~/workspace/tmp-build/build_all.py` run after the
fixes: **BUILD OK** — site qa green, app tests **52 passed / 0 failed**
(51 + 1 net new F3 check), F1 guard, F3 vault bake + F3 guard (418 canaries
clean), baked a11y guard (104 pages, 136 aria-live).

**Fix 1 — the dev key no longer ships (Claim 2).**
`DEV_KEY_B64` was deleted from `files/app/vault.js` — the declaration, the
explanatory comment, and both export entries (`module.exports._internals`,
`window.PDVaultInternals`). Grep proof it was safe to delete: the constant's
only consumer anywhere in app/webapp code was `tests/run-tests.mjs` (4
references); the runtime unlock paths (`networkUnlock` / `cachedUnlock` /
`decryptAndApply`) never referenced it. The suite now derives its own
fixture from the published label via `createHash` (the same derivation as
`vault_bake.mjs` and the webapp dev mode), pins it against the known value
as a drift check, and gained a regression check asserting the shipped
`vault.js` source contains neither `DEV_KEY` nor the key value. Separately,
`build_all.py`'s bake now **excludes the app `tests/` directory** from the
baked app tree (the suite runs against sources at pipeline step 8;
`tests.html` is self-contained and unaffected), so test files cannot be
packed into any ZIP. Proof on the fresh bake: grep for the dev key value
(`ahdU…jd4=`) across the baked app tree = **0 hits**; grep for `DEV_KEY` =
**0 hits**; all three ZIPs extracted and swept the same way = **0 / 0**,
and `run-tests.mjs` appears in **no** ZIP (find count 0 in each).

**Fix 2 — every ZIP packs baked views; README-INTERNAL.txt at each root
(Claim 6, point 2).**
`build_all.py`'s site+app staging now copies the site half from
`views/visitor` (the F2-contained bake: preview marker, Disallow-all
robots, X-Robots-Tag `_headers`) instead of the `files/site` sources, and
`zip_tree` accepts `extra_files`, used to write `README-INTERNAL.txt` at
the root of all three ZIPs: "INTERNAL PREVIEW — contains full question
banks for review only. Do not host publicly, do not share the link.
Production serves the webapp only." Proof from the fresh ZIPs: all three
listings show `README-INTERNAL.txt` (147 B) at the archive root; the
site+app ZIP's top level is exactly `README-INTERNAL.txt`, `app/`,
`site/` (82 files total); its `site/` half contains
`_PREVIEW_ONLY_DO_NOT_HOST` ("PREVIEW ONLY — DO NOT HOST"), a robots.txt of
`User-agent: * / Disallow: /`, an `_headers` carrying `X-Robots-Tag`, and
the baked-view `view.js` — views-sourced, not source-sourced. App ZIP
profile otherwise unchanged: 33 files, `app/vault.enc.json` present at
473,031 B (byte size identical to the verifier's bake), `app/bank.js`
still the 222 B data-free stub, `app/vault.js` present.

**Fix 3 — documentation corrections (Claims 2 + 6 + the Claim 3 nuance).**
A dated correction addendum was appended to
`Security F3 Remedy Build - 2026-10-17.md` (original text untouched):
(a) §6.3 corrected with the full site-side plaintext inventory —
`qotd-pool.js` (332,587 B) **plus** `timed-bank.js` (full FI-II timed bank,
50 keys) **plus** `flashcards.html` (stems + explanations of 89 bank
questions, 19 outside the free sample set) — with the containment note as
fixed by Fix 2 above; (b) the plain dev-key statement (public by
construction; after this pass it lives only in dev tooling and the repo
test suite; it cannot decrypt a production envelope; the production pair
is proven at the hard gate); (c) the endpoint nuance recorded (garbage
`pd_sb_token` against an unreachable Supabase host hangs rather than
returning a clean 401 — fail-closed in substance, no key returned, server
healthy), and one line added to the Launch Sitting Checklist hard-gate
section (AUTH TIMEOUT CHECK) so the production pass verifies prompt,
timeout-bounded 401s against the reachable host.

**Tooling re-sync.** The changed pipeline file (`build_all.py`) was copied
to `hidden_files/build-tooling/` and cmp-verified identical; no other
tooling files changed in this pass.

## Manager sign-off — Coordinator, Oct 17, 2026
F3 remedy VERIFIED and signed off. The independent cross-verification confirmed the app payload clean (851-probe sweep), the AES-256-GCM envelope genuine, forged-cookie refusal in simulated production mode, guard independence, and behavior parity (app tests 51/51 on the verifier's run). Its two PARTIAL findings were closed by the correction pass and re-proven on a fresh bake (build OK, app tests 52/52, dev-key grep 0/0 across baked tree and all ZIPs, ZIPs pack contained views with the internal notice). The store-submission security gate is CLEARED for the app payload, conditional on the production vault key pair (PD_VAULT_KEY at bake = APP_VAULT_KEY in Vercel) being proven at the sitting hard gate — recorded in the Launch Sitting Checklist. Residuals stand as documented in the Remedy Build report as corrected.
