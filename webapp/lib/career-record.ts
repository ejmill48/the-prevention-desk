/**
 * Professional record — the pure layer (Profile Enrichment
 * Exploration, 2026-10-18; Package 5, Phase P2).
 *
 * ⚠️ DRAFT — ERIC PASS PENDING: wording enters as draft, does not
 * ship as final. The story prompts, pick-list labels, goal labels,
 * credential labels, and status labels in this file are DRAFT
 * constants from the exploration (§4/§5/§6/§7) and wait for Eric's
 * material pass like all Desk teaching copy.
 *
 * Everything here is deterministic and side-effect free: prompt and
 * pick-list constants, field-by-field sanitizers (the wire is never
 * trusted; junk is dropped field by field), the wallet expiry state,
 * and the goal pace fact — date arithmetic on the member's own
 * dates only, with no judgment attached.
 *
 * ED-10 separation: data shaped by this file is PRIVATE row data.
 * Nothing here is read by entitlement gates, the Bridge, or any
 * department visibility, and nothing here computes access.
 *
 * Declared vs measured: story, goal state, and wallet entries are
 * member-DECLARED. They are labeled as declared / self-reported on
 * every surface and never styled as Desk-measured evidence.
 */

/* Story (E2, exploration §4) ------------------------------------------- */

/**
 * ⚠️ DRAFT — ERIC PASS PENDING: wording enters as draft, does not
 * ship as final.
 * The four prompted fields from §4. Structured prompts, not a
 * free-text bio box: each field is short (≤280 characters), plain
 * text, no links, no HTML.
 */
export const STORY_PROMPTS_DRAFT = [
  {
    key: "started",
    label: "Where I started",
    prompt: "How did you get into the fire service?",
  },
  {
    key: "now",
    label: "Where I am now",
    prompt: "Your role today, in your words.",
  },
  {
    key: "headed",
    label: "Where I'm headed",
    prompt: "The next door you're walking toward.",
  },
  {
    key: "why",
    label: "Why this work",
    prompt: "Why the fire service — the reason that's actually true.",
  },
] as const;

export type StoryFieldKey = (typeof STORY_PROMPTS_DRAFT)[number]["key"];

/** ⚠️ DRAFT — ERIC PASS PENDING: years-in-service bands (§4). */
export const SERVICE_YEAR_BANDS_DRAFT = [
  { value: "less-than-1", label: "Less than 1 year" },
  { value: "1-4", label: "1–4 years" },
  { value: "5-9", label: "5–9 years" },
  { value: "10-19", label: "10–19 years" },
  { value: "20-29", label: "20–29 years" },
  { value: "30-plus", label: "30+ years" },
] as const;

/** ⚠️ DRAFT — ERIC PASS PENDING: service-type pick-list (§4). */
export const SERVICE_TYPES_DRAFT = [
  { value: "career", label: "Career" },
  { value: "volunteer", label: "Volunteer" },
  { value: "combination", label: "Combination" },
] as const;

export interface Story {
  started: string;
  now: string;
  headed: string;
  why: string;
  serviceType: string | null;
  serviceYearsBand: string | null;
}

export const EMPTY_STORY: Story = {
  started: "",
  now: "",
  headed: "",
  why: "",
  serviceType: null,
  serviceYearsBand: null,
};

/* Goal (E3, exploration §5) -------------------------------------------- */

/** ⚠️ DRAFT — ERIC PASS PENDING: goal types (§5). */
export const GOAL_TYPES = [
  { value: "pass-certification", label: "Pass a certification" },
  { value: "get-hired", label: "Get hired" },
  { value: "promote", label: "Promote" },
  { value: "maintain-certifications", label: "Maintain my certifications" },
] as const;

export type GoalType = (typeof GOAL_TYPES)[number]["value"];

/** Member-controlled goal states (§5) — declared by the member,
 *  always, because the Desk has no other honest source for them. */
export const GOAL_STATES = [
  { value: "working-on-it", label: "Working on it" },
  { value: "reached", label: "Reached it" },
  { value: "changed-my-mind", label: "Changed my mind" },
] as const;

export type GoalState = (typeof GOAL_STATES)[number]["value"];

/** Cert slugs a goal may link to — the same slugs the profile's
 *  precursor target list holds (lib/types CertSlug), kept as a
 *  local list so this pure file stays standalone. */
export const GOAL_CERTS = ["fi1", "fi2", "cfi", "ff1", "ff2", "emt"] as const;

export interface Goal {
  type: GoalType | null;
  cert: string | null;
  statement: string;
  date: string | null;
  state: GoalState | null;
}

export const EMPTY_GOAL: Goal = {
  type: null,
  cert: null,
  statement: "",
  date: null,
  state: null,
};

