# V-2 — Deletion Response Counters: Root Cause and Fix — 2026-10-18

**Finding:** Vigilance Sweep V-2 (S3) — the three outcome counters read
off the `POST /api/account/delete` response (vouchers released ·
vouchers revealed-detached · orders retained anonymized) failed
intermittently (36/39 in 3 of 5 sweep runs, including from clean store
states), while every disk-state proof passed in every run. Deletion
itself was never in question; the response's *report* of it was.

**Status: ROOT-CAUSED (mechanism demonstrated by minimal reproduction)
and FIXED. Proof below.**

---

## 1. The outcome path, end to end

`POST /api/account/delete` → `deleteOwnAccount()` (`lib/account.server.ts`).
In dev mode (`deleteDevAccount`), the outcome is assembled from tallies
of in-process mutations:

- `vouchersReleased` / `vouchersRevealedDetached` — counted inside
  `DevVoucherStore.prepareForAccountDeletion()` as it mutates the
  voucher store's **in-memory cache** (`lib/vouchers.server.ts`).
- `ordersRetainedAnonymized` — counted inside `applyDevDeletion()`
  (`lib/store.server.ts`) as it mutates the main dev store's
  **in-memory cache**.

Both dev stores (and the tutor store, same pattern) share one design:
**load the JSON file once per process into a module-level cache, never
re-read it, and persist by serializing the whole cache back over the
file.** The counters are therefore tallies of what *the serving
process's cache* did — not reads of the committed file. The Supabase
path has no such seam: its counters come from the row counts of the
committed `update(...).select("id")` statements themselves.

## 2. The mechanism

If the process that answers the delete request is **not the process
the requester thinks it is** — specifically, a leftover `next start`
from a previous battery run still listening on the battery's fixed
port (3114) — then:

1. The battery re-seeds the three store files and sends its requests to
   the port. The lingering process never re-reads the files; its caches
   still hold the **post-deletion state of its own earlier run**
   (identical fixtures → identical state).
2. Its delete phases find nothing to do: no user rows, no held
   vouchers, the order already anonymized. Tallies: **0 / 0 / 0**. The
   response is 200 — from its cache's point of view, truthfully.
3. Each phase then **persists its whole cache over the freshly seeded
   files**, re-stamping the post-deletion state onto disk. Every
   disk-state check the battery runs afterwards **passes** — the disk
   genuinely holds the correct end state, written by the wrong process
   for the wrong reason.

That is the exact V-2 signature: counters fail together (all three or
none), disk always correct, intermittent because it depends entirely
on whether the previous run's server actually died. The
"seed-residue" theory was dead on arrival because the residue was
never in the seeds — it was in a **server**. Two kill-path gaps made
lingering likely: `stopServer`'s process-group kill can miss or race
(the sweep also ran under external timeouts whose kills bypass the
battery's `finally` entirely — no teardown code runs at all), and the
battery never verified that the process answering its port was the
process it booted, nor that teardown had actually silenced the port.

**Corroboration found live during this investigation:** ~9 minutes
after the Vigilance Sweep completed, its own isolated copy's server
(`~/workspace/tmp-vigil/webapp`) was **still listening on port 3114**,
at high CPU. It died only when the platform restarted the service.

## 3. Minimal reproduction (pre-fix code, isolated copy)

Script: `~/workspace/tmp-v2rc/repro.mjs` (seed → boot → delete → leave
server running → re-seed → delete again), run against an isolated copy
of the pre-fix tree:

- Fresh server, fixture state → DELETE → **200, counters 1/1/1**, disk
  correct.
- Server left running, files re-seeded pristine → probe:
  `GET /api/attempts` as A returns **0 attempts from the server's
  cache** while the file on disk holds A's 2 attempts (3 with the
  mirror) — the cache/file divergence shown directly.
- Second DELETE → **200, counters 0/0/0**; disk afterwards =
  post-deletion state → *“battery disk-state checks would ALL PASS;
  response counter checks FAIL (expected 1/1/1)”* — the sweep's 36/39,
  reproduced on demand.

## 4. The fix

### (a) App — the deletion path revalidates against the committed state

Each dev store now tracks a **fingerprint** (SHA-256 of the exact file
bytes it was loaded from / last persisted as) and exports a
revalidation: if the file's current bytes differ from the fingerprint,
the file wins and the cache is reloaded from it (a torn read keeps the
existing cache; a missing file is the committed “no file” state).

- `lib/store.server.ts` — `refreshDevStoreIfFileChanged()`
- `lib/vouchers.server.ts` — `refreshDevVoucherStoreIfFileChanged()`
- `lib/tutor/store.ts` — `refreshDevTutorDbIfFileChanged()` (waits out
  the serialized persist chain first; the atomic rename makes its read
  untornable)
