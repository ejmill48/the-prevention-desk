import { CERTS } from "./certs";
import { ownsProduct } from "./entitlements";
import { weakestDomainForCert } from "./countdownPlan";
import type { AttemptRecord, CertSlug, Entitlement } from "./types";

/**
 * SECOND ATTEMPT — the U10 Rescue Door's pure core (Oct 27, 2026;
 * build record: files/U10 Rescue Door - Build Record - Re-Spec -
 * 2026-10-27.md; proposal of record: files/U10 - Prepared Sheet -
 * Failed-Candidate Rescue Door and Community Tier - 2026-10-26.md,
 * as annotated of record the same day under seat ruling F-4).
 *
 * The door in one paragraph: a candidate who did not pass brings
 * their OWN result — the door is a result-entry surface, because the
 * Desk cannot see an ICC / NFPA / NREMT score report — and the entry
 * is keyed to what that regulator's report ACTUALLY prints, as read
 * first-hand on the regulators' own sources (the re-spec's Step B):
 *
 *   · NREMT (EMT): the report is a whole-exam SCALED SCORE
 *     (100–1500, passing point 950) plus a graphical depiction of
 *     distance from the standard. NO domain-level performance
 *     exists on it. Entry = pass/fail · scaled score · exam date ·
 *     attempt number. The readout renders DISTANCE-FROM-STANDARD and
 *     the retake clock (15 days · remediation after three failures ·
 *     six chances total); domain diagnosis is supplied by the Desk's
 *     own measurement, never by the candidate's report — "your
 *     report says how far, the Desk's diagnostic says where."
 *   · ICC (FI-I / FI-II): a failing candidate receives the numeric
 *     scaled score (75 passes) AND a Diagnostic Report printing the
 *     percentage of correct answers PER CONTENT AREA. The ICC
 *     adapter keeps the RICHER input: entered per-content-area
 *     percentages, copied as printed, drive the diagnosis directly.
 *     Retake clock: NO mandatory waiting period; six attempts in
 *     any six-month period, fee at every attempt.
 *   · NFPA (CFI): pass/fail ONLY — "the actual exam score or
 *     percentage will not be disclosed" — plus a diagnostic
 *     infographic showing performance per content area RELATIVE to
 *     the candidate's other areas. Entry = pass/fail · exam date ·
 *     attempt number (of 3, inside the 12-month window from the
 *     original authorization) · the relative standing as the
 *     candidate reads it off the infographic, labeled RELATIVE
 *     everywhere it renders. Diagnosis routes through the Desk's
 *     own measurement, as EMT's does.
 *   · FF-I / FF-II: no national exam and no report form the Desk
 *     has verified — the road page prints NO retake numbers and
 *     says plainly that the testing authority's rules govern.
 *
 * The seven honesty fences of the sheet are discharged here and in
 * the surfaces by mechanism, not by intention (each is enumerated in
 * the build record): the Desk guarantees its RESPONSE (readout ·
 * diagnosis · dated plan · drills), never the outcome; result data
 * lives only in the member's own record (R-4 — the store has
 * exactly one reader, the owning account, through
 * lib/second-attempt.server.ts); the owner price is COMPUTED from
 * verified entitlements, never self-declared; PLUS10 never scopes
 * to the Reset; no countdown in the flow runs on anything but the
 * candidate's own regulatory window, stated as fact.
 *
 * This module is pure: no storage, no clock reads (callers pass
 * `today` as yyyy-mm-dd), no fetching. The validator below is the
 * ONLY shape an entered result may take — the API route runs it on
 * every write, and it builds the stored entry from named fields
 * only, so nothing else a caller sends (a user id, a price, a
 * discount) can enter the record by construction.
 */

/* ------------------------------------------------------------------ */
/* Families, entry shapes, validation                                  */
/* ------------------------------------------------------------------ */

export type ExamFamily = "nremt" | "icc" | "nfpa" | "local";

export const CERT_FAMILY: Record<CertSlug, ExamFamily> = {
  emt: "nremt",
  fi1: "icc",
  fi2: "icc",
  cfi: "nfpa",
  ff1: "local",
  ff2: "local",
};