/* Cert Wallet pick-list (E6, exploration §6) ---------------------------- */

/**
 * ⚠️ DRAFT — ERIC PASS PENDING: the known-credentials pick-list (§6).
 * NFPA CFI (1030) and the legacy CFI-I / CFI-II are DIFFERENT
 * credentials and are separate entries here — the list never blurs
 * them. "other" is the honest free-text row: the member's own name
 * for the credential rides the entry's name field.
 */
export const KNOWN_CREDENTIALS = [
  { key: "nfpa-cfi-1030", label: "NFPA CFI (1030)" },
  { key: "nfpa-cfi-i-legacy", label: "NFPA CFI-I (legacy)" },
  { key: "nfpa-cfi-ii-legacy", label: "NFPA CFI-II (legacy)" },
  { key: "icc-fi-i", label: "ICC Fire Inspector I (FI-I)" },
  { key: "icc-fi-ii", label: "ICC Fire Inspector II (FI-II)" },
  { key: "nfpa-cfri", label: "NFPA CFRI" },
  { key: "nfpa-cfps", label: "NFPA CFPS" },
  { key: "ifsac-ff-i", label: "IFSAC Fire Fighter I" },
  { key: "ifsac-ff-ii", label: "IFSAC Fire Fighter II" },
  { key: "nremt-emt", label: "NREMT EMT" },
  { key: "state-emt-license", label: "State EMT license" },
  { key: "hazmat-awareness", label: "HazMat Awareness" },
  { key: "hazmat-operations", label: "HazMat Operations" },
  { key: "other", label: "Other" },
] as const;

export type CredentialKey = (typeof KNOWN_CREDENTIALS)[number]["key"];

export function credentialLabel(key: string | null | undefined): string | null {
  if (!key) return null;
  return KNOWN_CREDENTIALS.find((c) => c.key === key)?.label ?? null;
}

/* Application tracker vocabulary (E7(a), exploration §7) --------------- */

/** ⚠️ DRAFT — ERIC PASS PENDING: statuses from the real hiring
 *  process (§7(a)), including "watching" for departments not yet
 *  applied to. "not-selected" is a neutral state in this list —
 *  a state, not a verdict. */
export const APPLICATION_STATUSES = [
  { value: "applied", label: "Applied" },
  { value: "written-test", label: "Written test" },
  { value: "cpat-physical", label: "CPAT / physical" },
  { value: "panel-interview", label: "Panel interview" },
  { value: "chiefs-interview", label: "Chief's interview" },
  { value: "conditional-offer", label: "Conditional offer" },
  { value: "medical-psych", label: "Medical / psych" },
  { value: "hired", label: "Hired" },
  { value: "not-selected", label: "Not selected" },
  { value: "withdrew", label: "Withdrew" },
  { value: "watching", label: "Watching" },
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number]["value"];

export function applicationStatusLabel(status: string): string {
  return APPLICATION_STATUSES.find((s) => s.value === status)?.label ?? status;
}

/* Shared cleaning helpers ------------------------------------------------ */

function cleanText(raw: unknown, max: number): string {
  if (typeof raw !== "string") return "";
  return raw.trim().replace(/\s+/g, " ").slice(0, max);
}

function cleanNotes(raw: unknown, max: number): string {
  if (typeof raw !== "string") return "";
  return raw.trim().slice(0, max);
}

function pickValue(
  raw: unknown,
  allowed: readonly { value: string }[],
): string | null {
  if (typeof raw !== "string") return null;
  return allowed.some((a) => a.value === raw) ? raw : null;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** YYYY-MM-DD and a real calendar day — the house date shape. */
export function isCareerDateString(raw: unknown): raw is string {
  if (typeof raw !== "string" || !DATE_RE.test(raw)) return false;
  const d = new Date(`${raw}T12:00:00`);
  return !Number.isNaN(d.getTime());
}

function dateOrNull(raw: unknown): string | null {
  return isCareerDateString(raw) ? raw : null;
}

/** Whole days from todayStr to dateStr (both YYYY-MM-DD). */
export function careerDaysUntil(dateStr: string, todayStr: string): number {
  const a = new Date(`${dateStr}T12:00:00`).getTime();
  const b = new Date(`${todayStr}T12:00:00`).getTime();
  return Math.round((a - b) / 86_400_000);
}

/* Sanitizers — field by field, junk dropped ------------------------------ */

export function sanitizeStory(raw: unknown): Story | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  return {
    started: cleanText(r.started, 280),
    now: cleanText(r.now, 280),
    headed: cleanText(r.headed, 280),
    why: cleanText(r.why, 280),
    serviceType: pickValue(r.serviceType, SERVICE_TYPES_DRAFT),
    serviceYearsBand: pickValue(r.serviceYearsBand, SERVICE_YEAR_BANDS_DRAFT),
  };
}

