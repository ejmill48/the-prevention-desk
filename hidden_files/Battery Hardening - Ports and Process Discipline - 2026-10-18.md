# Battery Hardening — Ports and Process Discipline — 2026-10-18

**Status: COMPLETE. All server-booting batteries hardened to the V-2 pattern; proof bar (a)–(d) all demonstrated. Tally semantics unchanged — same checks, same counts, on every battery.**

## Why

On Oct 18 alone, three lanes were bitten by the same trap:

1. **V-2 (deletion counters):** a leftover `next start` on the fixed port 3114 answered the next run from stale in-memory caches — disk state always correct, response counters intermittently wrong (36/39 vs 39/39). Root-caused and fixed in the deletion battery (pid-derived ports · preflight refusal · boot-identity assertion · teardown proof · disk cross-check).
2. **The fuser incident:** a lane's ad-hoc loop ran `fuser -k 3100/tcp` between audits and killed a sibling lane's server mid-run (documented in `Tutor Canary C-Fix - 2026-10-18.md`). A census for this pass confirms **no battery script ever contained a fuser/port-kill pattern** — it lived only in that interactive loop. The discipline is now codified so it cannot migrate into a script: a battery kills only its own child, by pid / process group.
3. **Shared-store cross-talk:** a runstate run against the shared dev store picked up foreign rows — **87/89 contended vs 89/89 isolated**.

The dangerous direction is **false greens at the sitting hard gate**, whose instruments these batteries are. A battery that silently tests a foreign server or a neighbor's fixtures can print a perfect score for a product that was never exercised.

## What changed

### Shared module — `webapp/scripts/harness-hygiene.mjs` (new)

Generalizes the V-2 pattern verbatim in spirit; every battery imports it:

- **`batteryPort(envName, blockBase, span)`** — pid-derived port inside a per-battery block; `PD_*_PORT` pins it.
- **`hygienePreflight(ports)`** — refuses to run (exit 1) if any needed port is occupied. A battery never tests a process it did not boot.
- **`assertBootIdentity(child, up, label)`** — after the ready probe, if our child exited but the port answers, a foreign server is under test: abort.
- **`assertPortSilent(port, label)`** — after teardown, proves the port went silent (any response in ~10 s of retries = hygiene failure, run exits 1 even on a green tally). Also used mid-run before restart cells (tutor F1, runstate P3(e)) so a survivor can't be mistaken for the reboot.
- **`isolatedStoreDir(battery)` / `cleanupStoreDir(dir)`** — per-run temp store directory.
- **`acquireBatteryLocks(webapp, battery, {sharedStore, treeMutation})`** — presence locks (`.pd-lock-presence-<battery>`), a shared-store lock, and a tree-mutation lock. Stale locks (owner pid dead) are reclaimed **loudly, naming the dead battery and pid**; locks release on process exit.

Port map (base + pid % span): deletion **3200 + pid % 500** (V-2 original, unchanged) · tutor **4100** (+0..+3) · voucher **4200** · tei **4300** (+0 golden, +3 dev) · runstate **4400** (+0, +1) · tierfix **4500** · profile-library **4600** · tutor-eval **4700** · taste-cutoff rig **4800**.

### App-side enabler — `PD_DEVDB_DIR` (3 one-line changes)

`lib/store.server.ts`, `lib/vouchers.server.ts`, `lib/tutor/store.ts`: the dev-store path now resolves as `path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), ".devdb…json")`. **Unset (every real run), behavior is byte-identical to before.** Batteries pass their per-run directory to the servers they boot; each battery seeds and disk-reads inside its own directory. The shared `webapp/.devdb*.json` is never touched by a battery anymore (md5s verified identical before and after this entire pass: `.devdb.json` `4e54c36c…`, `.devdb-tutor.json` `77f98720…`).

### Per battery

| Battery | Ports | Store | Locks | Notes |
|---|---|---|---|
| account-deletion (39) | unchanged (V-2) | shared, by design | **+ shared-store lock** | The one deliberate shared-store user: its backup/restore + disk cross-check ARE the V-2 proof. The lock closes the last hole — a second shared-store run can no longer seed/restore over it. Everything else in the file untouched. |
| tutor-audit (74) | 3100–3103 → 4100 block | isolated | presence | Identity asserted at all 4 boots; F1 restart proves silence before rebooting; teardown proof on all 4 ports. |
| voucher-audit (22) | 3107 → 4200 block | isolated | presence | Backup/restore calls now operate on the isolated paths (no-ops); shared files untouched. |
| tei-audit (106) | 3110/3113 → 4300 block | isolated | presence + **tree-mutation** | Identity at all 4 boots (golden + dev A/B/C); teardown proof per boot. |
| runstate-audit (89) | 3121/3122 → 4400 block | isolated | presence | Phase-3 stores now start empty by construction (the old shared-store restore made phase contents depend on whatever dev had left behind); P3(e) restart cell proves silence before reboot. |
| tierfix-audit (38) | 3123 → 4500 block | isolated | presence | Phase 3 (configured sweep) hardened identically. `readDb` treats a missing isolated file as the empty store (the held-event check reads before any write — semantics identical: no file ⇒ no rows). |
| profile-library (76) | 3123 → 4600 block | isolated | presence | Note the old map had tierfix and profile-library BOTH on fixed 3123. |
| tutor-eval-harness (124) | 3300 → 4700 block | isolated | presence + **tree-mutation** | The shared-store snapshot/restore dance (`/tmp/tdoc1-snapshots`) is retired. The SIGKILL-and-hope finally is replaced by stop + silence proof. It grades the bundle built from HEAD banks, so it mutually excludes bank-swapping/rebuilding runs. |
| taste_cutoff_proofs (44, `tmp-build/rig/`) | 3137 → 4800 block | isolated | presence | Imports the shared module by absolute path (its own tree carries only jsdom). SIGKILL-only finally replaced by TERM→KILL + silence proof. **Disk-only change** — tmp-build is not a git repo and this rig has no copy under `hidden_files/build-tooling/` (verified); nothing to keep cmp-identical. |
| missdeck · trustfix · retention · rank10 | — | — | — | Reviewed: none boots a server or touches the dev store over HTTP (in-process compiles / remote dev-Supabase reads). No changes; all re-run green below. |
| pregenerate-explanations | — | — | — | Reviewed: an operator tool that takes an explicit `--base-url`; it boots nothing. Unchanged by design — the operator names the target. |

