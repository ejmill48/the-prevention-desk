# Fix Loop B — Vault Key Split + Unlock Identity — 2026-10-17

**Scope:** two parts, both from the License Enforcement hardening spec
(`hidden_files/License Enforcement Audit and Hardening Spec - 2026-10-17.md`):
**Part 1** closes its **Gap 2** — the app vault's single key spanned member +
PLUS datasets, so any free member's unlock returned key material that opens
PLUS content and PLUS gating inside the app rested on the returned tier
string. **Part 2** executes Fix Loop A's Item 3b follow-up — the app's
"Licensed to" line, which Loop A could not ship because `/api/app/unlock`
returned no identity; the route now returns the verified account's name +
email, and the app renders the line from it.

**Nothing committed.** One sequential pipeline run at the end
(`build_all.py` → **BUILD OK**); webapp build + lint green.

---

## PART 1 — The vault key split

### Dataset → tier mapping

Determined from `vault_bake.mjs`'s dataset list + the app's own
`data-lock` gating (demo.html / library.html / profile.html) — i.e., which
surface actually consumes each dataset at which tier:

| Dataset | Tier | Basis (the app's own gating) |
|---|---|---|
| TBANK (50) | **member** | **Genuinely shared.** The Member Sprint (`data-lock="member"`, `startTest(25,…)`) draws from it, as do the weakest-domain drill (member KPI section) and the "FI-II Exam Bank" flashcard deck. The PLUS Exam Sim uses the same bank; its UI stays tier-gated exactly as before. Putting TBANK behind the PLUS key would have broken three ruled member features — per the brief's rule, a genuinely shared dataset goes in the member envelope. |
| VIOLATIONS (6) | **member** | Spot the Violation — `data-lock="member"`. |
| MINIEXAM (10) | **member** | Mini-Exam — `data-lock="member"`. |
| FLASHCARDS (10) | **member** | The flashcard studio is a member surface (demo.html deck section is `data-lock="member"`; decks derive from FLASHCARDS + TBANK + TRACKQ there). The webapp's 50-card decks are server-gated separately and unaffected. |
| GLOSSARY (14) | **member** | Library glossary — `data-lock="member"`. |
| TRACKQ (36) | **member** | Track games + per-track decks — member. |
| RACER (10) | **PLUS** | Lookup Racer — `data-lock="plus"`. |
| QOTD_POOL (390) | **PLUS** | Its only consumer is the PLUS QOTD archive (`PDVault.renderArchive`). Today's question is public via `PD_QOTD_TODAY` / `/api/qotd/today` and needs no key. This is also the largest single win: pre-split, any free member's unlock exposed the full 390-question corpus inside the app; now it requires PLUS. |

### Envelope shape (documented choice)

**One file, two envelope objects** — `vault.enc.json` is now format v2:
`{ v: 2, member: {v:1, alg, iv, ct}, plus: {v:1, alg, iv, ct} }`, each
sub-envelope in the same WebCrypto layout as before. One file keeps the
service-worker precache, the ZIP contents, and the guard allowlist
unchanged; the split lives entirely in the key custody.

### Key chain changes

| Layer | Before | Now |
|---|---|---|
| Bake env | `PD_VAULT_KEY` | `PD_VAULT_KEY_MEMBER` / `PD_VAULT_KEY_PLUS` |
| Bake key files | `tmp-build/.vault-key` | `tmp-build/.vault-key-member` / `.vault-key-plus`; the member tier also adopts the legacy `.vault-key` when it is the only member file (it holds the same labeled dev key — continuity, verified in the bake log) |
| Dev fallbacks (bake) | labeled dev key (one label) | per-tier labeled dev keys: member = the **same label/value as before** (`prevention-desk-vault-dev-key-NOT-A-SECRET`); PLUS = its own label (`prevention-desk-vault-plus-dev-key-NOT-A-SECRET`). Bake warns per tier when a key is not production (env) sourced |
| Webapp env | `APP_VAULT_KEY` | `APP_VAULT_KEY_MEMBER` / `APP_VAULT_KEY_PLUS` |
| Webapp code | `lib/vault.server.ts` `getVaultKey()` | `getVaultKeys(): { member, plus }` — per-key env read, malformed = treated as unset (prod: null; dev: that tier's labeled dev key) |
| Unlock route | `{ key, tier }` | `{ keys: { member, plus? }, tier, name, email }` — the PLUS key is included **only** when `access.isPlus`, computed server-side from the account's own entitlements via `getServerAccess()`; never from a client claim |
| App loader | one envelope, one key | `decryptGrant()`: member envelope = the unlock (failure = grant worthless → fallback/locked); PLUS envelope best-effort on top (absent key or failed decrypt = PLUS datasets stay locked, effective body tier drops to member so PLUS surfaces keep their lock cards instead of opening empty) |
| App cache | IndexedDB `pd-vault-v1` ({key, tier, enc}) | IndexedDB **`pd-vault-v2`** ({keys, tier, name, email, enc}). Versioned by name: a v1 cache can't collide and is never read — those devices re-unlock over the network once (fixture-proven below) |
| Guard | v1 envelope check + one canary list | v2 shape check (both envelopes present + well-formed) + **per-tier canary sweep**: PLUS canaries and member canaries tracked separately; a hit names its tier |

### Docs updated

- `files/Launch Sitting Checklist.md` — the hard-gate **APP VAULT KEY**
  line is now **APP VAULT KEYS**: generate two keys; `APP_VAULT_KEY_MEMBER`
  = `PD_VAULT_KEY_MEMBER` at bake and `APP_VAULT_KEY_PLUS` =
  `PD_VAULT_KEY_PLUS`; the production proof covers **both pairs** — a
  member account (unlocks member content, its response carries **no PLUS
  key**, PLUS content stays locked) and a PLUS account (both envelopes
  open), plus the signed-out 401.
- `hidden_files/Security F3 Remedy Build - 2026-10-17.md` — dated
  **Fix Loop B addendum** appended (history untouched): the split, the
  mapping, the route/cache changes, and the note that §6.2's accepted
  residual is closed.
- `tmp-build/build_all.py` — the F3 comment block now describes the
  two-envelope bake.

### Knock-on fix (in scope, documented)

`files/app/tests.html` (the in-app suite page) ran the full check set on
any "ready" vault — but `checks.js` asserts on RACER, which a member-tier
unlock now (correctly) does not have, so every member would have seen
three misleading FAILs on an internal QA page. The page now states the
member-tier case plainly ("This device is unlocked at the member tier —
the PLUS datasets … are not on it, so the full suite can't run here.
Sign in with a PLUS account…") and does not run the suite. Source context
and PLUS unlocks run it exactly as before.

Also in `files/app/vault.js`: `refreshToday()` now guards
`typeof fetch !== "function"` before fetching — without it, a fetch-less
context threw synchronously out of the boot chain (surfaced by the new
fixtures; browsers always have fetch, so this is harness/webview
robustness only, at zero behavioral cost).

---

## PART 2 — Unlock identity (the app's "Licensed to" line)

- **Route:** `/api/app/unlock` gains `name` + `email`, server-derived
  only: `email` is the verified session's own email (from
  `getServerAccess()`); `name` is the account's display name from its
  profiles row via the new `getProfileDisplayNameAdmin(userId)` in
  `lib/supabase.server.ts` (service-role read keyed by the **verified**
  user id; blank/missing/error → null — the line is presentation and
  never fails an unlock). **Dev mode:** no server-side profile store
  exists (dev profiles live in the browser store), so `name` is null and
  the app renders the line from the email alone — the same fallback
  Fix Loop A shipped on the webapp /profile header.
- **App:** PDVault retains the grant's identity (`PDVault.identity`),
  caches it with the grant, and after any successful unlock fills every
  `[data-licensed-to]` element with
  `Licensed to {name} ({email})` (or `Licensed to {email}` when no name)
  and unhides it. Empty `[data-licensed-to]` slots were added to
  `files/app/library.html` (under the "Sample packs — in your library"
  head) and `files/app/profile.html` (under the "📚 My Library" head —
  inside the account library section, **separate from** the labeled Alex
  Carter preview-persona card, which is untouched). When identity is
  absent (locked, dev-cache without identity, or the plaintext source
  context) the slots stay empty and hidden — never a placeholder persona.

---

## PROOFS

### 1. Full pipeline — BUILD OK (single run, at the end)

```
F3 vault (v2 tier split): member envelope 6 datasets (TBANK 50, TRACKQ 36);
plus envelope 2 datasets (QOTD_POOL 390, RACER 10);
member key: tmp-build/.vault-key (legacy pre-split member key);
plus key: NEW tmp-build/.vault-key-plus (labeled DEV key — NOT for production);
canaries: 114 member + 304 plus
F3 vault WARNING: the member key for this bake is NOT production-keyed
  (set PD_VAULT_KEY_MEMBER for the production bake — sitting hard gate).
F3 vault WARNING: the plus key for this bake is NOT production-keyed
  (set PD_VAULT_KEY_PLUS for the production bake — sitting hard gate).
SECURITY F3 guard: v2 vault encrypted (member + PLUS envelopes),
  no plaintext keyed content in the baked app (418 canaries clean:
  114 member, 304 plus)
sw cache stamped pd-20261018
SECURITY F1 guard: no DRAFT pack masters in any baked view
baked pages checked: 110 | aria-live regions: 142 (floor 132) — A11Y PASSED
BUILD OK — all suites green, views baked, ZIPs fresh.
```

**418 canaries = exactly the pre-split total** (Fix Loop A pipeline:
418) — the partition loses nothing and double-counts nothing. The two
production-key warnings are the standing dev-bake state; the sitting
hard gate (updated checklist line) is where real keys replace them.

### 2. App test suite — 90 passed, 0 failed (baseline 78 → +12 new)

New checks, all PASS:

```
Fix Loop B: PLUS fixture key matches the labeled derivation; vault.js ships neither dev key
Fix Loop B: vault cache is pd-vault-v2 only — the pre-split v1 cache is never read
Fix Loop B: Licensed-to line slots ship empty on library + profile; tests page gates on PLUS unlock
Fix Loop B: the MEMBER key cannot decrypt the PLUS envelope
Fix Loop B: the PLUS key cannot decrypt the MEMBER envelope
Fix Loop B: the PLUS key decrypts the PLUS envelope byte-identical
Fix Loop B: a member grant applies member datasets only — PLUS datasets stay unapplied
Fix Loop B: a PLUS grant applies both envelopes and lands on tier plus
Fix Loop B: a legacy pd-vault-v1 cache is ignored — vault settles locked
Fix Loop B: cached member grant opens the member envelope only
Fix Loop B: Licensed-to line renders from the grant's identity
Fix Loop B: no identity in the grant — Licensed-to line stays empty
```

(The all 78 pre-existing checks pass unchanged, including the F3 set:
wrong-key rejection, tamper failure, locked settle, golden scoring.)

### 3. Guard attack battery (on a copy of the baked app)

| Attack | Result |
|---|---|
| Clean copy | guard exit 0 |
| A PLUS canary (RACER stem) planted in demo.html | **exit 1**, flagged `[plus tier]` |
| A member canary (TBANK stem) planted in demo.html | **exit 1**, flagged `[member tier]` |
| vault.enc.json downgraded to the old v1 single-envelope shape | **exit 1** (guard names the required v2 format) |
| `plus` envelope deleted from the v2 file | **exit 1** |
| Restored | exit 0 |

### 4. Runtime simulation on the real baked payload

The baked `vault.enc.json` + baked `vault.js` in a VM, unlocked the way
the app unlocks:

```
member grant -> ready | TBANK: 50 | TRACKQ certs: 6 | GLOSSARY: 14
  | RACER: null | QOTD_POOL: undefined
member key vs real PLUS envelope: rejected = true
plus grant -> ready | tier: plus | RACER: 10 | QOTD_POOL: 390
golden scoring on decrypted TBANK: 100% pass = true
```

### 5. Endpoint rig (production server, dev-mode sessions — F3 battery style)

| Request | Result |
|---|---|
| No cookies | **401** |
| Member session | 200 · `keys.member` = the member key (boolean-compared, values never printed) · **no `plus` property inside `keys`** · `tier: "member"` · `email:` the session's verified email · `name: null` (dev mode — no server profile store; see Part 2 note) |
| PLUS session (active `plus-1yr` entitlement) | 200 · `keys.member` + `keys.plus` both correct · `tier: "plus"` · email present |

### 6. Webapp

- `npm run build` — green. `npm run lint` — clean.
- Audits re-run, all at their standing totals, unaffected:
  **tei-audit 77/77 · tutor-audit 74/74 · voucher-audit 22/22 ·
  retention-audit ALL GREEN · account-deletion-audit 39/39.**
  `.devdb.json` md5 identical before/after (no restore needed).

---

## Scope calls (recorded)

1. **TBANK → member envelope.** Shared by ruled member features (Sprint,
   weakest-domain drill, FI-II bank deck) and the PLUS Exam Sim. The
   split's enforcement win lands on the genuinely PLUS-only datasets —
   RACER and the 390-question QOTD_POOL corpus — which no member session
   can now open. The static app's Exam Sim UI remains tier-gated as
   before; the webapp Exam Sim remains server-gated regardless.
2. **FLASHCARDS → member envelope** (its studio surface is member-locked;
   decks derive from member datasets). The task brief's "full 50-card
   decks data" refers to the webapp's server-rendered decks, which never
   shipped in the static vault.
3. **One file, two envelopes** (over two files): precache/ZIP/allowlist
   unchanged; the loader fetches one asset.
4. **Dev-mode unlock `name` is null** — documented above; production
   (Supabase) mode serves the profiles-row display name.
5. **tests.html member-tier note** — documented above (knock-on).
6. **Nothing committed**, per the brief.

## Files touched

- Bake/guard: `tmp-build/vault_bake.mjs` (rewritten),
  `tmp-build/f3_guard.py` (rewritten), `tmp-build/build_all.py`
  (comment) — all three re-synced to `hidden_files/build-tooling/`,
  cmp-verified. New key file `tmp-build/.vault-key-plus` (labeled dev
  key, 0600, created by the bake).
- Webapp: `webapp/lib/vault.server.ts` (rewritten — `getVaultKeys`),
  `webapp/lib/supabase.server.ts` (+`getProfileDisplayNameAdmin`),
  `webapp/app/api/app/unlock/route.ts` (rewritten — keys + identity).
- App: `files/app/vault.js` (grant decryption, v2 cache, identity,
  fetch guard), `files/app/library.html` + `files/app/profile.html`
  (`[data-licensed-to]` slots), `files/app/tests.html` (member-tier
  gate), `files/app/tests/run-tests.mjs` (+12 checks).
- Docs: `files/Launch Sitting Checklist.md` (APP VAULT KEYS line),
  `hidden_files/Security F3 Remedy Build - 2026-10-17.md` (dated
  addendum appended, history untouched).