- `lib/account.server.ts` — `deleteDevAccount()` runs all three
  revalidations as **Phase 0**, before targets are collected. After
  Phase 0, every counter in the outcome is tallied from mutations
  applied to the committed state itself — there is no second,
  divergent copy for the response to describe.

Scope, stated honestly: revalidation is wired into the **deletion
path** (the V-2 surface). Ordinary dev reads still serve the
process cache, as the dev stores are designed to; the fingerprint
helpers are in place if another surface ever needs the same cure.
Deletion *semantics* are untouched — cascade completeness, anonymized
order retention, voucher release/detach, and fail-closed behavior are
byte-for-byte the same code paths as before, now running against a
verified-fresh state.

### (b) Harness — the battery can never test a foreign server again

`scripts/account-deletion-audit.mjs`:

- **Unique ports per run** (pid-derived, 3200–3699, clear of the other
  batteries' fixed 3100–3123 range; `PD_DEL_PORT` pins the dev port,
  SB phase rides +1).
- **Preflight:** if either port is already occupied, the battery
  refuses to run (exit 1, before touching any file) — it will never
  again silently test a server it did not boot.
- **Boot identity:** after readiness, the battery asserts its own
  child process is still the live one; a dead child behind an answering
  port aborts the run as a hygiene failure.
- **Teardown proof:** after stopping both servers, the battery proves
  both ports went silent; a survivor fails the whole run loudly
  instead of contaminating the next one.
- **Permanent counter cross-check:** the three outcome counters are
  no longer trusted off the response. Each must equal an independent
  count derived from the store files — the seeded pre-state (which
  rows the fixtures gave A) vs the post-delete disk state (what
  actually happened to those exact rows). Response, seeded
  expectation, and disk count must all three agree. (Replaces the
  three response-only checks one-for-one; the tally stays 39.)

## 5. Proof

All in the isolated copy (`~/workspace/tmp-v2rc/webapp`), code
byte-identical to what landed (verified by `cmp` per file):

- **Repro, post-fix:** the identical stale-server script now returns
  DELETE #2 → **200, counters 1/1/1**, disk correct — Phase 0
  revalidation reloads the re-seeded fixtures into the lingering
  process before anything is tallied.
- **Deletion battery: 39/39, six consecutive runs** — five back-to-back
  from the battery's own seeded clean state, plus a sixth from a
  no-files-at-all start (the null-backup path). Cross-checks green in
  every run; teardown proof executed in every run (ports verified
  silent; no stray processes or dev-db files left).
- **Solo battery at standing counts:** voucher 22/22 · runstate 89/89
  · tierfix 38/38 · profile-library 76/76 · tutor 74/74 · tei 106/106
  · rank10 60/60 · missdeck ALL GREEN · trustfix ALL GREEN · retention
  substantive pass with exactly the pre-existing widget-tsc quirk
  (6× TS2591 over `lib/auth*` — files this fix does not touch; same
  signature as the standing record). Full `next build` compiled
  successfully; ESLint clean on all four changed source files.
  (One scratch-copy artifact, not a regression: tierfix's first copy
  run crashed reading `.devdb.json` because the battery assumes the
  dev-db file pre-exists, as it always does in the real tree; with the
  file present it passes 38/38.)

## 6. What the sitting's A-5 production deletion proof does now

**A-5's standard is unchanged: its evidence is read off the database,
not off the response — and after V-2, that is permanent policy, not a
temporary precaution.** Reasons:

1. A-5 exists to prove a fact about *stored data* — that a person's
   rows are gone and the business records that must survive did. The
   response counters are a *report about* that state. A proof of the
   state must read the state; a report can only corroborate it.
2. The production counters are already DB-derived (row counts of the
   committed updates), so the dev mechanism cannot occur there — but
   V-2's lesson generalizes: any divergence class, including ones not
   yet imagined, shows up first as response-vs-state disagreement.
   Reading the state catches the whole class; trusting the response
   catches none of it.
3. The counters keep their job in A-5 as a **consistency check**: the
   proof records both, and any disagreement between the response and
   the database reads is itself a finding that stops the gate.

So: V-2 closing does not soften A-5. Disk (database) evidence remains
the standard; the response is checked against it, never substituted
for it.

---

*Landed: `lib/account.server.ts`, `lib/store.server.ts`,
`lib/vouchers.server.ts`, `lib/tutor/store.ts`,
`scripts/account-deletion-audit.mjs` + this record. Isolated working
copy and repro retained at `~/workspace/tmp-v2rc/`.*
