/**
 * harness-hygiene.mjs — shared port / process / store discipline for every
 * server-booting battery. This generalizes, verbatim in spirit, the pattern
 * the V-2 fix proved in account-deletion-audit.mjs (see
 * hidden_files/Battery Hardening - Ports and Process Discipline -
 * 2026-10-18.md for the incident history and the proof runs).
 *
 * The Oct 18 trap, three times in one day: batteries booted servers on
 * shared FIXED ports; a leftover `next start` from an earlier run kept
 * answering on its port with stale in-memory caches, so a later battery
 * tested a server it did not boot (V-2's intermittent deletion counters);
 * one lane's loop ran `fuser -k` on a shared port and killed sibling
 * lanes' servers mid-run; and batteries sharing the webapp dev store
 * picked up each other's seeded rows (runstate 87/89 contended vs 89/89
 * isolated). The dangerous direction is FALSE GREENS at the launch
 * sitting's hard gate, whose instruments these batteries are.
 *
 * The discipline, for every battery:
 *  1. UNIQUE PORTS — pid-derived inside a per-battery block (map below),
 *     pinnable via a PD_*_PORT env var. Simultaneous runs of different
 *     batteries can never land on the same port.
 *  2. PREFLIGHT — refuse to run if any needed port is already occupied.
 *     A battery must NEVER test a process it did not boot.
 *  3. BOOT IDENTITY — after the ready probe succeeds, assert our own
 *     child is still alive; if the child exited but the port answers,
 *     a foreign server is under test and the run aborts.
 *  4. TEARDOWN PROOF — after stopping our children (by pid / process
 *     group only — NEVER `fuser -k` or any port-based kill), prove every
 *     port went silent. A leaked server fails the run loudly.
 *  5. ISOLATED STORE — each run's dev store lives in a per-run temp
 *     directory (the server resolves its .devdb*.json under
 *     PD_DEVDB_DIR; default remains the server cwd). Batteries seed and
 *     read disk state inside their own directory; the shared
 *     webapp/.devdb*.json is never touched. The one exception is the
 *     deletion battery, whose V-2-proven design deliberately exercises
 *     the shared store under backup/restore + disk cross-check — it
 *     holds the shared-store lock instead.
 *  6. LOCKS — every battery writes a presence lock; bank-swapping /
 *     rebuilding batteries (tei, tutor-eval) hold the tree-mutation
 *     lock and must run alone; everyone else refuses to start while a
 *     tree mutation is in flight. Stale locks (owner pid dead) are
 *     reclaimed loudly — that is also how a killed run's leak is caught
 *     by the next run.
 *
 * Port blocks (base + pid % span; +offsets per battery):
 *   account-deletion (V-2 original, unchanged): 3200 + pid % 500, +1
 *   tutor-audit:        4100 + pid % 90   (ports +0..+3)  PD_TUTOR_PORT
 *   voucher-audit:      4200 + pid % 97   (port  +0)      PD_VOUCHER_PORT
 *   tei-audit:          4300 + pid % 96   (+0 golden, +3 dev) PD_TEI_PORT
 *   runstate-audit:     4400 + pid % 96   (ports +0, +1)  PD_RUNSTATE_PORT
 *   tierfix-audit:      4500 + pid % 97   (port  +0)      PD_TIERFIX_PORT
 *   profile-library:    4600 + pid % 97   (port  +0)      PD_PROFILE_PORT
 *   tutor-eval-harness: 4700 + pid % 97   (port  +0)      PD_EVAL_PORT
 *   taste_cutoff (rig): 4800 + pid % 97   (port  +0)      PD_TASTE_PORT
 *   edition-tab:        4900 + pid % 89   (port  +0)      PD_EDITION_PORT
 *   owner-grant:        5000 + pid % 97   (port  +0)      PD_OWNER_PORT
 *   upgrade-access:     5100 + pid % 97   (port  +0)      PD_UPGRADE_PORT
 *   webhook-cure:       5200 + pid % 97   (port  +0)      PD_WEBHOOK_CURE_PORT
 *
 *  7. DEV-ROUTES FENCE (Error Hunt F-2 cure, Oct 22, 2026) — every
 *     server-booting battery that calls /api/dev/* (register /
 *     entitlements / owner-grant) must put PD_DEV_ROUTES: "1" in its
 *     server child's env, beside GATE_ENABLED: "0". The routes are
 *     default-OFF in every runtime now; without the opt-in they (and
 *     the proxy, for the whole /api/dev/* prefix) answer 404 and the
 *     battery fails loud at its first register call — by design.
 *     /api/dev/owner-grant additionally requires the grant key:
 *     PD_DEV_GRANT_SECRET in the server env + the x-pd-dev-grant-key
 *     header (owner-grant-audit.mjs is the worked example).
 */
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Pid-derived port inside the battery's block; PD_*_PORT pins it. */
export function batteryPort(envName, blockBase, span = 90) {
  const pinned = Number(process.env[envName]);
  if (Number.isFinite(pinned) && pinned > 0) return Math.trunc(pinned);
  return blockBase + (process.pid % span);
}

export function portFree(port) {
  return new Promise((resolve) => {
    const s = net.createServer();
    s.once("error", () => resolve(false));
    s.once("listening", () => s.close(() => resolve(true)));
    s.listen(port, "127.0.0.1");
  });
}