export function sanitizeGoal(raw: unknown): Goal | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const type = pickValue(r.type, GOAL_TYPES) as GoalType | null;
  const cert =
    typeof r.cert === "string" && (GOAL_CERTS as readonly string[]).includes(r.cert)
      ? r.cert
      : null;
  const state = pickValue(r.state, GOAL_STATES) as GoalState | null;
  return {
    type,
    cert,
    statement: cleanText(r.statement, 140),
    date: dateOrNull(r.date),
    state: state ?? (type ? "working-on-it" : null),
  };
}

export interface CredentialInput {
  name: string;
  kind: "certification";
  /** Expiry / renewal date (YYYY-MM-DD) — the member_dates date. */
  date: string;
  credentialKey: string | null;
  issuer: string | null;
  credentialNumber: string | null;
  issuedDate: string | null;
}

/**
 * A wallet entry off the wire. Extends the member-date shape
 * (name / kind / date) with the wallet fields. The credential key
 * comes from the pick-list or is 'other' with the member's own name;
 * an unknown key with a usable name reads as 'other', and an entry
 * with neither a known key nor a name is refused. Optional fields
 * that arrive as junk are dropped, not fatal.
 */
export function sanitizeCredentialInput(raw: unknown): CredentialInput | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  if (!isCareerDateString(r.date)) return null;
  const rawKey = typeof r.credentialKey === "string" ? r.credentialKey : null;
  const known = rawKey ? KNOWN_CREDENTIALS.find((c) => c.key === rawKey) : undefined;
  let name = cleanText(r.name, 80);
  let credentialKey: string | null;
  if (known && known.key !== "other") {
    credentialKey = known.key;
    if (!name) name = known.label;
  } else if (known?.key === "other" || rawKey === "other") {
    credentialKey = "other";
    if (!name) return null;
  } else if (name) {
    credentialKey = "other";
  } else {
    return null;
  }
  const issuer = cleanText(r.issuer, 80);
  const credentialNumber = cleanText(r.credentialNumber, 64);
  return {
    name,
    kind: "certification",
    date: r.date,
    credentialKey,
    issuer: issuer || null,
    credentialNumber: credentialNumber || null,
    issuedDate: dateOrNull(r.issuedDate),
  };
}

export interface ApplicationInput {
  department: string;
  position: string;
  appliedDate: string | null;
  status: ApplicationStatus;
  nextStep: string;
  notes: string;
}

/**
 * One application-tracker row off the wire. Department is the row's
 * identity and is required; a status outside the real vocabulary is
 * refused outright (never stored as a free-text near-miss); every
 * other junk field is dropped field by field.
 */
export function sanitizeApplicationInput(raw: unknown): ApplicationInput | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const department = cleanText(r.department, 120);
  if (!department) return null;
  let status: ApplicationStatus = "applied";
  if (r.status !== undefined && r.status !== null && r.status !== "") {
    const picked = pickValue(r.status, APPLICATION_STATUSES);
    if (!picked) return null;
    status = picked as ApplicationStatus;
  }
  return {
    department,
    position: cleanText(r.position, 120),
    appliedDate: dateOrNull(r.appliedDate),
    status,
    nextStep: cleanText(r.nextStep, 140),
    notes: cleanNotes(r.notes, 1000),
  };
}

/* Wallet state (E6) -------------------------------------------------------- */

export type WalletState = "current" | "expiring" | "lapsed";

/** The wallet's expiry window: an entry counts as expiring at 90
 *  days out or less (computed from the member's own dates only). */
export const WALLET_EXPIRING_WINDOW_DAYS = 90;

export function walletState(expiryDate: string, today: string): WalletState {
  const d = careerDaysUntil(expiryDate, today);
  if (d < 0) return "lapsed";
  if (d <= WALLET_EXPIRING_WINDOW_DAYS) return "expiring";
  return "current";
}

/* Goal pace fact (E3) ------------------------------------------------------ */

/**
 * The goal pace fact: arithmetic on the member's own goal date and
 * nothing else — a count of days, stated as a count of days. No
 * judgment word attaches to it, in any tense.
 */
export function goalPaceFact(goal: Goal, today: string): string | null {
  if (!goal.date) return null;
  const d = careerDaysUntil(goal.date, today);
  if (d === 0) return "Your goal date is today.";
  if (d === 1) return "Your goal date is 1 day from today.";
  if (d > 1) return `Your goal date is ${d} days from today.`;
  if (d === -1) return "Your goal date was 1 day ago.";
  return `Your goal date was ${-d} days ago.`;
}
