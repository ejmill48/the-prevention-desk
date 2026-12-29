# Implementation Report — Increment 28: ClarityGate sequencing cure

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `7ebdf11` (Increment 27,
verified first-hand before building; untracked custody
`SLAPPY2-ACCEPTANCE/`, `inc11-logs/`, `incoming/` preserved unstaged,
untouched). Local commit only — no push, no merge, no deploy, no sends,
no spend. Authority: BATCH 29 item 1 under the Standing Development
Authorization (isolated development/testing/defect correction; not
production deployment, store releases, spending, or destructive
changes), closing the item Increment 27 §5 filed. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152, pricing DEFERRED,
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced, original-pool gate closed (`rulingReference` null, untouched),
no content bytes changed, no entitlement or Clarity semantics changed.

## 1. Defect and reproduction (first-hand, Clarity-configured build)

Increment 27 filed: `ClarityGate` in `app/layout.tsx` called
`getServerAccess()` without `connection()`, but only when
`NEXT_PUBLIC_CLARITY_ID` is configured — dormant in an unconfigured
build. This increment constructed the Clarity-configured build
locally with a dummy ID (`NEXT_PUBLIC_CLARITY_ID=inc28dummy0000`,
inlined at build time; no real Clarity account, no network call to
Clarity — the tag bootstrap was asserted as served markup only,
never executed).

At baseline HEAD, dummy-ID production build exit 0 (558 pages, zero
warnings at build time — `inc28-logs/production-build-clarity-before.log`),
then the served probe: **11 passed, 3 failed**
(`inc28-logs/prerender-warning-probe-clarity-before.log`) — exactly one
`unstable value new Date() while prerendering` warning per request
(10 signed-out /flashcards = 10, +1 signed-in, +1 each on /library,
/daily-board, /lab; gate-on 401, zero warnings). Attribution to
ClarityGate, not the Increment 27 locus: the home face mounts no
`EntitlementsDegradedGate`, yet two GET / requests logged exactly two
warnings, stack through `getServerAccess`
(`inc28-logs/server-log-clarity-before-sample.log`), and the served
home HTML carried `data-clarity-mask="True"` plus the inlined dummy
ID — the configured branch was live. The layout is estate-wide, so
configured, this was one warning per request on every face.

## 2. Cure — no semantics change

`webapp/app/layout.tsx` only (plus probe/journey instruments):
inside the configured branch only, `await connection()` before
`getServerAccess()`, exactly the estate gate sequencing and
Increment 27's cure shape:

```tsx
async function ClarityGate() {
  if (!CLARITY_ID) return <ClarityLoader teenSession={false} />;
  await connection();
  const access = await (await import("@/lib/entitlements.server")).getServerAccess();
  return <ClarityLoader teenSession={["teen", "suspended"].includes(access.kind)} />;
}
```

The dormant posture is byte-identical in behavior: ID unset → no
access read, no `connection()`, `teenSession` false. The
teen/suspended stand-down, the strict-mask `<body>` attribute, and
`lib/entitlements.ts` date semantics are untouched; no cache
directive, no config change.

Instruments: `webapp/scripts/prerender-warning-probe.mjs` extended —
`PROBE_CLARITY_ID` set asserts the configured posture on the home
face (200, `data-clarity-mask="True"`, dummy ID inlined, zero
warnings); unset asserts the dormant posture (200, no mask, zero
warnings). Journey battery +4 `J-clarity-gate` source pins
(connection ordering, dormant branch first, stand-down + mask
unchanged, probe coverage), none weakened: **407 passed, 0 failed**
(was 403/0 at Inc27).

## 3. Proof after cure

Clarity-configured (dummy ID) fresh build exit 0 (558 pages,
ingestion boundary 188 accounted, zero build-time warnings —
`inc28-logs/production-build-clarity.log`), probe with
`PROBE_CLARITY_ID` set: **18 passed, 0 failed**
(`inc28-logs/prerender-warning-probe-clarity.log`). Warning count
zero on the home face, across ten signed-out /flashcards, after the
signed-in request (decks served), after the three sibling faces,
and gate-on (401, no deck data).

Unconfigured fresh build exit 0 (558 pages, boundary 188, zero
build-time warnings — `inc28-logs/production-build.log`), probe
unset: **17 passed, 0 failed**, dormant posture asserted (no mask)
— behavior with the ID unset unchanged.

Full regression on the unconfigured build, all exit 0, logs in
`inc28-logs/`:

| Check | Result |
|---|---|
| Journey battery | 407/0 (+4 J-clarity-gate) |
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
| Prerender-warning probe | 18/0 configured, 17/0 unconfigured (before: 11/3 configured) |
| tsc --noEmit | 0 (empty log) |
| ESLint, touched files | 0 problems |

No content bytes changed: 235-file `webapp/data/` SHA-256 manifest
identical before/after, manifest hash
`9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
(the standing pin), `diff` empty
(`inc28-logs/data-manifest-before.txt` / `-after.txt`).

One instrument note, recorded plainly: the first leak-probe and
gate-posture runs failed to boot (`EADDRINUSE :::3120/3121`) —
four orphaned `next-server` processes (PPID 1, started 12:36 PST,
before this increment, same tree) held ports 3120–3123. The orphans
were killed, ports verified clear, and both probes re-run clean
(NO LEAKS; ALL POSTURES AS SPECIFIED). No check was weakened or
skipped.

## 4. Limits

Browser/screen-reader/real-device NOT TESTED (HTTP + server-log
level evidence only). The Clarity tag itself was never executed and
no Clarity network call was made; a real-ID production build and
the teen-session stand-down against a live teen account were NOT
TESTED (signed-in proof uses the dev-mode session cookie, kind
standard; production Supabase-mode reads NOT TESTED — the sequencing
change is transport-independent, but that is reasoning, not
evidence). Nothing pushed, merged, or deployed; CLOSURE_ACTIVE
stands.
