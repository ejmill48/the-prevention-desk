/**
 * Skills Check rep logging — the shared event grammar (CURE-08,
 * Oct 30, 2026; the Stage B instrument's dependency, specced by R&I's
 * requirements note in the R-12 record, Oct 27, 2026).
 *
 * Three events, server-recorded, in the order of a rep's life:
 *   rep_opened       — member key · sheet id · pathway/cert · mode ·
 *                      timestamp · insider flag
 *   rep_completed    — member key · sheet id · timestamp · outcome
 *                      (clean / not-clean) · the break-point step
 *                      numbers as NUMBERS only
 *   drill_prescribed — member key · sheet id · timestamp · drill id
 *
 * F-1 doctrine is a property of this grammar, not a promise around
 * it: the log stores rep METADATA only — never the member's
 * self-critique text. There is no free-text field in any event shape,
 * and the validator below refuses any key outside the per-kind shape,
 * so critique text cannot enter the log through this door at all.
 * No device fingerprinting; the member key is the account's auth id
 * (a pseudonymous UUID — no email, no name is stored in an event).
 *
 * Counting law (the instrument's own): a rep carries its MODE —
 * partner · station · mental. Only physical reps (partner or
 * station) count toward completion and toward a station clear;
 * mental reps are recorded, labeled, and never counted. The mode
 * therefore rides rep_opened and rep_completed, so every completed
 * event is countable or not on its own face.
 */

export type RepEventKind = "rep_opened" | "rep_completed" | "drill_prescribed";

/** partner / station = physical (countable) · mental = recorded,
 *  labeled, never counted (the instrument's counting rule). */
export type RepMode = "partner" | "station" | "mental";

export type RepOutcome = "clean" | "not-clean";

export const REP_EVENT_KINDS: readonly RepEventKind[] = [
  "rep_opened",
  "rep_completed",
  "drill_prescribed",
];

export const REP_MODES: readonly RepMode[] = ["partner", "station", "mental"];

export function isPhysicalMode(mode: RepMode | null): boolean {
  return mode === "partner" || mode === "station";
}

/** One stored event. Fields a kind does not carry are null (mode /
 *  outcome) or empty (breakSteps) — the shape is one row grammar for
 *  every kind, mirroring the estate's event logs (b1_probe_events). */
export interface RepEvent {
  kind: RepEventKind;
  /** The account's auth id — pseudonymous; the Stage B cross-traffic
   *  join key. Never an email or a name. */
  memberKey: string;
  sheetId: string;
  /** The sheet's pathway/cert desk (the sheet record's own desk). */
  pathway: string;
  mode: RepMode | null;
  outcome: RepOutcome | null;
  /** Break-point step numbers — numbers only, ascending, deduped.
   *  Empty on a clean rep. The member's words about a break are
   *  never logged; this array is the whole of what the log knows
   *  about where a rep broke, and it is what makes Stage B's
   *  most-failed-rubric-lines measure computable. */
  breakSteps: number[];
  drillId: string | null;
  /** Set from the account by the server at record time (see
   *  deriveInsiderFlag) — never client-supplied; the validator
   *  refuses the field in a request body. */
  insider: boolean;
  /** ISO timestamp, server-stamped at record time. */
  at: string;
}

/** What a client may send — exactly the fields of one event's life
 *  stage, nothing else. The server stamps memberKey, insider, at. */
export type RepEventInput =
  | { kind: "rep_opened"; sheetId: string; pathway: string; mode: RepMode }
  | {
      kind: "rep_completed";
      sheetId: string;
      pathway: string;
      mode: RepMode;
      outcome: RepOutcome;
      breakSteps: number[];
    }
  | { kind: "drill_prescribed"; sheetId: string; pathway: string; drillId: string };

const SLUG = /^[a-z0-9][a-z0-9-]{0,63}$/;

function isSlug(v: unknown): v is string {
  return typeof v === "string" && SLUG.test(v);
}

function parseBreakSteps(v: unknown): number[] | null {
  if (v === undefined) return [];
  if (!Array.isArray(v) || v.length > 64) return null;
  const out: number[] = [];
  for (const n of v) {
    if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 999) return null;
    if (!out.includes(n)) out.push(n);
  }
  return out.sort((a, b) => a - b);
}

