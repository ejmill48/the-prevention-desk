# Gated Soft Launch Build — 2026-10-19

Eric's ruling (Oct 19, 2026, ~1:45 PM PDT): put the site on the real domain
behind a password gate with a holding message so he and invited testers can
log in while Lemon Squeezy approval + the production sitting remain pending.
Coordinator decision: proceed. **This pass built and verified the gate on the
vercel.app alias ONLY.** DNS/Porkbun untouched (separate Eric-assisted flip,
records prepared below). Backends unchanged: DEV Supabase + LS TEST mode.
noindex posture unchanged and strengthened (see Headers).

## What was built (source: tree at 95a486d + these four files)

| File | Role |
|---|---|
| `webapp/proxy.ts` | Edge proxy (Next 16 convention; `middleware.ts` is deprecated in this version). Intercepts every route; without a valid gate cookie it serves ONLY the holding page (HTTP 401). Sets `X-Robots-Tag: noindex, nofollow` on every response while the gate is enabled — gate page and behind-gate pages alike. |
| `webapp/lib/gate.ts` | Token logic, Web Crypto only (runs identically at the edge and in Node). Cookie value = HMAC-SHA256(GATE_PASSWORD, fixed message) as hex — derived from the password, never the password itself. Constant-time comparison. Fail closed: no GATE_PASSWORD configured ⇒ nobody passes. |
| `webapp/app/api/gate/route.ts` | The only way in. POST of the password form → constant-time token comparison → sets the cookie and 303-bounces to the originally requested path. Wrong password → 303 back with a generic `?e=1` try-again flag; no cookie set, no failure detail returned. |
| `webapp/public/.well-known/assetlinks.json` | Content `[]` (valid "no statements yet"). Placeholder so the Play-required path exists and stays reachable; the real SHA-256 signing fingerprint replaces it at Play packaging time. |

Gate page: served directly by the proxy as a self-contained HTML response —
it is NOT a rendered app route, so no site header/footer/chrome can leak
into it. Signal Colors palette (paper `#e8ecf0` ground, white card, ember
top rule, ink headings), `color-scheme: light` pinned, Desk mark (brand SVG
inlined; its cream fills are the mark's own artwork fills, as sanctioned),
holding line verbatim — **"Still in training — the Station opens soon."** —
plus one plain line: "If you were invited to test the site, enter the password
you were given." No launch date implied, no certification claimed, no
commerce, no signup links, no outbound links at all. Password field + button
at 48px height (≥44px target law); button white on `#8c1d15` = 9.12:1.

## Native Vercel password protection — evaluated, not used

Vercel's platform Deployment Protection offers Vercel Authentication (viewers
need Vercel accounts — wrong for invited public testers) and Password
Protection, which is not offered on the Hobby plan this preview runs on.
Even where available it protects whole deployments with no per-path
exemptions — `/.well-known/assetlinks.json` could not stay publicly
reachable — and it has no flag the Desk controls for the sitting's takedown.
The middleware gate satisfies every requirement (assetlinks exemption,
GATE_ENABLED kill switch, brand holding page, token cookie), so middleware
is both the better and the only fitting option here.

## Environment variables (names only — values never recorded)

| Name | Type | Targets | State |
|---|---|---|---|
| `GATE_PASSWORD` | sensitive | production, preview | **PLACEHOLDER value set by this pass** (random, held only in the deploy lane's scratch file). Eric supplies the real password → Coordinator swaps it via the Vercel project's env settings (edit `GATE_PASSWORD`) — no code change, then redeploy so the new value takes effect. |
| `GATE_ENABLED` | plain | production, preview | `1` (on). Set to `0` to drop the gate (see Removal). |

## Exemptions (publicly reachable, no gate)

- `/.well-known/*` — Android asset links (future Play requirement).
- `/api/gate` — the gate's own POST endpoint.
- Matcher-level only (not content): `_next/static`, `_next/image`,
  `favicon.ico` — framework assets. The gate page itself needs NO assets
  (fully inline), so nothing of the site's rides on this.
- Everything else is gated: all pages, `/app` and its assets, content APIs
  (`/api/qotd/today` verified), `/login`, `/sitemap.xml`, `/robots.txt`,
  RSC/data requests.

## Verification — raw fetches, cookie jar, no browser (builder's own runs;
Coordinator spot-check still applies per standing rule)

