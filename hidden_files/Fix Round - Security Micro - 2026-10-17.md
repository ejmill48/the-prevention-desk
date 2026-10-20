# Fix Round — Security Micro-Fixes F5 / F7 / F8 — 2026-10-17

Closes the three LOW items the Security & Tier Integrity re-score left open
(re-score: 16/20). Sources only — nothing committed, no build_all.py run.

## F5 — `Secure` flag on the mirrored session cookies — FIXED

The audit cited the cookie write at `lib/auth.tsx:116`; the `pd_sb_token`
writes themselves live in `lib/auth.supabase.ts`. All client cookie writes
that mirror session state now carry the flag:

- `webapp/lib/auth.supabase.ts`
  - `startTokenCookieSync()` — the `pd_sb_token` set AND clear writes.
  - `refreshTokenCookie()` — the refresh-retry rewrite of `pd_sb_token`.
- `webapp/lib/auth.tsx`
  - `setCookie()` — covers `pd_session` / `pd_ent` (dev mirrors) and the
    `pd_sb_token` clear at sign-out (auth.tsx:286 routes through it).

Pattern: a module-local `secureAttr()` helper appends `; secure` **only
when `location.protocol === "https:"`**. Production (HTTPS) gets the flag;
local HTTP dev is untouched (a Secure cookie set over plain HTTP would be
dropped by the browser and break dev sign-in). The clear writes carry the
same attributes as the set writes, so deletion matches reliably. No other
`document.cookie` writes exist in `webapp/lib/` (grep-verified; the one
remaining hit is the cookie *read* in `refreshTokenCookie`).

## F7 (webapp half) — GoatCounter hosts in the webapp CSP — FIXED

`webapp/next.config.ts`, matching the static `files/site/_headers` values
character-for-character:

- `script-src 'self' 'unsafe-inline' https://gc.zgo.at`
- `img-src 'self' data: https://*.goatcounter.com`

A comment in the config records the parity. Proof in the compiled build:
the production build's emitted header reads
`... script-src 'self' 'unsafe-inline' https://gc.zgo.at; ... img-src 'self' data: https://*.goatcounter.com; ...`
Both CSP halves (static + webapp) are now closed; analytics will work at
activation instead of dying silently.

## F8 — Escape stored fields at the profile innerHTML sinks — FIXED

Note on scope: the audit §3 sink is the **static site** `files/site/profile.html`
(its inline script renders `pd_diag_*` / `pd_calc_*` localStorage fields into
`innerHTML`). That is the finding's home and it is fixed; the app profile's
matching sink (`paintDiag()` in `files/app/app.js`, rendered by
`files/app/profile.html`) had two unescaped interpolations left and is fixed
in the same pass.

- `files/site/profile.html` — added a `pdEsc()` helper (`&` `<` `>` — same
  shape as the app's existing helper) to the inline script and routed every
  stored value through it: diagnostic rows now escape `d.score`, `d.total`,
  `d.weak`, `d.date`; worksheet rows escape `d.summary`, `d.date`. The cert
  names/labels come from fixed in-page lists and the retake `href` slug comes
  from `Object.keys(NAMES)` — closed sets, left as-is.
- `files/app/app.js` — `paintDiag()` already escaped `d.name`, `d.weakest`,
  `d.date`. Remaining raw interpolations closed: `${pdEsc(d.right)}` /
  `${pdEsc(d.total)}`, and the retake link's query value is now
  `encodeURIComponent(d.cert)` (attribute/URL context; normal slugs —
  `fi2`, `emt`, … — encode to themselves, so behavior is unchanged).

## Validation

- **Behavior harness (node):** hostile localStorage values
  (`<img src=x onerror=…>`, `<script>…`, `<svg onload=…>`, `<b>`) render as
  inert entities in both row builders; normal values render byte-identically
  to before (`12 / 15 · weakest: Sprinklers · Oct 17, 2026`).
  `secureAttr()` logic verified: `"; secure"` on `https:`, `""` on `http:`.
- **Syntax:** `node --check` passes on `files/app/app.js` and on the inline
  script blocks extracted from `files/site/profile.html`.
- **Webapp lint:** `eslint` on the three edited webapp files — clean.
  Full `npm run lint` — 0 errors, 1 warning (pre-existing
  `QotdSection.tsx` unused `CERTS`, untouched by this round).
- **Webapp build:** PASS (exit 0, full route table). Built in an isolated
  copy under `~/workspace/tmp-build/` (since removed) because other lanes'
  `next start` servers were live on the shared tree — the shared `.next`
  was never touched. The copy carried the exact edited sources
  (grep-confirmed before building).

## Files changed

- `webapp/lib/auth.tsx` — `secureAttr()` + `setCookie()` (F5)
- `webapp/lib/auth.supabase.ts` — `secureAttr()` + both `pd_sb_token` writes (F5)
- `webapp/next.config.ts` — CSP GoatCounter hosts (F7)
- `files/site/profile.html` — `pdEsc()` + escaped diag/calc rows (F8)
- `files/app/app.js` — `paintDiag()` score + cert encoding (F8)

Register effect for the parent: Security re-score items F5, F7, F8 all
closed; F4 (host-level rate limits) remains the only open security item and
rides to the sitting hard gate, as the re-score ruled. The baked views lag
these source fixes until the next integration build, as usual.