/** One content-area line of an ICC Diagnostic Report, as printed:
 *  the area's name copied exactly, the percentage of correct answers
 *  the report prints for it, and the Desk blueprint domain the
 *  MEMBER matched it to (the match is the member's, shown wherever
 *  the plan uses it — the Desk does not silently re-key a
 *  regulator's area to its own blueprint). */
export interface EnteredAreaScore {
  area: string;
  pctCorrect: number;
  deskDomain: string;
}

/** A CFI domain's relative standing as the candidate reads it off
 *  NFPA's infographic: ahead of, among, or behind their other
 *  domains. Relative by construction — there is no number to enter,
 *  because NFPA discloses none. */
export type RelativeStanding = "ahead" | "middle" | "behind";

export interface EnteredRelativeMark {
  domain: string;
  standing: RelativeStanding;
}

export interface EnteredResult {
  cert: CertSlug;
  family: ExamFamily;
  outcome: "fail" | "pass";
  /** yyyy-mm-dd the exam was sat. */
  examDate: string;
  /** NREMT fail: the printed scaled score (100–949 on a fail).
   *  ICC fail: the printed numeric scaled score (0–74; 75 passes).
   *  Null everywhere else — on an ICC/NREMT pass the numeric score
   *  is not the report's form (ICC reports PASS with no number), and
   *  NFPA never discloses one at all. */
  scaledScore: number | null;
  /** NREMT: 1–6 (six chances total). NFPA: 1–3 (three attempts in
   *  the authorization window). Local: the member's own count, if
   *  they enter it. ICC: null (the window cap is counted from the
   *  entered exam DATES on file, not from a self-declared count). */
  attemptNumber: number | null;
  /** ICC only: the code edition the exam was sat on, as printed. */
  edition: string | null;
  /** ICC only: the Diagnostic Report's content areas, as printed. */
  areas: EnteredAreaScore[];
  /** NFPA only: the date of the original exam authorization — the
   *  anchor of the 12-month, three-attempt window. */
  authorizationDate: string | null;
  /** NFPA only: the infographic's relative reading, as entered. */
  relative: EnteredRelativeMark[];
  /** ISO timestamp the entry was recorded (set server-side). */
  enteredAt: string;
}

/** The NFPA CFI-I program's four content areas and weights (NFPA
 *  CFI-I Program Overview, 2025, read first-hand Oct 27, 2026) —
 *  the domains the diagnostic infographic speaks in. These are the
 *  PROGRAM's domains, deliberately not the Desk's bank domains:
 *  the member reads their report in the program's words. */
export const CFI_PROGRAM_DOMAINS: { name: string; weightPct: number }[] = [
  { name: "Administration", weightPct: 25 },
  { name: "Fire Protection Systems & Equipment", weightPct: 30 },
  { name: "Storage, Handling & Use of Hazardous Substances and Materials", weightPct: 15 },
  { name: "Occupancy Requirements", weightPct: 30 },
];