/** Refuse to run when any needed port is already occupied (V-2). */
export async function hygienePreflight(ports, hint = "") {
  for (const port of ports) {
    if (!(await portFree(port))) {
      console.error(
        `HYGIENE FAILURE: port ${port} is already occupied — refusing to run. ` +
          `A battery must never test a server it did not boot (V-2). ` +
          `Kill the lingering server${hint ? `, or ${hint}` : ""}.`,
      );
      process.exit(1);
    }
  }
}

/** After a successful ready probe, prove the answering server is OURS. */
export function assertBootIdentity(child, up, label) {
  if (up && child && child.exitCode !== null) {
    throw new Error(
      `HYGIENE FAILURE: our ${label} child exited but the port answers — ` +
        `a foreign server would be under test, not our fixtures (V-2)`,
    );
  }
}

/** Prove a port went silent after teardown; a survivor fails the run. */
export async function assertPortSilent(port, label) {
  for (let i = 0; i < 20; i++) {
    try {
      await fetch(`http://127.0.0.1:${port}/`, { signal: AbortSignal.timeout(700) });
      // any response at all = something is still listening
    } catch {
      return; // connection refused / aborted — the port is silent
    }
    await sleep(500);
  }
  throw new Error(
    `HYGIENE FAILURE: ${label} port ${port} still answers after teardown — ` +
      `a lingering server would contaminate the next run (V-2)`,
  );
}

// --- isolated per-run dev store ----------------------------------------------
export function isolatedStoreDir(battery) {
  return fs.mkdtempSync(path.join(os.tmpdir(), `pd-${battery}-store-`));
}
export function cleanupStoreDir(dir) {
  try {
    fs.rmSync(dir, { recursive: true, force: true });
  } catch {
    /* temp dir — the OS reaps leftovers */
  }
}

// --- battery presence + shared-resource locks ----------------------------------
// Lock files live in the webapp root, beside the dev stores they guard:
//   .pd-lock-presence-<battery> — held by every server-booting battery
//   .pd-lock-shared-store       — the shared webapp/.devdb*.json files
//   .pd-lock-tree-mutation      — bank-file swaps + bundle rebuilds
function lockPath(webapp, name) {
  return path.join(webapp, `.pd-lock-${name}`);
}
function pidAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}
function readLock(p) {
  try {
    return JSON.parse(fs.readFileSync(p, "utf8"));
  } catch {
    return null;
  }
}

const heldLocks = [];
function writeLock(webapp, name, battery) {
  const p = lockPath(webapp, name);
  const payload = JSON.stringify({
    pid: process.pid,
    battery,
    startedAt: new Date().toISOString(),
  });
  try {
    fs.writeFileSync(p, payload, { flag: "wx" });
  } catch {
    const cur = readLock(p);
    if (cur && pidAlive(cur.pid)) {
      console.error(
        `HYGIENE FAILURE: lock "${name}" is held by battery "${cur.battery}" ` +
          `(pid ${cur.pid}, since ${cur.startedAt}) — refusing to run concurrently. ` +
          `Wait for it to finish; if that process is gone, remove ${p}.`,
      );
      process.exit(1);
    }
    // Stale lock from a dead run — reclaim it loudly. This is also the
    // mechanism that surfaces a killed run's leaked state to the next run.
    console.error(
      `HYGIENE: reclaiming stale lock "${name}" (owner pid ${cur?.pid ?? "?"} is not alive).`,
    );
    fs.writeFileSync(p, payload);
  }
  heldLocks.push(p);
}

/**
 * Acquire this battery's locks. Options:
 *  - sharedStore: this battery exercises the shared webapp/.devdb*.json
 *    (deletion battery only) — exclusive against any other shared-store user.
 *  - treeMutation: this battery rewrites bank files and/or rebuilds the
 *    production bundle (tei, tutor-eval) — it must run ALONE: refuse if
 *    any other battery's presence lock is live, and every other battery
 *    refuses to start while this lock is held.
 */
export function acquireBatteryLocks(webapp, battery, opts = {}) {
  const { sharedStore = false, treeMutation = false } = opts;
  if (treeMutation) {
    for (const f of fs.readdirSync(webapp)) {
      if (!f.startsWith(".pd-lock-presence-")) continue;
      const cur = readLock(path.join(webapp, f));
      if (cur && cur.pid !== process.pid && pidAlive(cur.pid)) {
        console.error(
          `HYGIENE FAILURE: battery "${cur.battery}" (pid ${cur.pid}) is running — ` +
            `this battery rewrites bank files / rebuilds the bundle and must run alone. Refusing to run.`,
        );
        process.exit(1);
      }
    }
  } else {
    const cur = readLock(lockPath(webapp, "tree-mutation"));
    if (cur && pidAlive(cur.pid)) {
      console.error(
        `HYGIENE FAILURE: a tree-mutating battery ("${cur.battery}", pid ${cur.pid}) is running — ` +
          `bank files / the production bundle are in flux. Refusing to run until it finishes.`,
      );
      process.exit(1);
    }
  }
  writeLock(webapp, `presence-${battery}`, battery);
  if (sharedStore) writeLock(webapp, "shared-store", battery);
  if (treeMutation) writeLock(webapp, "tree-mutation", battery);
}

export function releaseBatteryLocks() {
  for (const p of heldLocks.splice(0)) {
    try {
      fs.unlinkSync(p);
    } catch {
      /* already gone */
    }
  }
}
process.on("exit", releaseBatteryLocks);