export type RepEventParse =
  | { ok: true; input: RepEventInput }
  | { ok: false; error: string };

/**
 * The strict body validator — the bounds of the requirements note
 * enforced as code. Per kind, the body's keys must be EXACTLY the
 * kind's fields: an unknown key (a critique note, a self-declared
 * insider flag, a client timestamp, anything) refuses the event.
 * A malformed event is a client bug, named, never silently stored.
 */
export function parseRepEventInput(raw: unknown): RepEventParse {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return { ok: false, error: "body must be an object" };
  }
  const body = raw as Record<string, unknown>;
  const kind = body.kind;
  if (kind !== "rep_opened" && kind !== "rep_completed" && kind !== "drill_prescribed") {
    return { ok: false, error: "kind must be rep_opened, rep_completed, or drill_prescribed" };
  }
  const allowed: Record<RepEventKind, string[]> = {
    rep_opened: ["kind", "sheetId", "pathway", "mode"],
    rep_completed: ["kind", "sheetId", "pathway", "mode", "outcome", "breakSteps"],
    drill_prescribed: ["kind", "sheetId", "pathway", "drillId"],
  };
  for (const key of Object.keys(body)) {
    if (!allowed[kind].includes(key)) {
      return { ok: false, error: `field not in the ${kind} shape: ${key}` };
    }
  }
  if (!isSlug(body.sheetId)) return { ok: false, error: "sheetId must be a sheet slug" };
  if (!isSlug(body.pathway)) return { ok: false, error: "pathway must be a desk slug" };
  const sheetId = body.sheetId;
  const pathway = body.pathway;

  if (kind === "drill_prescribed") {
    if (!isSlug(body.drillId)) return { ok: false, error: "drillId must be a drill slug" };
    return { ok: true, input: { kind, sheetId, pathway, drillId: body.drillId } };
  }

  if (body.mode !== "partner" && body.mode !== "station" && body.mode !== "mental") {
    return { ok: false, error: "mode must be partner, station, or mental" };
  }
  const mode = body.mode;
  if (kind === "rep_opened") {
    return { ok: true, input: { kind, sheetId, pathway, mode } };
  }

  if (body.outcome !== "clean" && body.outcome !== "not-clean") {
    return { ok: false, error: "outcome must be clean or not-clean" };
  }
  const breakSteps = parseBreakSteps(body.breakSteps);
  if (breakSteps === null) {
    return { ok: false, error: "breakSteps must be an array of step numbers (integers 1–999)" };
  }
  // The instrument's own terms: a clean rep met every rubric line
  // (no break points); a not-clean rep broke somewhere (at least
  // one). A body claiming both is a contradiction, refused.
  if (body.outcome === "clean" && breakSteps.length > 0) {
    return { ok: false, error: "a clean rep carries no break steps" };
  }
  if (body.outcome === "not-clean" && breakSteps.length === 0) {
    return { ok: false, error: "a not-clean rep names at least one break step (a number)" };
  }
  return {
    ok: true,
    input: { kind, sheetId, pathway, mode, outcome: body.outcome, breakSteps },
  };
}

/** The owner's account email of record (the production auth census).
 *  One named constant, so the day the owner account changes, the
 *  derivation changes in exactly one place. */
export const REP_LOG_OWNER_EMAIL = "ejmill48@msn.com";

/**
 * The insider derivation — the flag is set from the account, never
 * self-declared (a request body carrying it is refused above). The
 * pool excludes insiders; R-01's population law names them: Eric,
 * team accounts, and preview/test insiders. True when ANY holds:
 *  (a) the account is the owner's;
 *  (b) the account's email domain is the Desk's own (team + the
 *      test accounts);
 *  (c) the account holds any ops-granted entitlement (source
 *      "admin" — comp, reviewer, and preview seats are granted,
 *      never purchased).
 * Pure and account-shaped only, so the tally and the route read the
 * same derivation the record names.
 */
export function deriveInsiderFlag(
  user: { email: string },
  entitlements: readonly { source: string }[],
): boolean {
  const email = user.email.trim().toLowerCase();
  if (email === REP_LOG_OWNER_EMAIL) return true;
  if (email.endsWith("@thepreventiondesk.com")) return true;
  return entitlements.some((e) => e.source === "admin");
}