/* Date helpers — all UTC, all yyyy-mm-dd. The countdown builder's
 * own helpers are module-private, so the door carries its own; the
 * arithmetic is simple calendar math and the harness foots it. */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isISODate(value: unknown): value is string {
  if (typeof value !== "string" || !ISO_DATE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

export function addDaysISO(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function addMonthsISO(iso: string, months: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d.toISOString().slice(0, 10);
}

/** Signed whole days from a to b (b − a). */
export function daysBetweenISO(a: string, b: string): number {
  const ms = new Date(`${b}T00:00:00Z`).getTime() - new Date(`${a}T00:00:00Z`).getTime();
  return Math.round(ms / 86_400_000);
}

function isIntIn(value: unknown, lo: number, hi: number): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= lo && value <= hi;
}

/**
 * THE entry validator. Builds an EnteredResult (minus enteredAt,
 * which the server stamps) from named fields only, or returns null.
 * Every refusal is a report-form fact, not a policy: a scaled score
 * on an NFPA entry is refused because NFPA discloses none; an EMT
 * fail without a score is refused because the report prints one; an
 * EMT "fail" at 950+ is refused because 950 IS the passing point —
 * the mechanism will not store a contradiction and call it a result.
 */
export function validateEnteredResult(
  input: unknown,
  today: string,
): Omit<EnteredResult, "enteredAt"> | null {
  if (typeof input !== "object" || input === null) return null;
  const raw = input as Record<string, unknown>;
  const cert = raw.cert;
  if (typeof cert !== "string" || !(cert in CERTS)) return null;
  const certSlug = cert as CertSlug;
  const family = CERT_FAMILY[certSlug];
  const outcome = raw.outcome;
  if (outcome !== "fail" && outcome !== "pass") return null;
  const examDate = raw.examDate;
  if (!isISODate(examDate)) return null;
  if (examDate > today) return null; // an exam sat in the future is not a result
  if (examDate < "2020-01-01") return null;

  const base: Omit<EnteredResult, "enteredAt"> = {
    cert: certSlug,
    family,
    outcome,
    examDate,
    scaledScore: null,
    attemptNumber: null,
    edition: null,
    areas: [],
    authorizationDate: null,
    relative: [],
  };

  if (family === "nremt") {
    if (!isIntIn(raw.attemptNumber, 1, 6)) return null;
    base.attemptNumber = raw.attemptNumber;
    if (outcome === "fail") {
      // The failed candidate's report prints the scaled score; a
      // fail AT or ABOVE the 950 passing point contradicts the
      // standard itself and is refused, not stored.
      if (!isIntIn(raw.scaledScore, 100, 949)) return null;
      base.scaledScore = raw.scaledScore;
    } else {
      // A pass entry may carry the printed score or none; if it
      // carries one it must sit at or above the passing point.
      if (raw.scaledScore !== null && raw.scaledScore !== undefined) {
        if (!isIntIn(raw.scaledScore, 950, 1500)) return null;
        base.scaledScore = raw.scaledScore;
      }
    }
    return base;
  }

  if (family === "icc") {
    if (raw.edition !== "2021" && raw.edition !== "2024") return null;
    base.edition = raw.edition;
    if (outcome === "fail") {
      // ICC reports the numeric scaled score to failers only (75
      // passes, and a pass is reported as PASS with no number).
      if (!isIntIn(raw.scaledScore, 0, 74)) return null;
      base.scaledScore = raw.scaledScore;
    } else if (raw.scaledScore !== null && raw.scaledScore !== undefined) {
      return null; // a numeric score on an ICC pass is not the report's form
    }
    const areas = raw.areas ?? [];
    if (!Array.isArray(areas) || areas.length > 12) return null;
    const deskDomains = CERTS[certSlug].domains;
    for (const row of areas) {
      if (typeof row !== "object" || row === null) return null;
      const r = row as Record<string, unknown>;
      if (typeof r.area !== "string") return null;
      const area = r.area.trim();
      if (area.length === 0 || area.length > 80) return null;
      if (!isIntIn(r.pctCorrect, 0, 100)) return null;
      if (typeof r.deskDomain !== "string" || !deskDomains.includes(r.deskDomain)) return null;
      base.areas.push({ area, pctCorrect: r.pctCorrect, deskDomain: r.deskDomain });
    }
    return base;
  }

  if (family === "nfpa") {
    if (!isIntIn(raw.attemptNumber, 1, 3)) return null;
    base.attemptNumber = raw.attemptNumber;
    if (raw.scaledScore !== null && raw.scaledScore !== undefined) return null; // NFPA discloses no score
    const auth = raw.authorizationDate;
    if (!isISODate(auth)) return null;
    if (auth > examDate) return null; // authorization precedes the sitting
    if (examDate > addMonthsISO(auth, 12)) return null; // outside the 12-month window the report cannot exist in this form
    base.authorizationDate = auth;
    const relative = raw.relative ?? [];
    if (!Array.isArray(relative) || relative.length === 0 || relative.length > CFI_PROGRAM_DOMAINS.length) return null;
    const seen = new Set<string>();
    for (const row of relative) {
      if (typeof row !== "object" || row === null) return null;
      const r = row as Record<string, unknown>;
      if (typeof r.domain !== "string" || !CFI_PROGRAM_DOMAINS.some((d) => d.name === r.domain)) return null;
      if (seen.has(r.domain)) return null;
      seen.add(r.domain);
      if (r.standing !== "ahead" && r.standing !== "middle" && r.standing !== "behind") return null;
      base.relative.push({ domain: r.domain, standing: r.standing });
    }
    return base;
  }

  // local (FF-I / FF-II): the testing authority's report form is not
  // one the Desk has verified, so the entry is the outcome, the
  // date, and the member's own attempt count if they enter it —
  // and nothing with a number the Desk cannot stand behind.
  if (raw.scaledScore !== null && raw.scaledScore !== undefined) return null;
  if (raw.attemptNumber !== null && raw.attemptNumber !== undefined) {
    if (!isIntIn(raw.attemptNumber, 1, 12)) return null;
    base.attemptNumber = raw.attemptNumber;
  }
  return base;
}

/** Suggest the Desk blueprint domain an ICC content-area name most
 *  plausibly maps to, by shared-word overlap — a SUGGESTION the
 *  member confirms or changes in the form; the confirmed match is
 *  what gets stored and printed. Falls back to the cert's first
 *  blueprint domain when nothing overlaps. */
export function suggestDeskDomain(cert: CertSlug, areaName: string): string {
  const domains = CERTS[cert].domains;
  const words = new Set(
    areaName.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 2),
  );
  let best = domains[0];
  let bestScore = 0;
  for (const d of domains) {
    const score = d
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2 && words.has(w)).length;
    if (score > bestScore) {
      bestScore = score;
      best = d;
    }
  }
  return best;
}