Method: full battery run twice — against a local `next start` build and
against the live alias after deployment — with identical results.

**No cookie** (live alias): `/`, `/products`, `/cert/emt`,
`/profession/wellbeing/help-now` (Corner), `/help`, `/login`, `/sitemap.xml`,
`/robots.txt`, `/api/qotd/today` → **401, gate page only** (~3.2 KB each).
Strip-nothing census of the gate response: brand + holding line + the one
plain line + form labels, nothing else; commerce probes (Buy, checkout,
$59, $99, Lemon, Sign up, PLUS, products, Add to) = **0 hits each**.
Text-extraction of the whole page reads exactly: "The Prevention Desk /
The Prevention Desk / Still in training — the Station opens soon. / If you
were invited to test the site, enter the password you were given. /
Password / Enter".
`/app/`: 308 directory redirect → `/app`, which serves the gate (final 401,
gate page present); `/app/sw.js` and `/app/index.html` → 401 gate. An RSC
request to `/products` → 401 gate. **Nothing leaks.**
`/.well-known/assetlinks.json` → **200 ungated**, body `[]`.
Headers on gated responses: `X-Robots-Tag: noindex, nofollow`,
`Cache-Control: no-store`.

**Wrong password**: POST → 303 to the same page with `?e=1`; **no cookie
set**; the page afterwards still returns 401 gate. No error detail beyond
"That password didn't work."

**Valid cookie** (set through the real gate POST with the placeholder):
`Set-Cookie: pd_gate=<64-char hex token>; Path=/; Max-Age=2592000; Secure;
HttpOnly; SameSite=lax`. With it: `/` 200, `/cert/emt` 200, `/help` 200,
Corner route 200 — real pages, no gate text. Behind-gate `/` carries
`X-Robots-Tag: noindex, nofollow`. Corner strip-nothing census behind the
gate: checkout / lemonsqueezy / "Buy now" / $59 / "Add to cart" = **0**;
crisis content intact (988 present).

**Kill switch / fail-closed** (local): `GATE_ENABLED=0` → `/` serves 200
with no cookie. `GATE_ENABLED=1` with GATE_PASSWORD unset → 401 for
everyone and the POST endpoint lets nobody in.

## Deployment

- ONE consolidated deployment: **dpl_F4stMGzh4b8SQXNcEfiv9GctYiSe**
  (production target, project `the-prevention-desk`), state READY,
  alias read back: **the-prevention-desk.vercel.app** bound to it.
  Delta over the fix-pass build: exactly the 4 new files (304-file manifest).
