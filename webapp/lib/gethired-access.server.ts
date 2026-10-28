/**
 * SERVER-ONLY Get Hired access — the economy's SINGLE swap point
 * (Wave 2a, 2026-10-19).
 *
 * RULED CADENCE (Eric, Oct 20, 2026 — Phase 2 Lane E2, MC-03; this
 * supersedes the E-2 hybrid this module previously implemented):
 * free members earn 1 Passport Tag loop per 7 days · paid (PLUS)
 * members 1 per 24 hours · the accrual clock starts ONLY at
 * completion of a full application run (TASTE M-3: completion = a
 * full run to a verdict — the anchor is lastCompletedAt, the latest
 * consumed stamp on a run whose verdict is sealed; a consumed-but-
 * never-graded run starts no clock) · purchased tags (Run Pack)
 * credit immediately, independent of the timer (TASTE M-2). Routes
 * ask THIS module, never the ledger directly.
 *
 * Dates, never countdowns (design §3.5/§6): eligibility answers carry
 * the DATE the next free (and PLUS) loop opens — surfaces print the
 * date, never a ticking timer.
 *
 * PRE-RATIFICATION NOTE (Passport Tag package, Addendum B §B1.2):
 * tokens currently consume OLDEST-FIRST regardless of source (see
 * consumeUnlock in lib/gethired.server.ts — the oldest unspent loop
 * token is spent, whatever minted it). The package's spend order —
 * FREE → PLUS → PROFILE → PURCHASED — is NOT implemented: it lands
 * at THIS swap point, and only here, when Eric ratifies the package.
 * Until then the "profile" source (the earned profile-completion
 * tag) spends in plain grant order alongside run_pack / grant.
 *
 * Consumption happens at SUBMIT only:
 *  · free / PLUS consumption stamps the run's consumedAt — the stamp
 *    IS the ledger entry for free/PLUS (lastConsumedAt reads it back).
 *  · token consumption goes through consumeUnlock (the seam's
 *    idempotent conditional claim — a token can never be spent twice).
 * A failed later step never un-stamps: once a submit has consumed,
 * the run exists, and abandonment after submit does not refund — the
 * design's abandon economy (§3.3). consumeForRun is therefore called
 * exactly once per run, from the submit route, behind its
 * consumedAt idempotence check.
 */
import type { SessionUser } from "./types";
import type { ServerAccess } from "./entitlements.server";
import {
  consumeUnlock,
  lastCompletedAt,
  lastConsumedAt,
  unspentUnlockCount,
  updateRun,
  type GhRunRecord,
} from "./gethired.server";
import { letterDateLabel } from "./gethired-view";

export type GhAccessVia = "free" | "plus" | "pack";

export interface GhAccessInfo {
  /** Any door is open right now (free, PLUS window, or a token). */
  eligible: boolean;
  /** The door a submit would consume through, in preference order:
   *  the time-based door (free, or PLUS when it opens sooner) before
   *  a banked token — tokens are spent only when no clock door is
   *  open, so a member never burns a token while a free loop waits. */
  via: GhAccessVia | null;
  isPlus: boolean;
  tokenCount: number;
  /** The cadence anchor: the latest completed run's consumption stamp
   *  (field name kept from the pre-ruling interface). */
  lastConsumedAt: string | null;
  /** ISO instant the next FREE loop opens (last COMPLETED run + 7d,
   *  ruled cadence); null when a free loop is already open. */
  nextFreeAt: string | null;
  /** The same, as the printed DATE ("Tue Oct 27"). */
  nextFreeDate: string | null;
  /** ISO instant the PLUS window next opens (+24h, ruled cadence); PLUS only. */
  nextPlusAt: string | null;
  nextPlusDate: string | null;
}

const DAY_MS = 24 * 3600 * 1000;
const FREE_MS = 7 * DAY_MS;
const PLUS_MS = 24 * 3600 * 1000; // ruled cadence (Eric, Oct 20, 2026): paid 1 tag / 24 hours

export async function accessFor(user: SessionUser, access: ServerAccess): Promise<GhAccessInfo> {
  const now = Date.now();
  // Cadence anchor (MC-03): the clock runs from COMPLETION of a full
  // run, never from a bare consumption stamp.
  const last = await lastCompletedAt(user);
  const tokenCount = await unspentUnlockCount(user);
  const isPlus = access.isPlus === true;
  const lastMs = last ? Date.parse(last) : null;

  const freeOpen = lastMs === null || now - lastMs >= FREE_MS;
  const plusOpen = isPlus && (lastMs === null || now - lastMs >= PLUS_MS);

  let via: GhAccessVia | null = null;
  if (freeOpen) via = isPlus ? "plus" : "free";
  else if (plusOpen) via = "plus";
  else if (tokenCount > 0) via = "pack";

  const nextFreeAt = freeOpen || lastMs === null ? null : new Date(lastMs + FREE_MS).toISOString();
  const nextPlusAt = !isPlus || plusOpen || lastMs === null ? null : new Date(lastMs + PLUS_MS).toISOString();

  return {
    eligible: via !== null,
    via,
    isPlus,
    tokenCount,
    lastConsumedAt: last,
    nextFreeAt,
    nextFreeDate: nextFreeAt ? letterDateLabel(nextFreeAt) : null,
    nextPlusAt,
    nextPlusDate: nextPlusAt ? letterDateLabel(nextPlusAt) : null,
  };
}

/**
 * Consume one loop for a run at submit. Returns the basis consumed
 * through, or null when consumption could not land (token claim lost
 * — the caller treats that as ineligible, never a half-state: no
 * stamp is written unless the token claim landed first).
 */
export async function consumeForRun(
  user: SessionUser,
  run: GhRunRecord,
  info: GhAccessInfo,
): Promise<GhAccessVia | null> {
  const via = info.via;
  if (!via) return null;
  const stamp = new Date().toISOString();
  if (via === "pack") {
    const token = await consumeUnlock(user, run.id);
    if (!token) return null; // claim failed ⇒ ineligible, no stamp
    const updated = await updateRun(user, run.id, { consumedAt: stamp });
    return updated ? "pack" : null;
  }
  const updated = await updateRun(user, run.id, { consumedAt: stamp });
  return updated ? via : null;
}

/** The pre-submit statement of what a submit will spend (printed
 *  BEFORE the button, design §3.3): a plain sentence, dates not
 *  timers. Null when no door is open. */
export function consumptionStatement(info: GhAccessInfo): string | null {
  if (info.via === "free") return "Submitting uses this week's free loop.";
  if (info.via === "plus") return "Submitting uses your PLUS loop (24-hour cycle).";
  if (info.via === "pack") return "Submitting uses 1 Run Pack token.";
  return null;
}
