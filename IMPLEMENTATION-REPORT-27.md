# Implementation Report — Increment 27: /flashcards prerender defect cure

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `6b961c3` (Increment 26,
verified first-hand before building; untracked custody
`SLAPPY2-ACCEPTANCE/`, `inc11-logs/`, `incoming/` preserved unstaged,
untouched). Local commit only — no push, no merge, no deploy, no sends,
no spend. Authority: NEXT QUEUE BATCH 26 item 2 under the Standing
Development Authorization (isolated development/testing/defect
correction; not production deployment, store releases, spending, or
destructive changes). Posture unchanged: CLOSURE_ACTIVE,
DEV_ONLY_UNVERIFIED, SME 0/152, pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, original-pool gate closed (`rulingReference` null, untouched),
no content bytes changed, no entitlement semantics changed.

## 1. Defect and reproduction (first-hand)

Filed by the Batch 25 k6 load check: `unstable value new Date() while
prerendering` logged on 100% of /flashcards requests (988/988), 200s
still served, ~860 B/request log flood.

Reproduced first-hand at baseline HEAD: fresh production build (exit 0,
558 pages, no warning at build time —
`inc27-logs/production-build-before.log`), then the new served probe
(`webapp/scripts/prerender-warning-probe.mjs`) against that build:
**11 passed, 3 failed** (`inc27-logs/prerender-warning-probe-before.log`).
Every failure is the warning count, exactly one per request:

- 10x GET /flashcards signed-out (GATE_ENABLED=0): 200 every time,
  locknote face, zero deck data serialized — and **10 `unstable value`
  warnings** in the server log.
- GET /flashcards signed-in (dev `pd_session` cookie): 200, decks
  present — count rises to **11**.
- GET /library, /daily-board, /lab signed-out: 200 each — count rises
  to **14** (one per sibling face).
- Gate-on (GATE_ENABLED=1): GET /flashcards no cookie → **401** gate
  face, no deck data, zero warnings (the proxy answers before the page
  renders).

One raw warning captured whole in
`inc27-logs/server-log-before-sample.log`: `Route "/flashcards": Next.js
encountered the unstable value \`new Date()\` while prerendering`, stack
through `lib/entitlements.server`, and Next's own prescribed fix:
"Render at request time by adding a dynamic data access (e.g.
`await connection()`) before this call".

## 2. Root cause

`app/flashcards/page.tsx` was already correct: `FlashcardsGate` does
`await connection(); const access = await getServerAccess();` — the
estate-wide gate pattern (67 `await connection()` sites). The defect
locus is the component mounted beside it:
`EntitlementsDegradedGate` in
`components/EntitlementsDegradedNotice.tsx` called `getServerAccess()`
**without** first awaiting `connection()` — the one page-level gate in
the estate that did not sequence itself after the request. During the
partial-prerender pass (Cache Components / PPR, `cacheComponents: true`)
the entitlement read therefore ran inside the prerender, and
`buildAccess` → `isPlus(effective)` evaluated its `new Date()` default
parameter there, which Next flags as an unstable value once per
request. 25 app files mount `EntitlementsDegradedGate`, which is why
the sibling faces warn identically; /flashcards is simply where the
load check measured it. (Audit of all other `getServerAccess` callers:
165 call sites; the only other page-level caller without
`connection()` is the layout's Clarity gate — see §5. The rest are API
route handlers, which never prerender, or comment mentions.)

## 3. Cure — no semantics change

One file, `webapp/components/EntitlementsDegradedNotice.tsx` (+13 lines,
of which 11 are the explanatory comment):

```tsx
import { connection } from "next/server";
...
export async function EntitlementsDegradedGate() {
  await connection();
  const access = await getServerAccess();
  return <EntitlementsDegradedNotice access={access} />;
}
```