- Previous build stays READY and recoverable: **dpl_Hdb99GKcWid4mM8ps9rhjnW5NmYb**
  (Fresh-Eyes #2 fix pass + addendum — no gate code in it at all).

## Removal path (for the launch sitting)

1. **Planned takedown (one step, no code change):** in the sitting's
   production env wiring, set `GATE_ENABLED=0` (or omit `GATE_PASSWORD`).
   The gate code ships dark; the proxy passes every request through.
   Note honestly: Vercel env changes take effect on the next deployment —
   the sitting deploys anyway, so the gate drops with that deploy and
   never needs a code edit or a separate redeploy of its own.
2. **Instant rollback (preview only):** re-point the alias to
   **dpl_Hdb99GKcWid4mM8ps9rhjnW5NmYb** — the pre-gate build, still READY.
3. The committed gate files may stay in the tree after launch (dark behind
   the flag) or be deleted in a cleanup pass; neither blocks the sitting.

## DNS flip — PREPARED, NOT EXECUTED

For the later Eric-assisted step that puts the gate on the real domain
(Porkbun; parking records to be deleted at that time per the Sitting
Checklist):

| Record | Value |
|---|---|
| A `@` | `76.76.21.21` |
| CNAME `www` | `cname.vercel-dns.com` |
| Delete | the domain's parking A records |

The domain will also need to be attached to the Vercel project at that step.
Until then the gate lives only on https://the-prevention-desk.vercel.app.

## Handoff state

- Eric's real gate password: NOT yet supplied — when he gives it, swap
  `GATE_PASSWORD` (env edit, names above) and redeploy; testers then use
  that password. The placeholder in place now is known only to the build
  lane's scratch file and should be replaced before testers are invited.
- Nothing purchased, no DNS movement, production Supabase untouched,
  LS untouched, backends exactly as before this pass.

## Gate password swap — Oct 19, 2026, ~2:15 PM PDT

- Eric supplied his chosen gate password (via the Coordinator). It was set
  as the `GATE_PASSWORD` env var value (single entry, targets production +
  preview, type sensitive) through the connector's `edit_project_env`.
  Read-back confirmed by METADATA only: same env id, targets unchanged
  [production, preview], `updatedAt` advanced. The value itself was never
  written to any file, record, commit, or log in this pass.
- Redeployed the identical gate file set: **dpl_E72koi2PvhL7HfRiXMuAjo5HsSv7**
  (READY; alias `the-prevention-desk.vercel.app` read-back binds to it).
  The prior gate deployment dpl_F4stMGzh4b8SQXNcEfiv9GctYiSe stays READY
  as the rollback target.
- Live verification (raw fetch, new deployment):
  - No cookie → **401, gate page only** (holding line present). PASS
  - POST /api/gate with Eric's password → 303 + `pd_gate` cookie set;
    GET / → **200, real homepage**. PASS
  - Corner route (/profession/wellbeing) with cookie → **200, zero
    commerce** on a strip-nothing probe (Buy / checkout / Lemon /
    /products / price points), crisis line 988 present. PASS
  - POST /api/gate with the OLD placeholder → 303 to `/?e=1`, **no cookie
    set**, GET / still **401**. The placeholder no longer opens the gate.
    PASS
- The placeholder scratch file (`~/workspace/tmp-build/preview-deploy/
  gate-placeholder.txt`, outside this repo) was shredded and deleted;
  confirmed absent. The placeholder value now exists nowhere.
- DNS still untouched; the gate still lives only on
  https://the-prevention-desk.vercel.app.

---
**STATE UPDATE (Oct 19, 2026, overnight review rotation — Checker C-3 finding ND-3):** the closing state above ("DNS still untouched; the gate still lives only on https://the-prevention-desk.vercel.app" / "DNS flip — PREPARED, NOT EXECUTED") is SUPERSEDED history. The DNS flip was EXECUTED later on Oct 19, 2026 (Porkbun: A @ → 76.76.21.21 · CNAME www → cname.vercel-dns.com; MX/SPF untouched), the gate is live on the real domain (thepreventiondesk.com returns the 401 holding page), and the current deployment is `dpl_DEEQFvpzDsTyoDCNKpeeKX5Xi6zH` (see `hidden_files/Expedited Redeploy - Desk Marks Cure - 2026-10-19.md`). Read this file's ending as its ~2:15 PM snapshot, not the current deployment state.
**PRECISION NOTE (Oct 20, 2026, overnight review rotation — Checker C-5):** of the STATE UPDATE above, the current-deployment ID (`dpl_DEEQFvpzDsTyoDCNKpeeKX5Xi6zH`) and the gate-live-on-the-real-domain claim are VERIFIED in-repo (`hidden_files/Expedited Redeploy - Desk Marks Cure - 2026-10-19.md` Steps 5–6: deployment READY with both aliases; live fetch of thepreventiondesk.com + www → 401 holding page). The DNS-execution clause itself (the Porkbun A/CNAME values as executed, and "MX/SPF untouched") is **UNVERIFIED-in-repo**: the only in-repo records of those values are prepared/planned tables (this file L130–131; `files/Launch Tap-Through Pack - 2026-10-17.md`; `hidden_files/Directive and Completeness Sweep - 2026-10-17.md`, marked QUEUED), and no in-repo record quotes the live DNS records. No contradiction was found — the execution rests on the Oct 19 main-chat Porkbun session record, outside this repo's evidence; a future DNS read-back (registrar or `dig`) would close the clause in-repo.