/* ------------------------------------------------------------------ */
/* Readouts — the entered result rendered back, exactly as entered     */
/* ------------------------------------------------------------------ */

export const NREMT_PASSING_POINT = 950;
export const NREMT_SCORE_FLOOR = 100;
export const NREMT_SCORE_CEILING = 1500;
export const NREMT_RETEST_WAIT_DAYS = 15;
export const NREMT_MAX_ATTEMPTS = 6;
export const NREMT_FEE_PER_ATTEMPT = 104;

export interface EmtReadout {
  /** Points below the 950 passing point (fail entries only). */
  distancePoints: number;
  /** examDate + 15 days — the earliest date NREMT permits a retest. */
  earliestRetestDate: string;
  /** True when the NEXT attempt is the fourth: remedial education
   *  must be uploaded with that attempt's application. */
  remediationRequired: boolean;
  attemptsUsed: number;
  attemptsRemaining: number;
  /** True at the sixth chance: the readout carries no plan past it. */
  ceilingReached: boolean;
}

export function emtReadout(result: EnteredResult): EmtReadout | null {
  if (result.family !== "nremt" || result.outcome !== "fail") return null;
  if (result.scaledScore === null || result.attemptNumber === null) return null;
  return {
    distancePoints: NREMT_PASSING_POINT - result.scaledScore,
    earliestRetestDate: addDaysISO(result.examDate, NREMT_RETEST_WAIT_DAYS),
    remediationRequired: result.attemptNumber >= 3,
    attemptsUsed: result.attemptNumber,
    attemptsRemaining: NREMT_MAX_ATTEMPTS - result.attemptNumber,
    ceilingReached: result.attemptNumber >= NREMT_MAX_ATTEMPTS,
  };
}

export const ICC_PASSING_SCALED = 75;
export const ICC_CAP_ATTEMPTS = 6;
export const ICC_CAP_WINDOW_MONTHS = 6;

export interface IccReadout {
  /** The entered content areas ranked weakest-first, as printed. */
  areasRanked: EnteredAreaScore[];
  weakestArea: EnteredAreaScore | null;
  /** Entered ICC attempts on file (this cert) whose exam dates fall
   *  inside the six-month window ending at the latest exam date —
   *  the count ICC's six-in-six-months cap runs on. */
  attemptsInWindow: number;
  capReached: boolean;
  windowStart: string;
}

export function iccReadout(history: EnteredResult[]): IccReadout | null {
  const icc = history.filter((r) => r.family === "icc");
  if (icc.length === 0) return null;
  const latest = [...icc].sort((a, b) => (a.examDate < b.examDate ? 1 : -1))[0];
  const windowStart = addMonthsISO(latest.examDate, -ICC_CAP_WINDOW_MONTHS);
  const attemptsInWindow = icc.filter(
    (r) => r.examDate > windowStart && r.examDate <= latest.examDate,
  ).length;
  const areasRanked = [...latest.areas].sort((a, b) => a.pctCorrect - b.pctCorrect);
  return {
    areasRanked,
    weakestArea: areasRanked[0] ?? null,
    attemptsInWindow,
    capReached: attemptsInWindow >= ICC_CAP_ATTEMPTS,
    windowStart,
  };
}