`connection()` stops prerendering at that point (Next 16 docs,
`node_modules/next/dist/docs/.../connection.md`: "prerendering stops
here"; `new Date()` is its named example), so the date-dependent
entitlement read runs only at request time. Nothing else moves: the
notice still renders only for a signed-in member whose entitlement
read is degraded; `lib/entitlements.ts` date semantics (`isPlus`'s
`new Date()` default and every expiry check) are untouched; no cache
directive, no config change. No semantics ruling was needed — the cure
is the estate's own established gate sequencing applied to the one
gate that lacked it.

Regression instruments added:

- `webapp/scripts/prerender-warning-probe.mjs` (new): boots the
  production build gate-off and gate-on; asserts 200/locknote/no-deck
  signed-out x10, 200/decks signed-in, 200 on three sibling gate
  faces, 401 gate-on, and **zero** `unstable value` lines in both
  server logs. (Deck marker is a card stem verified deck-only by
  source search; the gate face's own taste questions reuse other card
  stems.)
- Journey battery +4 `J-prerender-warning` source pins (connection
  ordering in the degraded gate and the flashcards gate, probe
  coverage, entitlement semantics untouched), none weakened:
  **403 passed, 0 failed** (was 399/0 at Inc26).

## 4. Proof after cure

Fresh production build exit 0 (558 pages, ingestion boundary 188
accounted, /flashcards still ◐ Partial Prerender —
`inc27-logs/production-build.log`), then the probe:
**14 passed, 0 failed** (`inc27-logs/prerender-warning-probe.log`).
Warning count 10 → 0 across ten signed-out /flashcards requests, still
0 after the signed-in request (decks served — entitlement behavior
unchanged) and after the three sibling faces; gate-on still 401 with
no deck data and no warnings.

Full regression, all exit 0, logs in `inc27-logs/`:

| Check | Result |
|---|---|
| Journey battery | 403/0 (+4 J-prerender-warning) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Delivery leak probe | NO LEAKS FOUND (168 served responses) |
| Gate posture probe | ALL POSTURES AS SPECIFIED |
| Served smoke | 19/0 |
| Prerender-warning probe | 14/0 (before: 11/3) |
| tsc --noEmit | 0 (empty log) |
| ESLint, touched files | 0 problems |

No content bytes changed: 235-file `webapp/data/` SHA-256 manifest
identical before/after, manifest hash
`9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
(the standing pin), `diff` empty
(`inc27-logs/data-manifest-before.txt` / `-after.txt`).

One instrument note, recorded plainly: the first leak-probe run failed
to boot (`EADDRINUSE :::3120`) because a manually started sample
server from the before-capture was still holding the port; the
leftover process was killed, ports verified clear, and the probe
re-run clean (NO LEAKS). No check was weakened or skipped.

## 5. Filed, not guessed

- **Layout Clarity gate, same shape, dormant.** `ClarityGate` in
  `app/layout.tsx` calls `getServerAccess()` without `connection()`,
  but only when `NEXT_PUBLIC_CLARITY_ID` is configured; in the
  unconfigured posture it makes no read at all and no warning fires
  (evidenced by every non-degraded-gate face above). If the Clarity ID
  is ever configured, the same one-warning-per-request flood would
  presumably fire estate-wide. Recommended cure when that sitting
  comes: `await connection()` inside the configured branch only, so
  the dormant posture stays byte-identical — to be proven on a
  Clarity-configured build, which this increment did not construct.
  Not changed here: untested layout-path change, outside the filed
  defect's locus.
- Partial prerendering itself was never defeated for the page body —
  /flashcards classified ◐ before and after; the defect was the log
  flood (and a prerender-pass entitlement read that should never have
  run there), now removed.

## 6. Limits

Browser/screen-reader/real-device NOT TESTED (HTTP + server-log level
evidence only). Signed-in proof uses the dev-mode session cookie
posture of this isolated tree; production Supabase-mode entitlement
reads were NOT TESTED here (the sequencing change is transport-
independent, but that is reasoning, not evidence). Nothing pushed,
merged, or deployed; CLOSURE_ACTIVE stands.