**Tree-mutation rule:** tei and tutor-eval rewrite bank files and/or rebuild the production bundle. They hold the tree-mutation lock, refuse to start while any other battery's presence lock is live, and every other battery refuses to start while a tree mutation is in flight. Ordinary batteries (tutor, runstate, voucher, …) run concurrently with each other freely — proof (c).

**Pre-existing drift noted, not touched:** `hidden_files/build-tooling/` copies of `build_pack.py`, `buy_gen.py`, `gen_certs.py` already differ from `~/workspace/tmp-build/` (other lanes' state). No file changed by this pass has a synced copy.

## Proof

### (a) Every battery at standing counts on the hardened harness — final sequential sweep

```
voucher-audit:           22 passed, 0 failed
tierfix-audit:           38 passed, 0 failed
profile-library-audit:   76 passed, 0 failed
account-deletion-audit:  39 passed, 0 failed
runstate-audit:          89 passed, 0 failed
tutor-audit:             74 passed, 0 failed
tutor-eval-harness:      TOTAL: 124/124 (frozen v1 113/113 + X 11/11)
tei-audit:               106 passed, 0 failed
missdeck-audit:          ALL GREEN
trustfix-audit:          ALL GREEN
rank10-audit:            60 passed, 0 failed
taste_cutoff_proofs:     44 passed, 0 failed
```

Retention: substantive checks pass; its widget-tsc step still fails with the known **6× TS2591 over `lib/auth*`** — A/B-proven pre-existing in this pass (identical failure count and exit code with this pass's lib edits stashed). Not a regression; the tooling lane owns it, as before.

### (b) Negative proof — a stale server is never tested

Planted a `next start` on tierfix's OLD fixed port 3123 (HTTP 200). Unpinned tierfix run: **38/38 on its own pid-derived port, stale server ignored and left running** (the battery kills nothing it didn't boot). Then `PD_TIERFIX_PORT=3123`:

```
HYGIENE FAILURE: port 3123 is already occupied — refusing to run.
A battery must never test a server it did not boot (V-2).
```

exit 1. The planted server was afterwards removed by its exact pid.

### (c) Concurrency proof — tutor + runstate simultaneously

Both launched in the same second, overlapping for their full runs:

```
TUTOR AUDIT:    74 passed, 0 failed   (exit 0)
runstate-audit: 89 passed, 0 failed   (exit 0)
```

Different port blocks, different store directories, no lock contention. (Pre-hardening, the contended shared-store runstate scored 87/89.)

### (d) Deliberate leak — caught by the next run

Tutor battery (pid 5825) started; once its server answered on its derived port 4165, the battery process was **SIGKILLed** — no finally, no teardown. Result: the server kept answering (HTTP 200, leaked) and `.pd-lock-presence-tutor` remained, naming pid 5825. The next run, pinned onto the leaked port, caught it twice in one breath:

```
HYGIENE: reclaiming stale lock "presence-tutor" (owner pid 5825 is not alive).
HYGIENE FAILURE: port 4165 is already occupied — refusing to run. …
```

The leaked server was then removed by its listening pid (5898, via `ss -ltnp`); port verified silent; no lock or server residue remained. A mid-run leak inside a live battery is likewise caught by that battery's own teardown proof (assertPortSilent gates the exit code on every battery).

## Standing rules from this pass

1. New batteries import `harness-hygiene.mjs` — no hand-rolled ports, no fixed ports, no exceptions.
2. A battery kills only its own children, by pid/process group. Port-based kills (`fuser -k`, `pkill -f <port>`) are banned in scripts and loops alike.
3. Hygiene failures are **run failures**, never tally entries: preflight refusal exits before the tally exists; teardown-proof failure exits 1 after it.
4. The shared dev store has exactly one battery user (deletion, under its lock). Everything else runs isolated.
5. Bank-swapping/rebuilding batteries run alone (tree-mutation lock).

Production was never touched (the `PD_DEVDB_DIR` default preserves production behavior exactly; Supabase mode never selects the dev stores).