export const NFPA_MAX_ATTEMPTS = 3;
export const NFPA_WINDOW_MONTHS = 12;

export interface NfpaReadout {
  attemptsUsed: number;
  attemptsRemaining: number;
  /** authorizationDate + 12 months — the window's last day. */
  windowEnd: string;
  /** Domains the member marked behind their others, as entered. */
  behindDomains: string[];
}

export function nfpaReadout(result: EnteredResult): NfpaReadout | null {
  if (result.family !== "nfpa" || result.attemptNumber === null || result.authorizationDate === null) {
    return null;
  }
  return {
    attemptsUsed: result.attemptNumber,
    attemptsRemaining: NFPA_MAX_ATTEMPTS - result.attemptNumber,
    windowEnd: addMonthsISO(result.authorizationDate, NFPA_WINDOW_MONTHS),
    behindDomains: result.relative.filter((m) => m.standing === "behind").map((m) => m.domain),
  };
}

/* ------------------------------------------------------------------ */
/* Diagnosis + plan inputs                                             */
/* ------------------------------------------------------------------ */

export type DiagnosisBasis = "entered-areas" | "measured-attempts" | "blueprint-rotation";

export interface Diagnosis {
  /** The Desk blueprint domain the retake plan's rotation starts
   *  at, or null for a plain blueprint rotation. */
  weakestDomain: string | null;
  basis: DiagnosisBasis;
  /** For basis "entered-areas": the printed content area the
   *  diagnosis rests on, and the member-confirmed Desk-domain match
   *  the plan drills from. */
  enteredArea: EnteredAreaScore | null;
}

/**
 * Where the plan starts, by family — the re-spec in mechanism:
 * ICC diagnoses from the entered report (weakest printed area,
 * through the member's confirmed Desk-domain match); every other
 * family diagnoses from the member's MEASURED attempts on the Desk
 * (the Desk's own diagnostic instrument), falling back to a plain
 * blueprint rotation when nothing has been measured yet. An entered
 * result NEVER masquerades as a measured attempt: this function
 * reads attempts only from the runner's records, and entered data
 * only through the ICC branch the regulator's report form supports.
 */
export function diagnose(
  cert: CertSlug,
  history: EnteredResult[],
  attempts: AttemptRecord[],
): Diagnosis {
  if (CERT_FAMILY[cert] === "icc") {
    const readout = iccReadout(history.filter((r) => r.cert === cert));
    if (readout?.weakestArea) {
      return {
        weakestDomain: readout.weakestArea.deskDomain,
        basis: "entered-areas",
        enteredArea: readout.weakestArea,
      };
    }
  }
  const measured = weakestDomainForCert(attempts, cert);
  if (measured) return { weakestDomain: measured, basis: "measured-attempts", enteredArea: null };
  return { weakestDomain: null, basis: "blueprint-rotation", enteredArea: null };
}

/* ------------------------------------------------------------------ */
/* The Retake Reset price — computed, never declared                   */
/* ------------------------------------------------------------------ */

export const RETAKE_RESET_SLUG = "retake-reset";
export const RESET_STANDALONE_PRICE = 59;
export const RESET_OWNER_PRICE = 29;

/**
 * The price line the Reset's buyers meet on its public faces
 * (Pricing Simplification Move 5, adopted Oct 28, 2026: the Reset's
 * prices print where its buyers live — the hub, each desk's road
 * page, the cert faces' road-back door, and /pricing). Both figures
 * print together, with the unit and the ownership condition in the
 * same line, in the decomposition idiom of record: the owner's $29
 * is what it IS (the readout, the diagnosis, and the plan — the
 * drill access already theirs from the packet), never discount
 * phrasing. The in-flow offer card keeps computing the member's own
 * figure and basis from their verified entitlements (resetOfferFor);
 * this line is the public statement of the same two prices.
 */
export const RESET_PRICE_LINE =
  "The Retake Reset — the staffed version of this road — is $59, or $29 for packet owners: one engagement per failed attempt, carrying the readout, the diagnosis, the dated plan, and the drill set; the owner's $29 is the readout, the diagnosis, and the plan, the drill access already theirs from the packet.";

/**
 * Packet ownership for the Reset's owner price — the decomposition
 * of record (Money, Oct 26, 2026): the $59 is the readout + the
 * diagnosis + the plan + the drill access; an owner has ALREADY
 * PAID for the drill access inside their packet, so the owner's
 * $29 is the readout, the diagnosis, and the plan. Ownership means
 * an ACTIVE entitlement to the cert's Exam System — directly, by
 * the upgrade rung, by the cert's Exam Room Kit, or through a
 * bundle whose coverage confers the system (the EMT bundles, the
 * Systems Bundle, All-Access, the Career Track — the access
 * layer's own coverage clauses, mirrored below).
 *
 * PLUS ALONE IS NOT OWNERSHIP here: a PLUS term confers system
 * ACCESS while it runs, but the decomposition prices what the
 * owner PAID FOR in the packet — a term is rented access, not the
 * packet. (A PLUS holder who also owns the packet pays $29 because
 * they own the packet — Money's fence, verbatim.) This reading is
 * named as a fork in the build record.
 */
export function ownsPacketForCert(list: Entitlement[], cert: CertSlug): boolean {
  // The clauses mirror canAccessSystem (lib/entitlements.ts) one for
  // one — the system itself, the owner-ladder upgrade rung (which IS
  // the system, bought at the owner price), the cert's Exam Room Kit,
  // the EMT bundles that include the packet pair, the Systems Bundle
  // (FI-I/FI-II as sold, plus FF-I: the Nov 1, 2026 fence-frame
  // widening in canAccessSystem, extended to this pricing mirror by
  // Eric's Q-2 ruling the same day — a bundle owner has paid for the
  // FF-I packet's drill access, so the FF-I Reset prices them as an
  // owner), All-Access (non-CFI, per the CFI sale fence), and the
  // Career Track (the same scope as the Systems Bundle clause). If
  // canAccessSystem's coverage ever moves, this mirror must move
  // with it — the harness foots the two against each other on the
  // non-PLUS holder shapes.
  if (ownsProduct(list, `${cert}-system`)) return true;
  if (ownsProduct(list, `${cert}-system-upgrade`)) return true;
  if (ownsProduct(list, `${cert}-exam-room-kit`)) return true;
  if (
    cert === "emt" &&
    (ownsProduct(list, "emt-voucher-bundle") ||
      ownsProduct(list, "emt-material-tee-bundle") ||
      ownsProduct(list, "emt-material-crew-bundle") ||
      ownsProduct(list, "emt-full-boat-bundle"))
  ) {
    return true;
  }
  if ((cert === "fi1" || cert === "fi2" || cert === "ff1") && ownsProduct(list, "systems-bundle")) return true;
  if (cert !== "cfi" && ownsProduct(list, "all-access")) return true;
  if ((cert === "fi1" || cert === "fi2" || cert === "ff1") && ownsProduct(list, "career-track")) return true;
  return false;
}

export interface ResetOffer {
  price: number;
  owner: boolean;
  /** The decomposition line the price prints with — always. */
  basis: string;
}

/**
 * The offer, computed from the account's verified entitlements and
 * nothing else. There is no parameter through which a caller — or a
 * URL — can ask for the owner price: the function takes the
 * entitlement list, not a requested price, so the $29 exists only
 * where the mechanism has verified the packet.
 */
export function resetOfferFor(list: Entitlement[], cert: CertSlug): ResetOffer {
  if (ownsPacketForCert(list, cert)) {
    return {
      price: RESET_OWNER_PRICE,
      owner: true,
      basis:
        "Packet verified on your account — the drill access is already yours, so the $29 is the readout, the diagnosis, and the plan.",
    };
  }
  return {
    price: RESET_STANDALONE_PRICE,
    owner: false,
    basis:
      "The $59 is the readout, the diagnosis, the dated plan, and the drill set. Packet owners pay $29 — the drill access is already theirs.",
  };
}

/* ------------------------------------------------------------------ */
/* The V5 seam                                                         */
/* ------------------------------------------------------------------ */

/** The seam's sentence, verbatim from the sheet §4.1 — the ONLY
 *  form in which the two instruments are ever presented together. */
export const V5_SEAM_SENTENCE = "V5 gives TIME, the Reset gives the PLAN. Neither includes the other.";

/**
 * The seam, in mechanism: a PLUS member holding a failed result is
 * standing on both instruments at once — the V5 Pass-or-Extend
 * clause (passed Oct 26, 2026; claimed at term end, once, on proof)
 * and the Reset. This build presents the seam and keeps the proof:
 * the member's entered result IS the on-file report a V5 claim
 * rests on. It does NOT extend any term — the claim is a proof
 * event at term end under the clause's own controls, and an
 * auto-extension on a self-report would void the proof gate the
 * clause is built on. Whether bare PLUS earns the Reset's owner
 * price is a separate question, answered NO by resetOfferFor.
 */
export function v5SeamApplies(isPlusMember: boolean, latest: EnteredResult | null): boolean {
  return isPlusMember && latest !== null && latest.outcome === "fail";
}

/* ------------------------------------------------------------------ */
/* Copy of record for the door                                         */
/* ------------------------------------------------------------------ */

/** The copy rail, as a constant so every surface prints the same
 *  sentence: the Desk guarantees its RESPONSE — never the outcome. */
export const RESPONSE_GUARANTEE_LINE =
  "What the Desk guarantees is its response: the readout, the diagnosis, the dated plan, the drills. The outcome belongs to you and the exam — no honest service promises it.";

/** The diagnosis sentence for the families whose reports carry no
 *  domain data (EMT · CFI · FF): the report says how far (or just
 *  that it wasn't enough); the Desk's own measurement says where. */
export const DIAGNOSIS_SENTENCE =
  "Your report says how far. The Desk's diagnostic says where.";

/* ------------------------------------------------------------------ */
/* Road-back facts — printed ONLY where verified first-hand            */
/* ------------------------------------------------------------------ */

export interface DeskRoad {
  factsStatus: "verified" | "authority-governs";
  /** What the regulator's report actually tells the candidate. */
  reportForm: string;
  /** [label, value] pairs — every value verified (see sourceNote). */
  facts: [string, string][];
  sourceNote: string;
}

export const DESK_ROADS: Record<CertSlug, DeskRoad> = {
  emt: {
    factsStatus: "verified",
    reportForm:
      "Your results page shows your whole-exam scaled score — a number from 100 to 1500, against a passing point of 950 — with a graphic showing how far your score sits from the standard. It does not grade you by domain: there is no per-topic breakdown on an NREMT report, whatever older guides describe.",
    facts: [
      ["Passing point", "950 on the 100–1500 scaled score"],
      ["Earliest retest", "15 days after the exam date — you can reapply and repay as soon as your results post"],
      ["Results post", "About 2 business days after the exam"],
      ["Exam fee", "$104 per attempt"],
      ["Authorization to test", "Valid 90 days"],
      ["Chances in total", "Six"],
      [
        "After three failures",
        "Remedial education is required before the fourth attempt: a 20-credit NCCP component, a state- or CAPCE-approved refresher, or 20 credits of state-approved education, uploaded with the application",
      ],
      [
        "The current domains",
        "Scene Size-Up and Safety · Primary Assessment · Secondary Assessment · Patient Treatment and Transport · Operations (the April 2025 test plan)",
      ],
    ],
    sourceNote:
      "Read first-hand on nremt.org, Oct 27, 2026: the EMT Candidate Handbook (\"About the Examination\"), the EMR/EMT Certification Examinations page, the AEMT Handbook, and the Cognitive Exam Policies page.",
  },
  fi1: {
    factsStatus: "verified",
    reportForm:
      "A failing report gives you two things: your numeric scaled score (75 passes), and a Diagnostic Report — a bar graph printing the percentage of questions you answered correctly in each content area. ICC grades the exam as a whole, not by content area, and the report will not tell you a mastery level you must reach — but the per-area percentages are real, and they are exactly what your diagnosis here runs on.",
    facts: [
      ["Passing score", "Scaled 75 — a pass is reported as PASS, with no numeric score"],
      ["On a fail", "The numeric scaled score, plus the Diagnostic Report's per-content-area percentages"],
      ["Results", "Available immediately"],
      ["Waiting period", "None — ICC sets no mandatory wait before a retake (and advises taking time to study the approved references first)"],
      ["Attempt cap", "Six attempts in any six-month period; after six, you wait until six months from the first attempt to register again"],
      ["Exam fee", "$255 member / $320 list, charged at every attempt"],
    ],
    sourceNote:
      "Read first-hand, Oct 27, 2026: ICC's Support Portal (\"How do I use the Diagnostic Report to understand my exam score?\"), ICC Credentialing's After-Exam page, the National Certification Examination Information Bulletin, and ICC's Administrative Rules and Policies (six attempts in six months, CC Rules of Procedure §4c). Fee: the ICC Store, read first-hand for the sheet of record (R-11).",
  },
  fi2: {
    factsStatus: "verified",
    reportForm:
      "A failing report gives you two things: your numeric scaled score (75 passes), and a Diagnostic Report — a bar graph printing the percentage of questions you answered correctly in each content area. ICC grades the exam as a whole, not by content area, and the report will not tell you a mastery level you must reach — but the per-area percentages are real, and they are exactly what your diagnosis here runs on.",
    facts: [
      ["Passing score", "Scaled 75 — a pass is reported as PASS, with no numeric score"],
      ["On a fail", "The numeric scaled score, plus the Diagnostic Report's per-content-area percentages"],
      ["Results", "Available immediately"],
      ["Waiting period", "None — ICC sets no mandatory wait before a retake (and advises taking time to study the approved references first)"],
      ["Attempt cap", "Six attempts in any six-month period; after six, you wait until six months from the first attempt to register again"],
      ["Exam fee", "Charged at every attempt"],
    ],
    sourceNote:
      "Read first-hand, Oct 27, 2026: ICC's Support Portal (\"How do I use the Diagnostic Report to understand my exam score?\"), ICC Credentialing's After-Exam page, the National Certification Examination Information Bulletin, and ICC's Administrative Rules and Policies (six attempts in six months, CC Rules of Procedure §4c).",
  },
  cfi: {
    factsStatus: "verified",
    reportForm:
      "NFPA reports pass or fail — the actual score or percentage is never disclosed, to anyone. What a candidate receives is a diagnostic report whose infographic shows how you did in each content area RELATIVE to your other areas: a comparison among your own domains, not a set of scores. Entered here, it stays labeled relative, because relative is all it honestly is.",
    facts: [
      ["The report", "Pass or fail, plus the relative-performance infographic — no score, no percentage"],
      ["Attempts", "Three in total, inside the 12-month eligibility window from your original authorization — the legacy CFI-I program's rule (CFI-I Candidate Handbook 2025)"],
      ["Each retest", "A new retest application and fee"],
      ["After three fails, or the window closing", "A new program application and fee starts eligibility again — the legacy CFI-I program's rule (CFI-I Candidate Handbook 2025)"],
      [
        "The four domains — the legacy CFI-I program's (CFI-I Program Overview 2025)",
        "Administration (25%) · Fire Protection Systems & Equipment (30%) · Storage, Handling & Use of Hazardous Substances and Materials (15%) · Occupancy Requirements (30%)",
      ],
    ],
    sourceNote:
      "Read first-hand, Oct 27, 2026: NFPA's Certification Candidate Handbook (2025 edition), EXAM RESULTS and Retest sections, and the NFPA CFI-I Program Overview (2025) for the domain weights.",
  },
  ff1: {
    factsStatus: "authority-governs",
    reportForm:
      "Firefighter certification runs through your state or local testing authority, and its report form is that authority's own. The Desk has not verified your authority's report, so this page prints none of its numbers — what your report means is read from the report itself and your authority's candidate handbook.",
    facts: [],
    sourceNote:
      "No retake figures are printed for this desk: none have been verified against the testing authority's own publications, and the Desk does not print retake numbers it has not verified.",
  },
  ff2: {
    factsStatus: "authority-governs",
    reportForm:
      "Firefighter certification runs through your state or local testing authority, and its report form is that authority's own. The Desk has not verified your authority's report, so this page prints none of its numbers — what your report means is read from the report itself and your authority's candidate handbook.",
    facts: [],
    sourceNote:
      "No retake figures are printed for this desk: none have been verified against the testing authority's own publications, and the Desk does not print retake numbers it has not verified.",
  },
};
